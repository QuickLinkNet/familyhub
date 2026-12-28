<?php
declare(strict_types=1);

/** Fingerabdruck: ein nachgebautes Handy meldet sich an, dazu alle Fälle, die abgelehnt werden müssen. */

use FamilyHub\Core\AppException;
use FamilyHub\Core\Base64Url;
use FamilyHub\Core\DeviceCookie;
use FamilyHub\Core\PublicUrl;
use FamilyHub\Repositories\AuthRepository;
use FamilyHub\Repositories\DeviceTokenRepository;
use FamilyHub\Repositories\PasskeyRepository;
use FamilyHub\Services\AuthService;
use FamilyHub\Services\PasskeyService;
use FamilyHub\Services\PasskeyVerifier;
use FamilyHub\Services\RememberedDevice;

$apiPath = dirname(__DIR__);
spl_autoload_register(static function (string $class) use ($apiPath): void {
    $segments = explode('\\', substr($class, strlen('FamilyHub\\'))); $segments[0] = strtolower($segments[0]);
    $path = $apiPath . '/' . implode('/', $segments) . '.php';
    if (is_file($path)) { require $path; }
});
$check = static function (bool $valid, string $message): void {
    if (!$valid) { fwrite(STDERR, "Passkey: {$message}\n"); exit(1); }
};
$rejects = static function (string $code, callable $work, string $message) use ($check): void {
    try { $work(); } catch (AppException $error) { $check($error->errorCode() === $code, $message . ' Statt ' . $code . ' kam ' . $error->errorCode()); return; }
    $check(false, $message);
};

/** Ein Handy mit eigenem Schlüssel, wie Android und iPhone es nach WebAuthn tun. */
final class FakePhone
{
    public string $credentialId;
    public int $count = 0;
    private OpenSSLAsymmetricKey $key;

    public function __construct(private string $origin = 'https://familyhub.example', private string $rpId = 'familyhub.example')
    {
        $config = getenv('OPENSSL_CONF') ?: null;
        $key = openssl_pkey_new(['private_key_type' => OPENSSL_KEYTYPE_EC, 'curve_name' => 'prime256v1'] + ($config ? ['config' => $config] : []));
        if ($key === false) { fwrite(STDERR, "Passkey: Testschlüssel konnte nicht erzeugt werden.\n"); exit(1); }
        $this->key = $key;
        $this->credentialId = random_bytes(32);
    }

    /** @return array<string, string> */
    public function create(string $challenge, int $flags = 0x45, int $algorithm = -7): array
    {
        $ec = openssl_pkey_get_details($this->key)['ec'];
        $cose = "\xa5" . "\x01\x02" . "\x03" . chr(0x20 - $algorithm - 1) . "\x20\x01"
            . "\x21\x58\x20" . str_pad($ec['x'], 32, "\0", STR_PAD_LEFT) . "\x22\x58\x20" . str_pad($ec['y'], 32, "\0", STR_PAD_LEFT);
        $auth = $this->authData($flags) . str_repeat("\0", 16) . pack('n', strlen($this->credentialId)) . $this->credentialId . $cose;
        $attestation = "\xa3" . "\x63fmt\x64none" . "\x67attStmt\xa0" . "\x68authData\x59" . pack('n', strlen($auth)) . $auth;
        return ['clientDataJSON' => $this->clientData('webauthn.create', $challenge), 'attestationObject' => Base64Url::encode($attestation)];
    }

    /** @return array<string, string> */
    public function get(string $challenge, int $flags = 0x05, string $type = 'webauthn.get'): array
    {
        $auth = $this->authData($flags);
        $client = $this->clientData($type, $challenge);
        openssl_sign($auth . hash('sha256', Base64Url::decode($client), true), $signature, $this->key, OPENSSL_ALGO_SHA256);
        return ['id' => Base64Url::encode($this->credentialId), 'clientDataJSON' => $client, 'authenticatorData' => Base64Url::encode($auth), 'signature' => Base64Url::encode($signature)];
    }

    private function authData(int $flags): string { return hash('sha256', $this->rpId, true) . chr($flags) . pack('N', $this->count); }

    private function clientData(string $type, string $challenge): string
    {
        return Base64Url::encode((string) json_encode(['type' => $type, 'challenge' => $challenge, 'origin' => $this->origin, 'crossOrigin' => false], JSON_UNESCAPED_SLASHES));
    }
}

