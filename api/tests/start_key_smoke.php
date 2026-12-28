<?php
declare(strict_types=1);

/** Startschlüssel: Das Symbol auf dem Startbildschirm öffnet das Profil eines Kindes, auch wenn der Browser alles vergessen hat. */

use FamilyHub\Core\AppException;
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

$service = static fn (): AuthService => new AuthService(new AuthRepository($database), new PublicUrl(), new RememberedDevice(new DeviceTokenRepository($database), new DeviceCookie()));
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

// Erwachsene bekommen keinen, und ihr Geräteschlüssel öffnet auf diesem Weg nicht.
$browser();
$service()->login(['memberId' => $alex, 'secret' => 'test-passwort-a', 'remember' => true]);
$adult = (string) $_COOKIE['familyhub_device'];
try { $service()->createStartKey(); $check(false, 'Ein Erwachsener hat einen Startschlüssel bekommen.'); }
catch (AppException $error) { $check($error->errorCode() === 'FORBIDDEN', 'Falsche Meldung für Erwachsene.'); }
$browser();
$check($refused($adult), 'Ein gewöhnlicher Geräteschlüssel öffnet als Startschlüssel.');

// Sam meldet sich einmal mit PIN an und bekommt den Schlüssel für das Symbol.
$browser();
$login = $service()->login(['memberId' => $sam, 'secret' => '1234', 'remember' => true, 'deviceLabel' => 'Tablet Sam']);
$start = $service()->createStartKey();
$key = $start['key'];
$check(DeviceCookie::isToken($key) && $start['csrfToken'] === $login['csrfToken'], 'Der Startschlüssel passt nicht zum angemeldeten Gerät.');
$check($service()->createStartKey()['key'] === $key, 'Zweimal nachgefragt muss derselbe Schlüssel herauskommen.');
$devices = count($service()->devices());

// Der Browser vergisst alles, das Symbol öffnet trotzdem, beliebig oft und ohne neuen Eintrag in der Geräteliste.
for ($round = 0; $round < 3; $round++) {
    $browser();
    $check($who() === null, 'Ohne Symbol darf der leere Browser nicht angemeldet sein.');
    $session = $service()->openWithStartKey($key);
    $check($session['authenticated'] && $session['user']['id'] === $sam && $session['csrfToken'] === $start['csrfToken'], 'Das Symbol öffnet nicht.');
}
$check(count($service()->devices()) === $devices, 'Jedes Öffnen legt ein neues Gerät an.');
$check(array_column($service()->devices(), 'startKey', 'label')['Tablet Sam'] === true, 'Die Geräteliste kennt das Symbol nicht.');

// „Profil wechseln“ meldet ab, das Symbol gilt weiter.
$service()->logout();
$check(!isset($_COOKIE['familyhub_device']) && $who() === null, 'Nach „Profil wechseln“ ist das Kind noch angemeldet.');
$browser();
$service()->openWithStartKey($key);
$check($who() === $sam, 'Nach „Profil wechseln“ öffnet das Symbol nicht mehr.');

// Ein gemeinsames Tablet mit zwei Symbolen wechselt zwischen den Kindern.
$browser();
$service()->login(['memberId' => $robin, 'secret' => '5678', 'deviceLabel' => 'Tablet Robin']);
$other = $service()->createStartKey()['key'];
$check($other !== $key && $who() === $robin, 'Ohne „Angemeldet bleiben“ fehlt der Startschlüssel.');
$service()->openWithStartKey($key);
$check($who() === $sam, 'Das zweite Symbol wechselt das Kind nicht.');
$service()->openWithStartKey($other);
$check($who() === $robin, 'Der Schlüssel des Geschwisters ging beim Wechsel verloren.');

// Erfundene und kaputte Schlüssel.
$browser();
$check($refused(str_repeat('A', 43)) && $refused('') && $refused('zu-kurz'), 'Ein erfundener Schlüssel wurde nicht abgelehnt.');

// Pausiert: zu. Wieder aktiv: offen.
$database->exec("UPDATE family_members SET is_active = 0 WHERE uuid = '{$sam}'");
$check($refused($key), 'Ein pausiertes Profil kommt über das Symbol herein.');
$database->exec("UPDATE family_members SET is_active = 1 WHERE uuid = '{$sam}'");
$service()->openWithStartKey($key);
$device = (string) $service()->currentDevice();

// Aus der Geräteliste genommen: Das Symbol öffnet nicht mehr. Eine neue PIN wirkt genauso.
$browser($adult);
$service()->currentUser();
$service()->revokeDevice($device);
$browser();
$check($refused($key), 'Ein abgemeldetes Tablet öffnet noch über das Symbol.');
$service()->signOutElsewhere($robin);
$check($refused($other), 'Nach einer neuen PIN öffnet das alte Symbol noch.');

echo "Start key smoke test passed.\n";
