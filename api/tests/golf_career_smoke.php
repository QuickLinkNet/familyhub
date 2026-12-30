<?php
declare(strict_types=1);

/** Golf-Karriere: Münzen, Laden, Kleidung, Tagesaufgaben, Erfolge, Kunststücke und Familien-Bestenliste. */

use FamilyHub\Core\AppException;
use FamilyHub\Core\HouseholdClock;
use FamilyHub\Repositories\FamilyMemberRepository;
use FamilyHub\Repositories\GameUnlockRepository;
use FamilyHub\Repositories\GolfBestRepository;
use FamilyHub\Repositories\GolfCareerRepository;
use FamilyHub\Services\GameAccessService;
use FamilyHub\Services\GolfBoardService;
use FamilyHub\Services\GolfCareerService;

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
$kim = $person(2, 'Kim', 'PARENT'); $sam = $person(4, 'Sam', 'CHILD');
$access = new GameAccessService(new GameUnlockRepository($database), new FamilyMemberRepository($database));
$boards = new GolfBoardService(new GolfBestRepository($database), $access);
$on = static fn (string $day): GolfCareerService => new GolfCareerService(
    $database, new GolfCareerRepository($database), $access, $boards,
    new HouseholdClock($database, new DateTimeImmutable($day . ' 12:00:00 UTC'))
);
$golf = $on('2027-01-04');
$tally = ['perfect' => 0, 'boosts' => 0, 'long' => 0, 'putt' => 0, 'knocks' => 0];
$leg = static fn (string $key, array $more = []): array => array_merge(['key' => $key, 'type' => 'leg', 'hole' => 'muehlenbucht', 'mode' => 'stroke', 'strokes' => 6, 'holed' => true, 'far' => 0, 'tally' => $tally], $more);
$coins = static fn (array $view): int => array_sum(array_column($view['news'], 'coins'));
$done = static fn (array $list): array => array_column(array_filter($list, static fn (array $entry): bool => $entry['done']), 'id');

// Am Anfang liegt ein Geschenk bereit. Gesperrte Kinder haben noch keine Karriere.
$start = $golf->show($kim);
$check($start['coins'] === 100 && $start['items']->saft === 2 && count($start['tasks']) === 3 && $done($start['tasks']) === [], 'Der Anfang stimmt nicht.');
foreach ([static fn () => $golf->show($sam), static fn () => $golf->record($sam, ['events' => [$leg('leg-1')]]), static fn () => $golf->buy($sam, ['id' => 'saft']), static fn () => $golf->wear($sam, [])] as $attempt) { $fails($attempt, 'GAME_LOCKED'); }

// Eine Bahn über Par: zehn Münzen und der erste Erfolg. Dieselbe Meldung zählt nur einmal.
$view = $golf->record($kim, ['events' => [$leg('leg-1')]]);
$check($view['news'][0] === ['text' => 'Bahn gespielt', 'coins' => 10] && in_array('first', $done($view['earned']), true) && $view['coins'] === 100 + $coins($view), 'Die erste Bahn wurde falsch belohnt.');
$again = $golf->record($kim, ['events' => [$leg('leg-1')]]);
$check($again['news'] === [] && $again['coins'] === $view['coins'], 'Eine Meldung wurde doppelt gezählt.');

// Hole-in-one, Nah ran und eine gemeinsame Runde.
$ace = $golf->record($kim, ['events' => [$leg('leg-2', ['strokes' => 1])]]);
$check($ace['news'][0]['coins'] === 80 && array_diff(['ace', 'birdie'], $done($ace['earned'])) === [], 'Das Hole-in-one wurde falsch belohnt.');
$near = $golf->record($kim, ['events' => [$leg('leg-3', ['mode' => 'near', 'strokes' => 1, 'holed' => false, 'far' => 1.5]), ['key' => 'round-1', 'type' => 'round']]]);
$check(array_column(array_slice($near['news'], 0, 2), 'coins') === [18, 15] && in_array('spot', $done($near['earned']), true), 'Nah ran wurde falsch belohnt.');
$lost = $golf->record($kim, ['events' => [$leg('leg-4', ['hole' => 'riesenmuehle', 'strokes' => 10, 'holed' => false, 'far' => 22.5])]]);
$check($lost['news'][0]['coins'] === 5 && $lost['earned'][1]['have'] === 1, 'Ein aufgehobener Ball gilt als geschafft.');

// Tagesaufgaben: jede einmal, am nächsten Tag neue.
$busy = array_map(static fn (string $hole): array => $leg("leg-{$hole}", ['hole' => $hole, 'strokes' => 2, 'tally' => array_merge($tally, ['perfect' => 3, 'boosts' => 2, 'long' => 200, 'putt' => 5])]), ['riesenmuehle', 'ballonkueste', 'muehlenbucht']);
$view = $golf->record($kim, ['events' => [...$busy, $leg('leg-5', ['mode' => 'near', 'strokes' => 1, 'holed' => false, 'far' => 9])]]);
$check(count($done($view['tasks'])) === 3 && in_array('island', $done($view['earned']), true), 'Die Aufgaben sind nicht geschafft.');
$check(array_filter($golf->record($kim, ['events' => [$leg('leg-6')]])['news'], static fn (array $news): bool => str_starts_with($news['text'], 'Aufgabe')) === [], 'Eine Aufgabe wurde zweimal belohnt.');
$tomorrow = $on('2027-01-05')->show($kim);
$check($done($tomorrow['tasks']) === [] && array_column($tomorrow['tasks'], 'id') !== array_column($view['tasks'], 'id') && in_array('island', $done($tomorrow['earned']), true), 'Am nächsten Tag stimmen die Aufgaben nicht.');

