<?php
declare(strict_types=1);

/** Online-Runden mit Lobby und die Sperre für Kinder. */

use FamilyHub\Core\AppException;
use FamilyHub\Repositories\FamilyMemberRepository;
use FamilyHub\Repositories\GameRoomRepository;
use FamilyHub\Repositories\GameUnlockRepository;
use FamilyHub\Services\GameAccessService;
use FamilyHub\Services\GameRoomService;
use FamilyHub\Services\GolfRules;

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
$access = new GameAccessService(new GameUnlockRepository($database), new FamilyMemberRepository($database));
$rooms = new GameRoomService($database, new GameRoomRepository($database), $access, ['golf' => new GolfRules()]);
$age = static fn (string $code, int $seconds) => $database->prepare('UPDATE game_rooms SET updated_at = ? WHERE code = ?')->execute([time() - $seconds, $code]);
$stroke = ['aim' => 0.13, 'power' => 0.81, 'club' => 0, 'top' => 0, 'side' => 0, 'miss' => 0, 'boost' => '', 'item' => '', 'at' => 0];
$cup = static fn (int $strokes): array => ['x' => 25, 'z' => -190, 'strokes' => $strokes, 'over' => true, 'holed' => true, 'careful' => false, 'charge' => 4, 'far' => 0];

// Erwachsene spielen sofort, Kinder erst nach dem Freischalten.
$check($access->openFor($parent) === ['golf'] && $access->openFor($sam) === [], 'Am Anfang stimmt die Sperre nicht.');
$room = $rooms->open($parent, 'golf');
$code = $room['code'];
$check($room['status'] === 'waiting' && $room['game'] === null && $room['label'] === 'Bahn 3, Mühlenbucht' && array_column($room['players'], 'name') === ['Kim'], 'Die neue Runde stimmt nicht.');
foreach ([static fn () => $rooms->open($sam, 'golf'), static fn () => $rooms->lobby($sam, 'golf'), static fn () => $rooms->join($sam, $code), static fn () => $rooms->show($sam, $code)] as $attempt) { $fails($attempt, 'GAME_LOCKED'); }
$fails(static fn () => $rooms->open($parent, 'schach'), 'NOT_FOUND');
$fails(static fn () => $rooms->open($parent, 'golf', ['holes' => ['drachenbucht']]), 'INVALID_MOVE');

// Freischalten gilt für ein Kind und nur für Spiele, die man sich verdient.
$fails(static fn () => $access->change($parent, $sam['id'], 'memory', ['unlocked' => true]), 'NOT_FOUND');
$fails(static fn () => $access->change($parent, $sam['id'], 'golf', ['unlocked' => 'ja']), 'VALIDATION_ERROR');
$fails(static fn () => $access->change($admin, $parent['id'], 'golf', ['unlocked' => true]), 'VALIDATION_ERROR');
$fails(static fn () => $access->change($parent, 'niemand', 'golf', ['unlocked' => true]), 'NOT_FOUND');
$check($access->change($parent, $sam['id'], 'golf', ['unlocked' => true]) === ['golf'], 'Freischalten klappt nicht.');
$check($access->change($parent, $sam['id'], 'golf', ['unlocked' => true]) === ['golf'], 'Zweimal freischalten klappt nicht.');
$check($access->openFor($sam) === ['golf'] && $access->openFor($other) === [], 'Es wurde das falsche Kind freigeschaltet.');

// Lobby: offene Runde sehen, mitspielen, starten.
$fails(static fn () => $rooms->start($parent, $code), 'CANNOT_START');
$check(array_column($rooms->lobby($sam, 'golf'), 'code') === [$code], 'Die offene Runde fehlt in der Lobby.');
$rooms->join($sam, $code);
$check(array_column($rooms->join($sam, $code)['players'], 'name') === ['Kim', 'Sam'], 'Doppelt mitspielen legt zwei Plätze an.');
$fails(static fn () => $rooms->start($sam, $code), 'FORBIDDEN');
$room = $rooms->start($parent, $code);
$check($room['status'] === 'playing' && $room['game']['order'] === [$parent['id'], $sam['id']], 'Die Runde hat nicht begonnen.');
$fails(static fn () => $rooms->join($admin, $code), 'GAME_STARTED');
$fails(static fn () => $rooms->show($admin, $code), 'FORBIDDEN');
$check($rooms->lobby($admin, 'golf') === [] && count($rooms->lobby($sam, 'golf')) === 1, 'Laufende Runden sieht, wer nicht mitspielt.');

