<?php
declare(strict_types=1);

/** Fehlversuche bei der Anmeldung: zehn sind frei, danach ist das Profil zwei Minuten gesperrt. */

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
    if (!$valid) { fwrite(STDERR, "Login lock: {$message}\n"); exit(1); }
};

$database = new PDO('sqlite::memory:');
$database->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$database->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
$files = glob($apiPath . '/database/migrations/*.sql') ?: []; sort($files, SORT_NATURAL);
foreach ($files as $file) { $database->exec((string) file_get_contents($file)); }

$now = gmdate('c');
$alex = '11111111-1111-4111-8111-111111111111';
$sam = '33333333-3333-4333-8333-333333333333';
$database->prepare("INSERT INTO family_members (uuid, name, color, role, password_hash, is_active, created_at, updated_at) VALUES (?, 'Alex', '#345B48', 'ADMIN', ?, 1, ?, ?)")
    ->execute([$alex, password_hash('test-passwort-a', PASSWORD_BCRYPT, ['cost' => 4]), $now, $now]);
$database->prepare("INSERT INTO family_members (uuid, name, color, role, pin_hash, is_active, created_at, updated_at) VALUES (?, 'Sam', '#D6855F', 'CHILD', ?, 1, ?, ?)")
    ->execute([$sam, password_hash('4711', PASSWORD_BCRYPT, ['cost' => 4]), $now, $now]);

session_start();
$service = new AuthService(new AuthRepository($database), new PublicUrl(), new RememberedDevice(new DeviceTokenRepository($database), new DeviceCookie()));
$login = static function (string $member, string $secret) use ($service): string {
    try { $service->login(['memberId' => $member, 'secret' => $secret]); return 'OK'; }
    catch (AppException $error) { return $error->errorCode(); }
};
$fail = static fn (int $times): array => array_map(static fn (): string => $login($sam, '0000'), range(1, $times));

$check(array_unique($fail(9)) === ['INVALID_CREDENTIALS'], 'Neun Fehlversuche dürfen nicht sperren.');
$check($login($sam, '4711') === 'OK', 'Nach neun Fehlversuchen muss die richtige PIN gehen.');
$check(array_unique($fail(9)) === ['INVALID_CREDENTIALS'], 'Eine Anmeldung muss den Zähler zurücksetzen.');
$check($login($sam, '0000') === 'LOGIN_RATE_LIMITED', 'Der zehnte Fehlversuch muss sperren.');
$check($login($sam, '4711') === 'LOGIN_RATE_LIMITED', 'Während der Sperre darf auch die richtige PIN nicht gehen.');
$check($login($alex, 'test-passwort-a') === 'OK', 'Die Sperre darf andere Profile nicht treffen.');

$left = strtotime((string) $database->query('SELECT locked_until FROM auth_login_attempts WHERE locked_until IS NOT NULL')->fetchColumn()) - time();
$check($left > 110 && $left <= 120, "Die Sperre muss zwei Minuten dauern, nicht {$left} Sekunden.");
$database->prepare('UPDATE auth_login_attempts SET locked_until = ?')->execute([gmdate('c', time() - 1)]);
$check($login($sam, '0000') === 'INVALID_CREDENTIALS', 'Nach der Sperre muss neu gezählt werden.');
$check($login($sam, '4711') === 'OK', 'Nach der Sperre muss die richtige PIN gehen.');

echo "Login lock smoke test passed.\n";
