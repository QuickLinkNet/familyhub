<?php
declare(strict_types=1);

/** Eigene Adresse: Sie öffnet das Profil eines Kindes ohne PIN, auch wenn das Tablet alles vergessen hat. */

use FamilyHub\Config\Config;
use FamilyHub\Core\AppException;
use FamilyHub\Core\ChildKey;
use FamilyHub\Core\DeviceCookie;
use FamilyHub\Core\PublicUrl;
use FamilyHub\Core\SecretCipher;
use FamilyHub\Repositories\AuthRepository;
use FamilyHub\Repositories\ChildAddressRepository;
use FamilyHub\Repositories\DeviceTokenRepository;
use FamilyHub\Services\AuthService;
use FamilyHub\Services\ChildAddressService;
use FamilyHub\Services\RememberedDevice;

$apiPath = dirname(__DIR__);
spl_autoload_register(static function (string $class) use ($apiPath): void {
    $segments = explode('\\', substr($class, strlen('FamilyHub\\'))); $segments[0] = strtolower($segments[0]);
    $path = $apiPath . '/' . implode('/', $segments) . '.php';
    if (is_file($path)) { require $path; }
});
$check = static function (bool $valid, string $message): void {
    if (!$valid) { fwrite(STDERR, "Start key: {$message}\n"); exit(1); }
};

$database = new PDO('sqlite::memory:');
$database->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$database->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
$database->exec('PRAGMA foreign_keys = ON');
$files = glob($apiPath . '/database/migrations/*.sql') ?: []; sort($files, SORT_NATURAL);
foreach ($files as $file) { $database->exec((string) file_get_contents($file)); }

$now = gmdate('c');
[$alex, $sam, $robin] = ['11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222', '33333333-3333-4333-8333-333333333333'];
$insert = $database->prepare('INSERT INTO family_members (uuid, name, color, role, password_hash, pin_hash, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)');
$insert->execute([$alex, 'Alex', '#345B48', 'ADMIN', password_hash('test-passwort-a', PASSWORD_DEFAULT), null, $now, $now]);
$insert->execute([$sam, 'Sam', '#D6855F', 'CHILD', null, password_hash('1234', PASSWORD_DEFAULT), $now, $now]);
$insert->execute([$robin, 'Robin', '#7A93B0', 'CHILD', null, password_hash('5678', PASSWORD_DEFAULT), $now, $now]);

$repository = new AuthRepository($database);
$remembered = new RememberedDevice(new DeviceTokenRepository($database), new DeviceCookie());
$service = static fn (): AuthService => new AuthService($repository, new PublicUrl(), $remembered);
$root = sys_get_temp_dir() . '/familyhub-start-key-' . bin2hex(random_bytes(4));
$config = new Config($root);
mkdir(dirname($config->secretKeyPath()), 0777, true);
$addresses = new ChildAddressService(new ChildAddressRepository($database), $repository, $remembered, new SecretCipher($config), new PublicUrl());
/** Ein Browser, der alles vergessen hat, oder einer mit bekanntem Geräte-Cookie. */
$browser = static function (?string $cookie = null): void {
    if (session_status() !== PHP_SESSION_ACTIVE) { session_start(); }
    session_regenerate_id(true);
    $_SESSION = [];
    if ($cookie === null) { unset($_COOKIE['familyhub_device']); } else { $_COOKIE['familyhub_device'] = $cookie; }
};
$refused = static function (string $key) use ($service): bool {
    try { $service()->openWithStartKey($key); return false; }
    catch (AppException $error) { return $error->errorCode() === 'START_KEY_UNAVAILABLE' && $service()->currentUser() === null; }
};
$who = static fn (): ?string => $service()->currentUser()['id'] ?? null;

$code = static function (callable $attempt): ?string {
    try { $attempt(); return null; }
    catch (AppException $error) { return $error->errorCode(); }
};
$keyOf = static fn (array $address): string => basename((string) $address['url']);
$parent = ['id' => $alex, 'name' => 'Alex', 'color' => '#345B48', 'role' => 'ADMIN'];

