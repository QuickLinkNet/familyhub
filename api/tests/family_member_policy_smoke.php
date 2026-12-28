<?php
declare(strict_types=1);

use FamilyHub\Core\AppException;
use FamilyHub\Core\DeviceCookie;
use FamilyHub\Core\PublicUrl;
use FamilyHub\Repositories\AuthRepository;
use FamilyHub\Repositories\DeviceTokenRepository;
use FamilyHub\Repositories\FamilyMemberRepository;
use FamilyHub\Services\AuthService;
use FamilyHub\Services\RememberedDevice;
use FamilyHub\Services\FamilyMemberService;

$apiPath = dirname(__DIR__);
spl_autoload_register(static function (string $class) use ($apiPath): void {
    $segments = explode('\\', $class);
    if (array_shift($segments) !== 'FamilyHub') { return; }
    $segments[0] = strtolower($segments[0]);
    $path = $apiPath . '/' . implode('/', $segments) . '.php';
    if (is_file($path)) { require $path; }
});

$file = tempnam(sys_get_temp_dir(), 'fh-policy-');
$connect = static function () use ($file): PDO {
    $pdo = new PDO('sqlite:' . $file, null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
    $pdo->exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 50');
    return $pdo;
};
$database = $connect();
$migrations = glob($apiPath . '/database/migrations/*.sql') ?: [];
sort($migrations, SORT_NATURAL);
foreach ($migrations as $migration) { $database->exec((string) file_get_contents($migration)); }

$now = gmdate('c');
$database->prepare('INSERT INTO households (uuid, name, locale, timezone, setup_completed_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    ->execute(['99999999-9999-4999-8999-999999999999', 'Testhaushalt', 'de-DE', 'Europe/Berlin', $now, $now, $now]);
$insert = $database->prepare('INSERT INTO family_members (uuid, name, color, role, password_hash, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 1, ?, ?)');
$people = [];
foreach (['jonas' => 'ADMIN', 'miriam' => 'PARENT', 'omaIda' => 'PARENT', 'paul' => 'CHILD'] as $name => $role) {
    $id = sprintf('%08d-1111-4111-8111-111111111111', count($people) + 1);
    $insert->execute([$id, $name, '#345B48', $role, $role === 'CHILD' ? null : 'hash', $now, $now]);
    $people[$name] = ['id' => $id, 'name' => $name, 'color' => '#345B48', 'role' => $role];
}
['jonas' => $admin, 'miriam' => $parent, 'omaIda' => $otherParent, 'paul' => $child] = $people;

$repository = new FamilyMemberRepository($database);
$service = new FamilyMemberService($repository);
session_start();
$auth = new AuthService(new AuthRepository($database), new PublicUrl(), new RememberedDevice(new DeviceTokenRepository($database), new DeviceCookie()));

$checks = 0;
$expect = static function (bool $condition, string $message) use (&$checks): void {
    $checks++;
    if (!$condition) { throw new RuntimeException($message); }
};
$snapshot = static fn (): string => json_encode([
    $database->query('SELECT * FROM family_members ORDER BY id')->fetchAll(),
    $database->query('SELECT COUNT(*) FROM auth_invitations')->fetchColumn(),
], JSON_THROW_ON_ERROR);
$denied = static function (string $code, int $status, callable $action, string $label) use ($expect, $snapshot): void {
    $before = $snapshot();
    try {
        $action();
        $actual = 'erlaubt';
    } catch (AppException $error) {
        $actual = $error->errorCode() . ' ' . $error->statusCode();
    }
    $expect($actual === "$code $status", "$label: erwartet $code $status, war $actual.");
    $expect($before === $snapshot(), "$label: Es wurde trotz Ablehnung etwas geändert.");
};
$newAdult = static fn (string $name, string $role): array => ['name' => $name, 'role' => $role, 'password' => 'test-passwort'];

// Nur ein Admin vergibt die Rolle und verwaltet Admin-Profile.
$denied('ADMIN_REQUIRED', 403, fn () => $service->create($parent, $newAdult('Neu', 'ADMIN')), 'Elternteil legt Admin an');
$denied('ADMIN_REQUIRED', 403, fn () => $service->update($parent, $parent['id'], ['role' => 'ADMIN']), 'Elternteil macht sich zum Admin');
$denied('ADMIN_REQUIRED', 403, fn () => $service->update($parent, $parent['id'], ['role' => 'admin']), 'Rolle in Kleinbuchstaben');
$denied('ADMIN_REQUIRED', 403, fn () => $service->update($parent, $otherParent['id'], ['role' => 'ADMIN']), 'Elternteil befördert andere');
foreach ([['password' => 'neues-passwort'], ['name' => 'Anders'], ['isActive' => false], ['role' => 'PARENT']] as $change) {
    $denied('ADMIN_REQUIRED', 403, fn () => $service->update($parent, $admin['id'], $change), 'Elternteil ändert Admin: ' . key($change));
}
$denied('ADMIN_REQUIRED', 403, fn () => $service->delete($parent, $admin['id']), 'Elternteil löscht Admin');
$denied('ADMIN_REQUIRED', 403, fn () => $auth->createInvitation($parent, ['memberId' => $admin['id']]), 'Elternteil verbindet Handy für Admin');

// Mindestens ein aktiver Admin bleibt, niemand pausiert oder löscht sich selbst.
$denied('LAST_ADMIN_REQUIRED', 409, fn () => $service->update($admin, $admin['id'], ['role' => 'PARENT']), 'Letzter Admin stuft sich herab');
$denied('SELF_PAUSE_FORBIDDEN', 409, fn () => $service->update($admin, $admin['id'], ['isActive' => false]), 'Admin pausiert sich');
$denied('SELF_PAUSE_FORBIDDEN', 409, fn () => $service->update($parent, $parent['id'], ['isActive' => false]), 'Elternteil pausiert sich');
$denied('SELF_DELETE_FORBIDDEN', 409, fn () => $service->delete($admin, $admin['id']), 'Admin löscht sich');
$denied('NOT_FOUND', 404, fn () => $service->update($admin, 'gibt-es-nicht', ['name' => 'Niemand']), 'Unbekanntes Profil');

// Bleibt erlaubt.
$expect($service->update($parent, $parent['id'], ['name' => 'Miriam', 'password' => 'neues-passwort'])['name'] === 'Miriam', 'Eigenes Profil');
$expect($service->update($parent, $otherParent['id'], ['isActive' => false])['isActive'] === false, 'Elternteil pausiert Elternteil');
$expect($service->update($parent, $otherParent['id'], ['isActive' => true])['isActive'] === true, 'Elternteil aktiviert Elternteil');
$expect($service->update($parent, $child['id'], ['pin' => '1234'])['role'] === 'CHILD', 'Elternteil ändert Kind');
$service->delete($parent, $service->create($parent, ['name' => 'Gast', 'role' => 'CHILD'])['id']);
$expect($service->update($admin, $admin['id'], ['name' => 'Jonas', 'password' => 'neues-passwort'])['role'] === 'ADMIN', 'Admin ändert sich');
$expect(isset($auth->createInvitation($admin, ['memberId' => $admin['id']])['url']), 'Admin verbindet eigenes Handy');

// Ein Link eines Elternteils öffnet kein Profil, das inzwischen Admin ist.
$invitation = $auth->createInvitation($parent, ['memberId' => $otherParent['id']]);
parse_str((string) parse_url($invitation['url'], PHP_URL_QUERY), $query);
$expect($auth->invitation($query['token'])['profile']['id'] === $otherParent['id'], 'Link für Elternteil');
$expect($service->update($admin, $otherParent['id'], ['role' => 'ADMIN'])['role'] === 'ADMIN', 'Admin befördert');
$denied('INVITATION_UNAVAILABLE', 410, fn () => $auth->redeemInvitation($query['token'], []), 'Alter Link nach Beförderung');

// Zwei Admins nehmen sich gegenseitig die Rolle: Der zweite Versuch scheitert.
$secondAdmin = ['role' => 'ADMIN'] + $otherParent;
$service->update($admin, $secondAdmin['id'], ['role' => 'PARENT']);
$denied('LAST_ADMIN_REQUIRED', 409, fn () => $service->update($secondAdmin, $admin['id'], ['role' => 'PARENT']), 'Gegenseitig herabgestuft');
$denied('LAST_ADMIN_REQUIRED', 409, fn () => $service->update($secondAdmin, $admin['id'], ['isActive' => false]), 'Letzter Admin wird pausiert');
$denied('LAST_ADMIN_REQUIRED', 409, fn () => $service->delete($secondAdmin, $admin['id']), 'Letzter Admin wird gelöscht');

// Während Prüfung und Änderung laufen, kommt keine andere Verbindung dazwischen.
$other = new FamilyMemberRepository($connect());
$blocked = $repository->exclusively(static function () use ($other): bool {
    try { $other->exclusively(static fn (): bool => true); return false; } catch (PDOException) { return true; }
});
$expect($blocked, 'Gleichzeitige Änderung wurde nicht gesperrt.');
$expect($other->exclusively(static fn (): bool => true), 'Sperre wurde nicht freigegeben.');

// Haushalt ohne aktiven Admin: Ein Elternteil darf einen bestimmen.
$database->exec("UPDATE family_members SET is_active = 0 WHERE role = 'ADMIN'");
$expect($service->update($parent, $parent['id'], ['role' => 'ADMIN'])['role'] === 'ADMIN', 'Elternteil übernimmt ohne Admin');
$denied('ADMIN_REQUIRED', 403, fn () => $service->update(['role' => 'PARENT'] + $otherParent, $otherParent['id'], ['role' => 'ADMIN']), 'Danach gilt die Regel wieder');

unset($other, $database);
echo "Family member policy smoke test passed ({$checks} checks).\n";
