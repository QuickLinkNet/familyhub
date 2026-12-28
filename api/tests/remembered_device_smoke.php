<?php
declare(strict_types=1);

/** „Angemeldet bleiben“: stille Anmeldung nach Ablauf der Sitzung und alle Wege, sie zu beenden. */

use FamilyHub\Core\DeviceCookie;
use FamilyHub\Core\PublicUrl;
use FamilyHub\Repositories\AuthRepository;
use FamilyHub\Repositories\DeviceTokenRepository;
use FamilyHub\Services\AuthService;
use FamilyHub\Services\RememberedDevice;

$apiPath = dirname(__DIR__);
spl_autoload_register(static function (string $class) use ($apiPath): void {
    $segments = explode('\\', substr($class, strlen('FamilyHub\\'))); $segments[0] = strtolower($segments[0]);
    $path = $apiPath . '/' . implode('/', $segments) . '.php';
    if (is_file($path)) { require $path; }
});
$check = static function (bool $valid, string $message): void {
    if (!$valid) { fwrite(STDERR, "Remembered device: {$message}\n"); exit(1); }
};

$database = new PDO('sqlite::memory:');
$database->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$database->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
$database->exec('PRAGMA foreign_keys = ON');
$files = glob($apiPath . '/database/migrations/*.sql') ?: []; sort($files, SORT_NATURAL);
foreach ($files as $file) { $database->exec((string) file_get_contents($file)); }

$now = gmdate('c');
$alex = '11111111-1111-4111-8111-111111111111';
$kim = '22222222-2222-4222-8222-222222222222';
$insert = $database->prepare('INSERT INTO family_members (uuid, name, color, role, password_hash, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 1, ?, ?)');
$insert->execute([$alex, 'Alex', '#345B48', 'ADMIN', password_hash('test-passwort-a', PASSWORD_DEFAULT), $now, $now]);
$insert->execute([$kim, 'Kim', '#D6855F', 'PARENT', password_hash('test-passwort-k', PASSWORD_DEFAULT), $now, $now]);

$service = static fn (): AuthService => new AuthService(new AuthRepository($database), new PublicUrl(), new RememberedDevice(new DeviceTokenRepository($database), new DeviceCookie()));
/** Wechselt in einen anderen Browser oder lässt die Sitzung ablaufen: Nur das Cookie des Geräts bleibt. */
$browser = static function (?string $cookie): void {
    if (session_status() !== PHP_SESSION_ACTIVE) { session_start(); }
    session_regenerate_id(true);
    $_SESSION = [];
    if ($cookie === null) { unset($_COOKIE['familyhub_device']); } else { $_COOKIE['familyhub_device'] = $cookie; }
};
$cookie = static fn (): ?string => $_COOKIE['familyhub_device'] ?? null;

// Ohne Häkchen endet die Anmeldung mit der Sitzung.
$browser(null);
$service()->login(['memberId' => $alex, 'secret' => 'test-passwort-a']);
$check($cookie() === null, 'Ohne Häkchen darf es keinen Schlüssel geben.');
$browser(null);
$check($service()->currentUser() === null, 'Ohne Häkchen muss die Anmeldung enden.');

// Mit Häkchen öffnet das Gerät still eine neue Sitzung.
$first = $service()->login(['memberId' => $alex, 'secret' => 'test-passwort-a', 'remember' => true, 'deviceLabel' => 'Handy A']);
$phone = $cookie();
$check(is_string($phone) && strlen($phone) === 43, 'Der Schlüssel fehlt.');
$remembered = array_column($service()->devices(), 'remembered', 'label');
$check($remembered['Handy A'] === true && count(array_filter($remembered)) === 1, 'Die Geräteliste zeigt nicht, welches Gerät angemeldet bleibt.');
$check((int) $database->query("SELECT COUNT(*) FROM auth_device_tokens WHERE token_hash = " . $database->quote($phone))->fetchColumn() === 0, 'Der Schlüssel steht im Klartext in der Datenbank.');
$devices = count($service()->devices());
$browser($phone);
$again = $service()->session();
$check($again['authenticated'] && $again['user']['id'] === $alex, 'Das Gerät wurde nicht still angemeldet.');
$check($again['csrfToken'] === $first['csrfToken'], 'Eine offene App könnte nach der stillen Anmeldung nicht mehr speichern.');
$check(count($service()->devices()) === $devices, 'Die stille Anmeldung darf kein neues Gerät anlegen.');
$browser($phone);
$check($service()->currentUser() !== null, 'Der Schlüssel muss mehrmals gelten.');