// Kurz, eindeutig und tolerant beim Abtippen.
$sample = ChildKey::create();
$check(preg_match('/^([a-hjkmnp-z2-9]{4}-){3}[a-hjkmnp-z2-9]{4}$/', $sample) === 1 && $sample !== ChildKey::create(), 'Der Schlüssel hat nicht vier Gruppen ohne verwechselbare Zeichen.');
$check(DeviceCookie::isToken((string) ChildKey::deviceToken($sample)), 'Aus der Adresse entsteht kein Geräteschlüssel.');
$check(ChildKey::deviceToken(strtoupper(str_replace('-', '', $sample))) === ChildKey::deviceToken($sample), 'Groß geschrieben oder ohne Striche muss die Adresse genauso gelten.');
foreach (['', 'abcd', $sample . 'x', str_replace('-', '1', $sample), str_repeat('A', 43)] as $broken) { $check(ChildKey::deviceToken($broken) === null, 'Ein kaputter Schlüssel wurde angenommen.'); }

// Nur für Kinder. Der Geräteschlüssel eines Erwachsenen öffnet auf diesem Weg nicht.
$browser();
$service()->login(['memberId' => $alex, 'secret' => 'test-passwort-a', 'remember' => true]);
$adult = (string) $_COOKIE['familyhub_device'];
$check($code(static fn () => $addresses->create($parent, $alex)) === 'CHILD_REQUIRED', 'Ein Erwachsener hat eine Adresse ohne Passwort bekommen.');
$check($code(static fn () => $addresses->read($parent, 'unbekannt')) === 'MEMBER_NOT_FOUND', 'Eine unbekannte Person wurde angenommen.');
$check($addresses->read($parent, $sam) === ['url' => null, 'usedAt' => null], 'Ohne Zutun darf es keine Adresse geben.');

// Alex legt Sams Adresse an und bleibt selbst angemeldet. Sie lässt sich wieder nachsehen, gespeichert ist sie verschlüsselt.
$address = $addresses->create($parent, $sam);
$key = $keyOf($address);
$check(str_contains((string) $address['url'], '/kind/') && $address['usedAt'] === null, 'Die neue Adresse stimmt nicht.');
$check($addresses->read($parent, $sam) === $address && $who() === $alex, 'Die Adresse lässt sich nicht nachsehen, oder das Anlegen hat umgemeldet.');
$stored = (string) json_encode([$database->query('SELECT * FROM child_addresses')->fetchAll(), $database->query('SELECT * FROM auth_device_tokens')->fetchAll()]);
$check(!str_contains($stored, $key) && !str_contains($stored, str_replace('-', '', $key)) && !str_contains($stored, (string) ChildKey::deviceToken($key)), 'Der Schlüssel steht lesbar in der Datenbank.');
$browser();
$check($refused($adult), 'Ein gewöhnlicher Geräteschlüssel öffnet als eigene Adresse.');

// Das Tablet vergisst jedes Mal alles, die Adresse öffnet trotzdem und ohne neuen Eintrag in der Geräteliste.
$database->exec("UPDATE auth_devices SET created_at = '2026-01-01T00:00:00+00:00', last_seen_at = '2026-01-01T00:00:00+00:00' WHERE label = 'Eigene Adresse'");
$devices = count($service()->devices());
$csrf = null;
foreach ([$key, strtoupper($key), str_replace('-', '', $key)] as $typed) {
    $browser();
    $check($who() === null, 'Ohne Adresse darf der leere Browser nicht angemeldet sein.');
    $session = $service()->openWithStartKey($typed);
    $check($session['authenticated'] && $session['user']['id'] === $sam && ($csrf ??= $session['csrfToken']) === $session['csrfToken'], 'Die Adresse öffnet nicht.');
}
$check(count($service()->devices()) === $devices, 'Jedes Öffnen legt ein neues Gerät an.');
$check(array_column($service()->devices(), 'startKey', 'label')['Eigene Adresse'] === true, 'Die Geräteliste kennt die Adresse nicht.');
$check(strtotime((string) $addresses->read($parent, $sam)['usedAt']) > time() - 60, 'Die letzte Nutzung fehlt.');