// Laden: kaufen, sitzt sofort, nichts doppelt, nichts auf Pump.
$rich = $golf->show($kim)['coins'];
$view = $golf->buy($kim, ['id' => 'partyhut']);
$check($view['coins'] === $rich - 120 && $view['owned'] === ['partyhut'] && $view['worn']->hat === 'partyhut', 'Der Kauf stimmt nicht.');
$fails(static fn () => $golf->buy($kim, ['id' => 'partyhut']), 'ALREADY_OWNED');
$fails(static fn () => $golf->buy($kim, ['id' => 'zauberstab']), 'NOT_FOUND');
$check($golf->buy($kim, ['id' => 'klee'])['items']->klee === 3, 'Der Helfer fehlt im Beutel.');
$database->exec('UPDATE golf_careers SET coins = 19');
$fails(static fn () => $golf->buy($kim, ['id' => 'klee']), 'TOO_EXPENSIVE');

// Umkleide: nur Eigenes, ausziehen geht auch.
$check((array) $golf->wear($kim, ['worn' => ['hat' => 'krone']])['worn'] === [], 'Fremde Kleidung lässt sich anziehen.');
$check((array) $golf->wear($kim, ['worn' => ['hat' => 'partyhut', 'trail' => 'feuer']])['worn'] === ['hat' => 'partyhut'], 'Eigene Kleidung lässt sich nicht anziehen.');

// Perfekt-Serie: Münzen dazu, ein Erfolg, und nie mehr als fünf je Treffer. Ältere Geräte melden keine Serie.
$view = $golf->record($kim, ['events' => [$leg('serie-1', ['tally' => array_merge($tally, ['perfect' => 3, 'combo' => 3, 'bonus' => 5, 'ice' => 1])])]]);
$check($view['news'][1] === ['text' => 'Perfekt-Serie', 'coins' => 5] && array_diff(['combo', 'ice'], $done($view['earned'])) === [], 'Die Serie wurde falsch belohnt.');
$fails(static fn () => $golf->record($kim, ['events' => [$leg('serie-2', ['tally' => array_merge($tally, ['perfect' => 1, 'combo' => 1, 'bonus' => 6])])]]), 'VALIDATION_ERROR');

// Kunststücke: Münzen je Stück, ohne Zielhilfe zählen Bahn und Kunststücke doppelt, die Serie nicht.
$with = static fn (array $more): array => ['tally' => array_merge($tally, $more)];
$pairs = static fn (array $view): array => array_column($view['news'], 'coins', 'text');
$view = $golf->record($kim, ['events' => [$leg('kunst-1', $with(['putt' => 10, 'feats' => ['putt' => 1, 'sand' => 1]]))]]);
$check(array_slice($pairs($view), 0, 3) === ['Bahn gespielt' => 10, 'Langer Putt' => 10, 'Sandkünstler' => 15], 'Kunststücke wurden falsch belohnt.');
$view = $golf->record($kim, ['events' => [$leg('kunst-2', ['strokes' => 3] + $with(['bare' => 1, 'perfect' => 2, 'bonus' => 2, 'feats' => ['chip' => 1]]))]]);
$check(array_slice($pairs($view), 0, 4) === ['Bahn gespielt' => 30, 'Direkt eingelocht' => 30, 'Ohne Zielhilfe: doppelt' => 60, 'Perfekt-Serie' => 2], 'Ohne Zielhilfe stimmt der Lohn nicht.');
$check(array_diff(['direct', 'master'], $done($view['earned'])) === [], 'Kunststücke fehlen bei den Erfolgen.');
$ace = $golf->record($kim, ['events' => [$leg('kunst-3', ['strokes' => 1] + $with(['feats' => ['ace' => 1]]))]]);
$check($ace['news'][0]['coins'] === 80 && !isset($pairs($ace)['Volltreffer']), 'Das Hole-in-one wurde doppelt bezahlt.');
$lost = $golf->record($kim, ['events' => [$leg('kunst-4', ['strokes' => 10, 'holed' => false, 'far' => 9.5] + $with(['bare' => 1]))]]);
$check(array_column($lost['earned'], 'have', 'id')['bare'] === 1, 'Ein aufgehobener Ball zählt als Bahn ohne Zielhilfe.');
foreach ([['feats' => ['zauber' => 1]], ['feats' => ['putt' => 2]], ['feats' => ['putt' => 1, 'chip' => 1]], ['feats' => ['close' => 7]], ['feats' => ['ace' => 1]], ['feats' => ['close' => 0]], ['feats' => 'viele'], ['bare' => 2]] as $wrong) {
    $fails(static fn () => $golf->record($kim, ['events' => [$leg('kunst-5', $with($wrong))]]), 'VALIDATION_ERROR');
}
$fails(static fn () => $golf->record($kim, ['events' => [$leg('kunst-6', ['holed' => false, 'strokes' => 10] + $with(['feats' => ['putt' => 1]]))]]), 'VALIDATION_ERROR');