// Spielen bis zum Ende, jede Änderung zählt die Version hoch.
$people = [$parent['id'] => $parent, $sam['id'] => $sam];
$before = $room['version'];
$room = $rooms->act($sam, $code, ['type' => 'look', 'who' => 'lina']);
$check($room['game']['looks'][1] === 'lina' && $room['version'] > $before, 'Die Figurenwahl kommt nicht an.');
for ($n = 1; $n <= 2; $n++) { $room = $rooms->act($people[$room['game']['turnId']], $code, ['type' => 'stroke', 'n' => $n, 'stroke' => $stroke, 'lie' => $cup(1)]); }
$check($room['status'] === 'finished' && $rooms->show($parent, $code) === $room, 'Die Runde endet nicht.');
$fails(static fn () => $rooms->act($sam, $code, ['type' => 'look', 'who' => 'paul']), 'NOT_PLAYING');
$check($rooms->lobby($parent, 'golf') === [], 'Eine beendete Runde steht noch in der Lobby.');
$room = $rooms->start($parent, $code);
$check($room['status'] === 'playing' && $room['game']['looks'][1] === 'lina' && $room['game']['moves'] === 0, '„Nochmal“ klappt nicht.');

// Wieder gesperrt: kein Schlag mehr, aber gehen darf man immer. Dann ist die Runde für alle vorbei.
$access->change($admin, $sam['id'], 'golf', ['unlocked' => false]);
$fails(static fn () => $rooms->act($sam, $code, ['type' => 'look', 'who' => 'paul']), 'GAME_LOCKED');
$rooms->leave($sam, $code);
$check($rooms->show($parent, $code)['status'] === 'closed', 'Nach dem Verlassen läuft die Runde weiter.');
$access->change($admin, $sam['id'], 'golf', ['unlocked' => true]);

// Die Wahl beim Eröffnen steht in der Lobby und gilt beim Start.
$code = $rooms->open($parent, 'golf', ['mode' => 'near', 'holes' => ['riesenmuehle']])['code'];
$check($rooms->lobby($sam, 'golf')[0]['label'] === 'Nah ran: Bahn 1, Riesenmühle', 'Die gewählte Bahn fehlt in der Lobby.');
$rooms->join($sam, $code);
$check($rooms->start($parent, $code)['game']['holes'] === ['riesenmuehle'], 'Gespielt wird eine andere Bahn.');
$rooms->leave($sam, $code);

// Vor dem Start wird nur der Platz frei, und vier Plätze sind genug.
$more = array_map(static fn (int $number): array => $person($number, "Gast {$number}", 'PARENT'), [6, 7, 8]);
$code = $rooms->open($parent, 'golf')['code'];
$rooms->join($sam, $code); $rooms->leave($sam, $code);
$check(array_column($rooms->show($parent, $code)['players'], 'name') === ['Kim'], 'Der Platz wurde nicht frei.');
foreach ($more as $guest) { $rooms->join($guest, $code); }
$fails(static fn () => $rooms->join($sam, $code), 'ROOM_FULL');
$next = $rooms->open($parent, 'golf')['code'];
$check($rooms->show($parent, $code)['status'] === 'closed', 'Zwei wartende Runden von derselben Person.');

// Vergessene Runden verschwinden von selbst, eine Runde darf aber über Nacht liegen.
$age($next, 2000);
$check($rooms->lobby($sam, 'golf') === [] && count($rooms->lobby($parent, 'golf')) === 1, 'Eine alte wartende Runde stört in der Lobby.');
$age($next, 8000);
$check($rooms->lobby($parent, 'golf') === [], 'Eine vergessene Runde bleibt offen.');
$code = $rooms->open($parent, 'golf')['code']; $rooms->join($sam, $code); $rooms->start($parent, $code);
$age($code, 60_000);
$check(count($rooms->lobby($sam, 'golf')) === 1, 'Über Nacht ist die Runde verloren gegangen.');
$age($code, 200_000);
$check($rooms->lobby($sam, 'golf') === [] && $rooms->show($sam, $code)['status'] === 'closed', 'Eine uralte Runde bleibt offen.');
$age($code, 200_000);
$rooms->open($parent, 'golf');
$fails(static fn () => $rooms->show($sam, $code), 'NO_ROOM');

// Ein gelöschtes Profil beendet die Runde.
$code = $rooms->open($parent, 'golf')['code']; $rooms->join($sam, $code); $rooms->start($parent, $code);
$database->prepare('DELETE FROM family_members WHERE uuid = ?')->execute([$sam['id']]);
$check($rooms->act($parent, $code, ['type' => 'look', 'who' => 'paul'])['status'] === 'closed', 'Ohne Gegenüber läuft die Runde weiter.');

echo "Game rooms smoke test passed.\n";