$database = new PDO('sqlite::memory:');
$database->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$database->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
$database->exec('PRAGMA foreign_keys = ON');
$files = glob($apiPath . '/database/migrations/*.sql') ?: []; sort($files, SORT_NATURAL);
foreach ($files as $file) { $database->exec((string) file_get_contents($file)); }
$now = gmdate('c');
$alex = ['id' => '11111111-1111-4111-8111-111111111111', 'name' => 'Alex', 'color' => '#345B48', 'role' => 'ADMIN'];
$insert = $database->prepare('INSERT INTO family_members (uuid, name, color, role, password_hash, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 1, ?, ?)');
$insert->execute([$alex['id'], $alex['name'], $alex['color'], $alex['role'], password_hash('test-passwort-a', PASSWORD_DEFAULT), $now, $now]);

putenv('FAMILYHUB_PUBLIC_URL=https://familyhub.example/app');
session_start();
$auth = new AuthService(new AuthRepository($database), new PublicUrl(), new RememberedDevice(new DeviceTokenRepository($database), new DeviceCookie()));
$passkeys = new PasskeyService(new PasskeyRepository($database), new PasskeyVerifier(new PublicUrl()), $auth);
$signedOut = static function (): void {
    if (session_status() !== PHP_SESSION_ACTIVE) { session_start(); }
    session_regenerate_id(true); $_SESSION = []; unset($_COOKIE['familyhub_device']);
};
$challenge = static fn (): string => (string) $passkeys->loginOptions()['challenge'];

// Einrichten
$auth->login(['memberId' => $alex['id'], 'secret' => 'test-passwort-a']);
$phone = new FakePhone();
$options = $passkeys->registrationOptions($alex);
$check($options['rp']['id'] === 'familyhub.example' && $options['authenticatorSelection']['userVerification'] === 'required', 'Die Optionen passen nicht zur Adresse.');
$rejects('PASSKEY_REJECTED', static fn () => $passkeys->register($alex, $phone->create($options['challenge'], 0x41)), 'Ein Handy ohne Fingerprüfung wurde angenommen.');
$rejects('PASSKEY_EXPIRED', static fn () => $passkeys->register($alex, $phone->create($options['challenge'])), 'Eine Aufgabe galt zweimal.');
$rejects('PASSKEY_REJECTED', static fn () => $passkeys->register($alex, (new FakePhone('https://familyhub.example.org'))->create((string) $passkeys->registrationOptions($alex)['challenge'])), 'Eine fremde Seite wurde angenommen.');
$rejects('PASSKEY_REJECTED', static fn () => $passkeys->register($alex, $phone->create((string) $passkeys->registrationOptions($alex)['challenge'], 0x45, -8)), 'Ein unbekanntes Verfahren wurde angenommen.');
$rejects('PASSKEY_REJECTED', static fn () => $passkeys->register($alex, ['attestationObject' => 'AAAA'] + $phone->create((string) $passkeys->registrationOptions($alex)['challenge'])), 'Kaputte Daten wurden angenommen.');
$rejects('PASSKEY_EXPIRED', static function () use ($passkeys, $alex, $phone): void { $passkeys->register($alex, $phone->create((string) $passkeys->loginOptions()['challenge'])); }, 'Eine Anmelde-Aufgabe galt fürs Einrichten.');
$id = $passkeys->register($alex, $phone->create((string) $passkeys->registrationOptions($alex)['challenge']))['id'];
$check(count($passkeys->list($alex)) === 1 && $passkeys->list($alex)[0]['id'] === $id, 'Der Fingerabdruck wurde nicht gespeichert.');
$rejects('PASSKEY_EXISTS', static fn () => $passkeys->register($alex, $phone->create((string) $passkeys->registrationOptions($alex)['challenge'])), 'Derselbe Schlüssel wurde doppelt gespeichert.');

// Abmelden behält den Fingerabdruck, Öffnen mit Finger meldet dauerhaft an.
$auth->logout();
$signedOut();
$session = $passkeys->login($phone->get($challenge()) + ['deviceLabel' => 'Test-Handy']);
$check($session['authenticated'] && $session['user']['id'] === $alex['id'], 'Mit dem Finger ging die Tür nicht auf.');
$check(isset($_COOKIE['familyhub_device']), 'Mit dem Finger sollte das Handy angemeldet bleiben.');
$device = (string) $auth->currentDevice();
$check((string) $database->query('SELECT device_uuid FROM auth_passkeys')->fetchColumn() === $device, 'Der Fingerabdruck hängt nicht am aktuellen Gerät.');