// Familien-Bestenliste: weniger Schläge, dann ohne Zielhilfe, dann wer früher dran war. Einen Rekord gibt es nur, wenn jemand anderes Platz 1 verliert.
$alex = $person(3, 'Alex', 'PARENT');
$board = static fn (string $id): array => array_column($boards->show($kim)['boards'], 'rows', 'id')[$id];
$record = static fn (array $who, string $key, int $strokes, array $more = []): bool => isset($pairs($golf->record($who, ['events' => [$leg($key, ['hole' => 'ballonkueste', 'strokes' => $strokes] + $with($more))]]))['Familienrekord: Ballonküste']);
$database->exec('DELETE FROM golf_bests');
$check(!$record($kim, 'liste-1', 5) && !$record($kim, 'liste-2', 4), 'Der erste Eintrag ist noch kein Rekord.');
$database->exec('UPDATE golf_bests SET reached_at = reached_at - 60');
$check(!$record($alex, 'liste-3', 6) && !$record($alex, 'liste-4', 4), 'Ein Rekord ohne Überholen wurde belohnt.');
$check(array_column($board('ballonkueste'), 'value', 'name') === ['Kim' => 4, 'Alex' => 4], 'Bei Gleichstand steht vorn, wer früher dran war.');
$check($record($alex, 'liste-5', 4, ['bare' => 1]) && array_column($board('ballonkueste'), 'bare', 'name') === ['Alex' => true, 'Kim' => false], 'Ohne Zielhilfe zählt bei Gleichstand mehr.');
$check(!$record($alex, 'liste-6', 7) && $record($kim, 'liste-7', 3) && $board('ballonkueste')[0] === ['memberId' => $kim['id'], 'name' => 'Kim', 'color' => '#345B48', 'value' => 3, 'bare' => false], 'Der neue Rekord fehlt.');
$check($board('riesenmuehle') === [] && $board('long') !== [], 'Die Listen sind durcheinander.');
$golf->record($alex, ['events' => [$leg('liste-8', $with(['long' => 399, 'bare' => 1]))]]);
$check($board('long')[0]['name'] === 'Alex' && $board('long')[0]['value'] === 399 && $board('long')[0]['bare'], 'Der weiteste Schlag fehlt.');
$fails(static fn () => $boards->show($sam), 'GAME_LOCKED');
$database->prepare('UPDATE family_members SET is_active = 0 WHERE uuid = ?')->execute([$alex['id']]);
$check(array_column($board('ballonkueste'), 'name') === ['Kim'], 'Wer nicht mehr dabei ist, steht noch in der Liste.');

// Helfer verbrauchen, nie unter null.
$use = static fn (string $key): int => $golf->record($kim, ['events' => [['key' => $key, 'type' => 'item', 'item' => 'saft']]])['items']->saft;
$check([$use('item-1'), $use('item-1'), $use('item-2'), $use('item-3')] === [1, 1, 0, 0], 'Der Beutel zählt falsch.');

// Unsinn kommt nicht durch und hinterlässt nichts.
$before = $golf->show($kim);
foreach ([[], ['events' => []], ['events' => ['x']], ['events' => [['key' => 'a', 'type' => 'round']]], ['events' => [['key' => 'okay-1', 'type' => 'geschenk']]], ['events' => [$leg('okay-2'), $leg('okay-3', ['strokes' => 0])]],
    ['events' => [$leg('okay-4', ['hole' => 'drachenbucht'])]], ['events' => [$leg('okay-5', ['tally' => ['perfect' => 999]])]], ['events' => [$leg('okay-6', ['far' => 'nah'])]], ['events' => [['key' => 'okay-7', 'type' => 'item', 'item' => 'krone']]]] as $wrong) {
    $fails(static fn () => $golf->record($kim, $wrong), 'VALIDATION_ERROR');
}
$check($golf->show($kim) == $before && $golf->record($kim, ['events' => [$leg('okay-2')]])['news'] !== [], 'Eine abgelehnte Meldung hat etwas verändert.');

// Freigeschaltete Kinder haben ihre eigene Karriere, und mit dem Profil verschwindet alles.
(new GameUnlockRepository($database))->set($sam['id'], 'golf', true);
$check($golf->record($sam, ['events' => [$leg('leg-1')]])['coins'] > 100, 'Zwei Personen teilen sich Meldungen.');
$database->prepare('DELETE FROM family_members WHERE uuid = ?')->execute([$sam['id']]);
$check((int) $database->query("SELECT COUNT(*) FROM golf_careers WHERE member_uuid = '{$sam['id']}'")->fetchColumn() === 0, 'Die Karriere überlebt das Profil.');

echo "Golf career smoke test passed.\n";
