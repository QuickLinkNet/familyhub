<?php
declare(strict_types=1);

use FamilyHub\Core\AppException;
use FamilyHub\Core\HouseholdClock;
use FamilyHub\Repositories\BoardCardRepository;
use FamilyHub\Repositories\BoardMarkRepository;
use FamilyHub\Repositories\RewardRepository;
use FamilyHub\Services\BoardCardService;
use FamilyHub\Services\BoardService;
use FamilyHub\Services\MagnetService;

$apiPath = dirname(__DIR__);
spl_autoload_register(static function (string $class) use ($apiPath): void {
    $prefix = 'FamilyHub\\'; if (!str_starts_with($class, $prefix)) { return; }
    $segments = explode('\\', substr($class, strlen($prefix))); $segments[0] = strtolower($segments[0]);
    $path = $apiPath . DIRECTORY_SEPARATOR . implode(DIRECTORY_SEPARATOR, $segments) . '.php'; if (is_file($path)) { require $path; }
});

function boardCheck(bool $condition, string $message): void
{
    if (!$condition) { fwrite(STDERR, $message . "\n"); exit(1); }
}

/** @param callable(): mixed $action */
function boardError(callable $action, string $code, string $message): void
{
    try { $action(); } catch (AppException $error) {
        boardCheck($error->errorCode() === $code, $message . ' (got ' . $error->errorCode() . ')');
        return;
    }
    boardCheck(false, $message . ' (no error)');
}

$database = new PDO('sqlite::memory:');
$database->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$database->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
$database->exec('PRAGMA foreign_keys = ON');
$files = glob($apiPath . '/database/migrations/*.sql') ?: []; sort($files, SORT_NATURAL);
foreach ($files as $file) { $database->exec((string) file_get_contents($file)); }

$parent = ['id' => '11111111-1111-4111-8111-111111111111', 'name' => 'Alex', 'color' => '#345B48', 'role' => 'PARENT'];
$kim = ['id' => '22222222-2222-4222-8222-222222222222', 'name' => 'Kim', 'color' => '#D6855F', 'role' => 'CHILD'];
$sam = ['id' => '33333333-3333-4333-8333-333333333333', 'name' => 'Sam', 'color' => '#6C8AB8', 'role' => 'CHILD'];
$insert = $database->prepare('INSERT INTO family_members (uuid, name, color, role, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)');
foreach ([$parent, $kim, $sam] as $member) { $insert->execute([$member['id'], $member['name'], $member['color'], $member['role'], gmdate('c'), gmdate('c')]); }

$rewards = new RewardRepository($database);
$cards = new BoardCardRepository($database);
$marks = new BoardMarkRepository($database, $rewards);
$magnets = new MagnetService($database);
$service = new BoardCardService($cards, $magnets);
$boardAt = static fn (string $moment): BoardService => new BoardService($cards, $marks, $magnets, $rewards, new HouseholdClock($database, new DateTimeImmutable($moment)));
// Donnerstag 23:30 UTC ist in Berlin schon Freitag.
$board = $boardAt('2026-12-17T23:30:00Z');
$friday = '2026-12-18';
$everyDay = range(1, 7);
$ids = static fn (array $week): array => array_column($week['cards'], 'id', 'title');

boardCheck(HouseholdClock::monday('2026-12-20') === '2026-12-14' && HouseholdClock::monday('2026-12-14') === '2026-12-14', 'Monday must start the week.');
$empty = $board->week($parent);
boardCheck($empty['today'] === $friday && $empty['weekStart'] === '2026-12-14' && $empty['cards'] === [], 'The board must use the household day.');
boardCheck(array_column($empty['kids'], 'magnet') === ['stern', 'planet'], 'Every kid needs its own magnet.');

