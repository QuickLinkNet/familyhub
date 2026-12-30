<?php
declare(strict_types=1);

use FamilyHub\Core\AppException;
use FamilyHub\Repositories\FamilyMemberRepository;
use FamilyHub\Repositories\GameProgressRepository;
use FamilyHub\Services\GameProgressService;

$apiPath = dirname(__DIR__);
spl_autoload_register(static function (string $class) use ($apiPath): void {
    $prefix = 'FamilyHub\\'; if (!str_starts_with($class, $prefix)) { return; }
    $segments = explode('\\', substr($class, strlen($prefix))); $segments[0] = strtolower($segments[0]);
    $path = $apiPath . DIRECTORY_SEPARATOR . implode(DIRECTORY_SEPARATOR, $segments) . '.php'; if (is_file($path)) { require $path; }
});
$check = static function (bool $condition, string $message): void { if (!$condition) { fwrite(STDERR, $message . "\n"); exit(1); } };
$fails = static function (callable $action, string $code) use ($check): void {
    try { $action(); } catch (AppException $error) { $check($error->errorCode() === $code, "Erwartet {$code}, bekommen {$error->errorCode()}: {$error->getMessage()}"); return; }
    $check(false, "Erwartet {$code}, aber es ging durch.");
};

$database = new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
$files = glob($apiPath . '/database/migrations/*.sql') ?: []; sort($files, SORT_NATURAL); foreach ($files as $file) { $database->exec((string) file_get_contents($file)); }
$database->exec('PRAGMA foreign_keys = ON');
$person = static function (int $number, string $name, string $role) use ($database): array {
    $id = str_repeat((string) $number, 8) . '-1111-4111-8111-111111111111'; $now = gmdate('c');
    $database->prepare('INSERT INTO family_members (uuid, name, color, role, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)')->execute([$id, $name, '#345B48', $role, $now, $now]);
    return ['id' => $id, 'role' => $role];
};
$admin = $person(1, 'Alex', 'ADMIN'); $parent = $person(2, 'Kim', 'PARENT'); $sam = $person(4, 'Sam', 'CHILD'); $other = $person(5, 'Robin', 'CHILD');
$progress = new GameProgressService(new GameProgressRepository($database), new FamilyMemberRepository($database));
$save = static fn (array $solved, string $state, int $savedAt, array $best = []): array => ['solved' => $solved, 'best' => $best, 'state' => $state, 'savedAt' => $savedAt];

// Am Anfang ist nichts da.
$check(json_encode($progress->show($sam['id'], 'sternhafen')) === '{"solved":[],"best":{},"state":null,"savedAt":0}', 'Ein neuer Stand ist nicht leer.');

// Speichern, dann schickt ein anderes Gerät einen älteren, kleineren Stand.
$progress->save($sam['id'], 'sternhafen', $save([0, 1, 2, 5], '{"index":5}', 2000));
$after = $progress->save($sam['id'], 'sternhafen', $save([0, 7], '{"index":0}', 1000));
$check($after['solved'] === [0, 1, 2, 5, 7], 'Ein älteres Gerät hat Level gelöscht oder neue fehlen.');
$check($after['state'] === '{"index":5}' && $after['savedAt'] === 2000, 'Ein älterer Stand hat den neueren überschrieben.');
$after = $progress->save($sam['id'], 'sternhafen', $save([], '{"index":9}', 3000));
$check($after['solved'] === [0, 1, 2, 5, 7] && $after['state'] === '{"index":9}', 'Ein leerer neuer Stand hat Level gelöscht.');
$check($progress->show($other['id'], 'sternhafen')['solved'] === [], 'Der Stand gilt auch für ein anderes Kind.');

// Eine vorgehende Uhr sperrt spätere Stände nicht aus.
$ahead = $progress->save($sam['id'], 'sternhafen', $save([], '{"index":1}', 99_999_999_999_999));
$check($ahead['savedAt'] <= (int) (microtime(true) * 1000), 'Ein Zeitpunkt in der Zukunft wurde übernommen.');