// „Profil wechseln“ meldet ab, die Adresse gilt weiter.
$service()->logout();
$check(!isset($_COOKIE['familyhub_device']) && $who() === null, 'Nach „Profil wechseln“ ist das Kind noch angemeldet.');
$browser();
$service()->openWithStartKey($key);
$check($who() === $sam, 'Nach „Profil wechseln“ öffnet die Adresse nicht mehr.');

// Ein gemeinsames Tablet mit zwei Adressen wechselt zwischen den Kindern.
$other = $keyOf($addresses->create($parent, $robin));
$service()->openWithStartKey($other);
$check($who() === $robin, 'Die zweite Adresse wechselt das Kind nicht.');
$service()->openWithStartKey($key);
$check($who() === $sam, 'Die erste Adresse ging beim Wechsel verloren.');

// Erfundene und kaputte Schlüssel.
$browser();
$check($refused(ChildKey::create()) && $refused(str_repeat('A', 43)) && $refused('') && $refused('zu-kurz'), 'Ein erfundener Schlüssel wurde nicht abgelehnt.');

// Pausiert oder kein Kind mehr: zu. Danach wieder offen.
foreach (['is_active = 0' => 'is_active = 1', "role = 'PARENT'" => "role = 'CHILD'"] as $change => $back) {
    $browser();
    $database->exec("UPDATE family_members SET {$change} WHERE uuid = '{$sam}'");
    $check($refused($key), "Die Adresse öffnet trotz „{$change}“.");
    $browser((string) ChildKey::deviceToken($key));
    $check($who() === null, "Der gemerkte Schlüssel öffnet trotz „{$change}“.");
    $database->exec("UPDATE family_members SET {$back} WHERE uuid = '{$sam}'");
}
$browser();
$service()->openWithStartKey($key);
$device = (string) $service()->currentDevice();

// Eine neue PIN meldet andere Geräte ab, die Adresse im Tablet bleibt gültig.
$browser();
$service()->login(['memberId' => $sam, 'secret' => '1234', 'remember' => true, 'deviceLabel' => 'Handy Sam']);
$phone = (string) $_COOKIE['familyhub_device'];
$browser();
$service()->signOutElsewhere($sam);
$browser($phone);
$check($who() === null, 'Nach einer neuen PIN ist das Handy noch angemeldet.');
$browser();
$service()->openWithStartKey($key);
$check($who() === $sam, 'Eine neue PIN hat die Adresse ungültig gemacht.');

// Neue Adresse: Die alte gilt sofort nicht mehr, auch nicht in einem offenen Browser.
$fresh = $keyOf($addresses->create($parent, $sam));
$check($who() === null, 'Mit der alten Adresse geöffnet und noch angemeldet.');
$browser();
$check($fresh !== $key && $refused($key), 'Die alte Adresse öffnet noch.');
$service()->openWithStartKey($fresh);
$device = (string) $service()->currentDevice();

// Aus der Geräteliste genommen oder abgeschaltet: Die Adresse ist weg.
$browser($adult);
$service()->currentUser();
$service()->revokeDevice($device);
$check($addresses->read($parent, $sam)['url'] === null, 'Nach dem Abmelden zeigt die Familie noch eine Adresse.');
$addresses->remove($parent, $robin);
$addresses->remove($parent, $robin);
$browser();
$check($refused($fresh) && $refused($other), 'Eine abgeschaltete Adresse öffnet noch.');

// Ein Symbol aus Version 0.55 bis 0.61 öffnet weiter.
$service()->login(['memberId' => $robin, 'secret' => '5678', 'remember' => true]);
$icon = (string) $_COOKIE['familyhub_device'];
$database->prepare('UPDATE auth_device_tokens SET is_start_key = 1 WHERE token_hash = ?')->execute([hash('sha256', $icon)]);
$browser();
$service()->openWithStartKey($icon);
$check($who() === $robin, 'Ein früher angelegtes Symbol öffnet nicht mehr.');

@unlink($config->secretKeyPath());
echo "Start key smoke test passed.\n";