// Karten anheften: mehrere auf einmal, Regeln immer 1 Stern, bekannte Karten nur einmal.
$pet = ['key' => 'haustier-fuettern', 'group' => 'haushalt', 'icon' => '🐹', 'title' => 'Haustier füttern', 'stars' => 2];
$rule = ['key' => 'zuhoeren', 'group' => 'benehmen', 'icon' => '👂', 'title' => 'Zuhören', 'stars' => 5];
$potty = ['key' => 'toepfchen-benutzen', 'group' => 'pflege', 'icon' => '🚼', 'title' => 'Töpfchen benutzen', 'stars' => 1, 'isPrivate' => false];
$service->pin(['cards' => [$pet, $rule], 'members' => [['memberId' => $kim['id'], 'weekdays' => $everyDay]]], $parent);
$service->pin(['cards' => [$pet], 'members' => [['memberId' => $sam['id'], 'weekdays' => [1, 3]]]], $parent);
$service->pin(['cards' => [$potty], 'members' => [['memberId' => $sam['id'], 'weekdays' => $everyDay]]], $parent);
$week = $board->week($parent);
$id = $ids($week);
$byTitle = array_column($week['cards'], null, 'title');
boardCheck(count($week['cards']) === 3 && count($byTitle['Haustier füttern']['members']) === 2, 'Pinning a known card must add the new kid.');
boardCheck($byTitle['Zuhören']['kind'] === 'RULE' && $byTitle['Zuhören']['stars'] === 1, 'Rules always bring one star.');
boardCheck($byTitle['Töpfchen benutzen']['isPrivate'] === true, 'Confidential catalogue cards must stay confidential.');
$valid = [['memberId' => $kim['id'], 'weekdays' => [1]]];
boardError(static fn () => $service->pin(['cards' => [], 'members' => $valid], $parent), 'VALIDATION_ERROR', 'Empty selection must fail.');
boardError(static fn () => $service->pin(['cards' => [$pet], 'members' => [['memberId' => $parent['id'], 'weekdays' => [1]]]], $parent), 'VALIDATION_ERROR', 'Cards are for kids.');
boardError(static fn () => $service->pin(['cards' => [$pet], 'members' => [['memberId' => $kim['id'], 'weekdays' => []]]], $parent), 'VALIDATION_ERROR', 'A weekday is required.');
boardError(static fn () => $service->pin(['cards' => [['icon' => 'abc'] + $pet], 'members' => $valid], $parent), 'VALIDATION_ERROR', 'Icons must be emoji.');

// Vertrauliche Karten: Eltern und das betroffene Kind, nie Geschwister, nie der Wandbildschirm.
boardCheck(isset($ids($board->week($sam))['Töpfchen benutzen']), 'The kid must see its own confidential card.');
boardCheck(!isset($ids($board->week($kim))['Töpfchen benutzen']), 'Siblings must not see confidential cards.');
boardCheck(!isset($ids($board->week($parent, '', true))['Töpfchen benutzen']), 'The wall must never show confidential cards.');
$board->setMark(['cardId' => $id['Töpfchen benutzen'], 'memberId' => $sam['id'], 'date' => $friday], $sam);
boardCheck($board->week($kim)['marks'] === [] && $board->week($parent, '', true)['marks'] === [] && count($board->week($parent)['marks']) === 1, 'Confidential magnets must be filtered too.');
boardCheck(!in_array('Töpfchen benutzen', array_column($rewards->dashboard()['activity'], 'reason'), true), 'The star book must not name confidential cards.');

// Magnet und Stern gehören zusammen, Doppeltippen bringt nichts extra.
$petMark = ['cardId' => $id['Haustier füttern'], 'memberId' => $kim['id'], 'date' => $friday];
boardCheck($board->setMark($petMark, $kim) === ['points' => 2] && $board->setMark($petMark, $kim) === ['points' => 2], 'A second tap must not add stars.');
boardCheck($board->removeMark($petMark['cardId'], $kim['id'], $friday, $kim) === ['points' => 0] && $board->removeMark($petMark['cardId'], $kim['id'], $friday, $kim) === ['points' => 0], 'Undo must take the stars back once.');