// Rekorde steigen nur.
$progress->save($sam['id'], 'zahlenfunken', $save([], '{}', 10, ['small' => 120, 'large' => 5]));
$after = $progress->save($sam['id'], 'zahlenfunken', $save([], '{}', 20, ['small' => 40, 'large' => 9]));
$check((array) $after['best'] === ['large' => 9, 'small' => 120], 'Ein Rekord ist gesunken.');
// Zahlenfunken: drei Rekorde vom Zettelspiel und Herzen für 18 Felder der verliebten Zahlen.
$hearts = [];
foreach (['five', 'six', 'seven', 'eight', 'nine', 'ten'] as $target) { foreach (['small', 'medium', 'large'] as $size) { $hearts["love{$target}{$size}"] = 3; } }
$all = (array) $progress->save($sam['id'], 'zahlenfunken', $save([], '{}', 30, ['small' => 1, 'medium' => 7, 'large' => 9] + $hearts))['best'];
$check(count($all) === 21 && $all['lovesevenmedium'] === 3 && $all['small'] === 120, 'Die Herzen wurden nicht gespeichert.');
$tooMany = [];
foreach (range('a', 'z') as $letter) { $tooMany[$letter] = 1; $tooMany[$letter . 'x'] = 1; }
$fails(static fn () => $progress->save($sam['id'], 'zahlenfunken', $save([], '{}', 40, $tooMany)), 'VALIDATION_ERROR');

// Eltern tragen nach, Vorhandenes bleibt.
$games = $progress->catchUp($parent, $sam['id'], 'sternhafen', ['upTo' => 27]);
$check($games[0] === ['game' => 'sternhafen', 'levels' => 60, 'solved' => 27, 'upTo' => 27], 'Nachtragen bis Level 27 stimmt nicht.');
$check($progress->catchUp($parent, $sam['id'], 'sternhafen', ['upTo' => 3])[0]['upTo'] === 27, 'Nachtragen hat Level weggenommen.');
$check(array_column($games, 'game') === ['sternhafen', 'wolkenwerft'], 'Spiele ohne Level gehören nicht in die Übersicht.');
$check($progress->show($sam['id'], 'sternhafen')['state'] === '{"index":1}', 'Nachtragen hat das angefangene Spiel verändert.');

// Grenzen.
$fails(static fn () => $progress->show($sam['id'], 'schach'), 'NOT_FOUND');
$fails(static fn () => $progress->catchUp($parent, $admin['id'], 'sternhafen', ['upTo' => 2]), 'ADMIN_REQUIRED');
$fails(static fn () => $progress->overview($admin, '99999999-1111-4111-8111-111111111111'), 'NOT_FOUND');
foreach ([0, 61, '5', null] as $upTo) { $fails(static fn () => $progress->catchUp($admin, $sam['id'], 'sternhafen', ['upTo' => $upTo]), 'VALIDATION_ERROR'); }
$fails(static fn () => $progress->catchUp($admin, $sam['id'], 'zahlenfunken', ['upTo' => 1]), 'VALIDATION_ERROR');
foreach ([$save([60], '{}', 1), $save([-1], '{}', 1), $save(['1'], '{}', 1), $save([], 'kaputt', 1), $save([], '7', 1), $save([], '{}', -1), $save([], '{}', 1, ['Böse' => 1]), $save([], '{}', 1, ['small' => -1]), $save([], '"' . str_repeat('x', 600_000) . '"', 1), []] as $broken) {
    $fails(static fn () => $progress->save($sam['id'], 'sternhafen', $broken), 'VALIDATION_ERROR');
}

// Wer aus der Familie gelöscht wird, nimmt seine Stände mit.
$database->prepare('DELETE FROM family_members WHERE uuid = ?')->execute([$sam['id']]);
foreach (['game_levels', 'game_records', 'game_states'] as $table) { $check((int) $database->query("SELECT COUNT(*) FROM {$table}")->fetchColumn() === 0, "In {$table} bleiben Reste."); }
echo "Game progress smoke test passed.\n";