// Fremde und erfundene Schlüssel.
$browser(str_repeat('A', 43));
$check($service()->currentUser() === null && $cookie() === null, 'Ein erfundener Schlüssel wurde nicht abgelehnt.');
$browser('zu-kurz');
$check($service()->currentUser() === null, 'Ein kaputter Schlüssel wurde nicht abgelehnt.');

// Ein abgelaufener Schlüssel öffnet nicht mehr.
$database->exec("UPDATE auth_device_tokens SET expires_at = '2020-01-01T00:00:00+00:00'");
$browser($phone);
$check($service()->currentUser() === null, 'Ein abgelaufener Schlüssel öffnet noch.');

// Ein neues Passwort meldet alle anderen Geräte ab, dieses nicht.
$browser(null);
$service()->login(['memberId' => $alex, 'secret' => 'test-passwort-a', 'remember' => true, 'deviceLabel' => 'Handy B']);
$other = $cookie();
$browser(null);
$service()->login(['memberId' => $kim, 'secret' => 'test-passwort-k', 'remember' => true, 'deviceLabel' => 'Handy Kim']);
$kimPhone = $cookie();
$browser(null);
$service()->login(['memberId' => $alex, 'secret' => 'test-passwort-a', 'remember' => true, 'deviceLabel' => 'Handy C']);
$current = $cookie();
$service()->signOutElsewhere($alex);
$check($service()->currentUser() !== null, 'Das Gerät mit dem neuen Passwort wurde abgemeldet.');
$browser($other);
$check($service()->currentUser() === null, 'Ein anderes Gerät blieb nach dem neuen Passwort angemeldet.');
$browser($kimPhone);
$check(($service()->currentUser()['id'] ?? null) === $kim, 'Ein fremdes Profil wurde mit abgemeldet.');

// Aus der Geräteliste abmelden gilt auch für eine laufende Sitzung.
$kimDevice = (string) $service()->currentDevice();
$running = $_SESSION;
$browser($current);
$service()->currentUser();
$service()->revokeDevice($kimDevice);
$browser($kimPhone);
$_SESSION = $running;
$check($service()->currentUser() === null, 'Ein abgemeldetes Gerät ist noch angemeldet.');
$browser($kimPhone);
$check($service()->currentUser() === null, 'Der Schlüssel eines abgemeldeten Geräts öffnet noch.');

// Abmelden vergisst den Schlüssel, auch auf dem Server.
$browser($current);
$check($service()->currentUser() !== null, 'Handy C sollte noch angemeldet sein.');
$service()->logout();
$check($cookie() === null, 'Nach dem Abmelden liegt der Schlüssel noch im Browser.');
$browser($current);
$check($service()->currentUser() === null, 'Nach dem Abmelden öffnet der alte Schlüssel noch.');

// Ein pausiertes Profil kommt nicht mehr herein.
$browser(null);
$service()->login(['memberId' => $kim, 'secret' => 'test-passwort-k', 'remember' => true]);
$paused = $cookie();
$database->exec("UPDATE family_members SET is_active = 0 WHERE uuid = '{$kim}'");
$browser($paused);
$check($service()->currentUser() === null, 'Ein pausiertes Profil wurde still angemeldet.');

echo "Remembered device smoke test passed.\n";