// Alles, was nicht hereindarf
$signedOut();
$rejects('PASSKEY_REJECTED', static fn () => $passkeys->login($phone->get($challenge(), 0x01)), 'Ohne Fingerprüfung ging die Tür auf.');
$rejects('PASSKEY_REJECTED', static fn () => $passkeys->login($phone->get($challenge(), 0x05, 'webauthn.create')), 'Eine falsche Antwortart wurde angenommen.');
$rejects('PASSKEY_REJECTED', static fn () => $passkeys->login($phone->get(str_repeat('A', 43)) + [$challenge()]), 'Eine erfundene Aufgabe wurde angenommen.');
$rejects('PASSKEY_EXPIRED', static fn () => $passkeys->login($phone->get('A')), 'Ohne Aufgabe ging die Tür auf.');
$stranger = new FakePhone();
$rejects('PASSKEY_UNKNOWN', static fn () => $passkeys->login($stranger->get($challenge())), 'Ein fremdes Handy kam herein.');
$stranger->credentialId = $phone->credentialId;
$rejects('PASSKEY_REJECTED', static fn () => $passkeys->login($stranger->get($challenge())), 'Eine fremde Unterschrift wurde angenommen.');
$check($auth->currentUser() === null, 'Nach lauter Ablehnungen ist jemand angemeldet.');

// Ein kopierter Schlüssel fällt am Zähler auf.
$phone->count = 5;
$passkeys->login($phone->get($challenge()));
$signedOut();
$rejects('PASSKEY_REJECTED', static fn () => $passkeys->login($phone->get($challenge())), 'Ein Zähler ohne Fortschritt wurde angenommen.');

// Ein abgemeldetes Handy bleibt in der Liste, bis auch sein Fingerabdruck entfernt ist.
$phone->count = 6;
$passkeys->login($phone->get($challenge()));
$device = (string) $auth->currentDevice();
$auth->logout();
$signedOut();
$auth->login(['memberId' => $alex['id'], 'secret' => 'test-passwort-a']);
$listed = array_values(array_filter($auth->devices(), static fn (array $row): bool => $row['id'] === $device));
$check(($listed[0]['passkey'] ?? false) === true && $listed[0]['revokedAt'] !== null, 'Das abgemeldete Handy mit Fingerabdruck fehlt in der Liste.');
$auth->revokeDevice($device);
$check($passkeys->list($alex) === [], 'Der Fingerabdruck eines entfernten Handys gilt noch.');

// Neues Passwort: Nur der Fingerabdruck dieses Geräts bleibt.
$phone->count = 0;
$passkeys->register($alex, $phone->create((string) $passkeys->registrationOptions($alex)['challenge']));
$auth->signOutElsewhere($alex['id']);
$check(count($passkeys->list($alex)) === 1, 'Der Fingerabdruck dieses Geräts ging verloren.');
$signedOut();
$auth->login(['memberId' => $alex['id'], 'secret' => 'test-passwort-a']);
$auth->signOutElsewhere($alex['id']);
$check($passkeys->list($alex) === [], 'Ein fremder Fingerabdruck überlebte das neue Passwort.');

// Entfernen und pausierte Profile
$phone->count = 0;
$passkeys->register($alex, $phone->create((string) $passkeys->registrationOptions($alex)['challenge']));
$passkeys->delete(['id' => 'jemand-anderes'], Base64Url::encode($phone->credentialId));
$check(count($passkeys->list($alex)) === 1, 'Jemand anderes konnte den Fingerabdruck entfernen.');
$database->exec('UPDATE family_members SET is_active = 0');
$signedOut();
$rejects('PASSKEY_UNKNOWN', static fn () => $passkeys->login($phone->get($challenge())), 'Ein pausiertes Profil kam herein.');
$passkeys->delete($alex, Base64Url::encode($phone->credentialId));
$check($passkeys->list($alex) === [], 'Der Fingerabdruck wurde nicht entfernt.');

echo "Passkey smoke test passed.\n";