// Rechte: Kinder nur eigene Magnete, nur heute, keine Regeln. Eltern die ganze laufende Woche, nie die Zukunft.
boardError(static fn () => $board->setMark($petMark, $sam), 'FORBIDDEN', 'Kids must not set magnets for siblings.');
boardError(static fn () => $board->setMark(['date' => '2026-12-17'] + $petMark, $kim), 'DAY_CLOSED', 'Kids set magnets for today only.');
boardError(static fn () => $board->setMark(['cardId' => $id['Zuhören']] + $petMark, $kim), 'FORBIDDEN', 'Rule magnets belong to parents.');
boardError(static fn () => $board->setMark(['date' => '2026-12-19'] + $petMark, $parent), 'DAY_CLOSED', 'The future must stay closed.');
boardError(static fn () => $board->setMark(['date' => '2026-12-13'] + $petMark, $parent), 'DAY_CLOSED', 'Past weeks must stay closed.');
boardError(static fn () => $board->setMark(['memberId' => $sam['id']] + $petMark, $parent), 'NOT_SCHEDULED', 'Friday is not a day for this kid.');
$board->setMark(['date' => '2026-12-14'] + $petMark, $parent);
$board->setMark(['cardId' => $id['Zuhören']] + $petMark, $parent);
boardCheck($rewards->balance($kim['id']) === 3, 'Parents may fill the current week.');

// Schon ausgegebene Sterne lassen sich nicht zurückholen.
$rewards->addEntry(['uuid' => 'spent', 'member_uuid' => $kim['id'], 'reward_uuid' => null, 'entry_type' => 'REDEEMED', 'points_delta' => -3, 'reason' => 'Kino', 'created_by_member_uuid' => $parent['id'], 'created_at' => gmdate('c')]);
boardError(static fn () => $board->removeMark($petMark['cardId'], $kim['id'], '2026-12-14', $parent), 'STARS_SPENT', 'Spent stars must not go below zero.');

// Abnehmen: Die Karte verschwindet, alte Wochen und Sterne bleiben.
$service->takeDown($id['Haustier füttern']);
boardCheck(!isset($ids($board->week($parent))['Haustier füttern']), 'Taken down cards must leave the board.');
boardError(static fn () => $board->setMark($petMark, $kim), 'NOT_ON_BOARD', 'Taken down cards take no magnets.');
$nextWeek = $boardAt('2026-12-22T10:00:00Z');
$old = $nextWeek->week($kim, '2026-12-16');
boardCheck(!$old['isCurrentWeek'] && isset($ids($old)['Haustier füttern']) && count($old['marks']) === 2, 'Old weeks must keep their magnets.');
boardCheck($nextWeek->week($kim)['marks'] === [] && $nextWeek->week($kim, '2027-03-01')['isCurrentWeek'], 'Every week starts empty and the future is closed.');
$service->pin(['cards' => [$pet], 'members' => $valid], $parent);
boardCheck($ids($nextWeek->week($parent))['Haustier füttern'] === $id['Haustier füttern'], 'Pinning again must reuse the same card.');

// Eigene Karten bleiben im Kasten, auch wenn sie nicht hängen.
$service->pin(['cards' => [['group' => 'haushalt', 'icon' => '🐔', 'title' => 'Hühner füttern', 'stars' => 2]], 'members' => $valid], $parent);
$own = $board->week($parent)['ownCards'];
$service->update($own[0]['id'], ['stars' => 3, 'members' => $valid] + $own[0], $parent);
$service->takeDown($own[0]['id']);
$own = $board->week($parent)['ownCards'];
boardCheck(count($own) === 1 && !$own[0]['onBoard'] && $own[0]['stars'] === 3 && $own[0]['key'] === null, 'Own cards must stay in the box.');
boardCheck($board->week($kim)['ownCards'] === [], 'Only parents open the box.');

// Magnetform: nie zwei gleiche, und niemandem ändert sich etwas unter der Hand.
boardError(static fn () => $magnets->choose(['shape' => 'planet'], $kim), 'MAGNET_TAKEN', 'Two kids must not share a shape.');
$magnets->choose(['shape' => 'rakete', 'memberId' => $sam['id']], $kim);
boardCheck(array_column($magnets->kids(), 'magnet') === ['rakete', 'planet'], 'Kids choose only for themselves and siblings keep their shape.');
$magnets->choose(['shape' => 'stern', 'memberId' => $sam['id']], $parent);
boardCheck(array_column($magnets->kids(), 'magnet') === ['rakete', 'stern'], 'Parents may choose for a kid.');

echo "Board smoke test passed.\n";
