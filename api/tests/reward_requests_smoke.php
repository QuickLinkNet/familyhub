<?php
declare(strict_types=1);

use FamilyHub\Core\AppException;
use FamilyHub\Repositories\FamilyMemberRepository;
use FamilyHub\Repositories\RewardRepository;
use FamilyHub\Repositories\RewardRequestRepository;
use FamilyHub\Services\ReminderPlanner;
use FamilyHub\Services\RewardRequestService;
use FamilyHub\Services\RewardService;

$apiPath = dirname(__DIR__);
spl_autoload_register(static function (string $class) use ($apiPath): void {
    $prefix = 'FamilyHub\\'; if (!str_starts_with($class, $prefix)) { return; }
    $segments = explode('\\', substr($class, strlen($prefix))); $segments[0] = strtolower($segments[0]);
    $path = $apiPath . DIRECTORY_SEPARATOR . implode(DIRECTORY_SEPARATOR, $segments) . '.php'; if (is_file($path)) { require $path; }
});

function requestCheck(bool $condition, string $message): void
{
    if (!$condition) { fwrite(STDERR, $message . "\n"); exit(1); }
}

/** @param callable(): mixed $action */
function expectError(callable $action, string $code, string $message): AppException
{
    try { $action(); } catch (AppException $error) {
        requestCheck($error->errorCode() === $code, $message . ' (got ' . $error->errorCode() . ')');
        return $error;
    }
    requestCheck(false, $message . ' (no error)');
    throw new LogicException('unreachable');
}

$database = new PDO('sqlite::memory:');
$database->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$database->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
$files = glob($apiPath . '/database/migrations/*.sql') ?: []; sort($files, SORT_NATURAL);
foreach ($files as $file) { $database->exec((string) file_get_contents($file)); }

$now = gmdate('c');
$parent = ['id' => '11111111-1111-4111-8111-111111111111', 'name' => 'Alex', 'color' => '#345B48', 'role' => 'PARENT'];
$kid = ['id' => '22222222-2222-4222-8222-222222222222', 'name' => 'Kim', 'color' => '#D6855F', 'role' => 'CHILD'];
$sibling = ['id' => '33333333-3333-4333-8333-333333333333', 'name' => 'Sam', 'color' => '#6C8AB8', 'role' => 'CHILD'];
$insert = $database->prepare('INSERT INTO family_members (uuid, name, color, role, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)');
foreach ([$parent, $kid, $sibling] as $member) { $insert->execute([$member['id'], $member['name'], $member['color'], $member['role'], $now, $now]); }

$rewardRepository = new RewardRepository($database);
$requestRepository = new RewardRequestRepository($database, $rewardRepository);
$rewards = new RewardService($rewardRepository, new FamilyMemberRepository($database), $requestRepository);
$requests = new RewardRequestService($rewardRepository, $requestRepository, $rewards);
$balance = static fn (array $dashboard, string $id): int => (int) array_values(array_filter($dashboard['balances'], static fn (array $entry): bool => $entry['member']['id'] === $id))[0]['points'];

$rewards->create(['title' => 'Kino', 'costPoints' => 10, 'icon' => '🎬', 'color' => '#D6855F'], $parent);
$dashboard = $rewards->create(['title' => 'Eis essen', 'costPoints' => 4, 'icon' => '🍦', 'color' => '#D6855F'], $parent);
[$iceId, $cinemaId] = [$dashboard['rewards'][0]['id'], $dashboard['rewards'][1]['id']];
$rewards->bonus(['memberId' => $kid['id'], 'points' => 12, 'reason' => 'Toll geholfen'], $parent);

// Kinder lösen nicht direkt ein; eine Anfrage bucht noch nichts.
expectError(static fn () => $rewards->redeem($cinemaId, [], $kid), 'FORBIDDEN', 'Child must not redeem directly.');
$afterRequest = $requests->create($cinemaId, $kid);
requestCheck($balance($afterRequest, $kid['id']) === 12, 'Request must not deduct stars.');
requestCheck(count($afterRequest['requests']) === 1 && $afterRequest['requests'][0]['status'] === 'PENDING', 'Pending request missing.');
expectError(static fn () => $requests->create($cinemaId, $kid), 'ALREADY_REQUESTED', 'Only one open request per wish.');
expectError(static fn () => $requests->create($iceId, $kid), 'INSUFFICIENT_POINTS', 'Pending requests must reserve stars.');
expectError(static fn () => $requests->create($cinemaId, $parent), 'FORBIDDEN', 'Adults redeem directly.');
requestCheck($rewards->dashboard($sibling)['requests'] === [], 'Siblings must not see other requests.');

// Zurückziehen nur durch das Kind selbst.
$requestId = $afterRequest['requests'][0]['id'];
expectError(static fn () => $requests->withdraw($requestId, $sibling), 'FORBIDDEN', 'Sibling must not withdraw.');
$withdrawn = $requests->withdraw($requestId, $kid);
requestCheck($withdrawn['requests'] === [], 'Withdrawn request must disappear.');
expectError(static fn () => $requests->withdraw($requestId, $kid), 'REQUEST_CLOSED', 'Withdrawing twice must fail.');

// Ablehnen mit kurzer Begründung, nur durch Eltern.
$second = $requests->create($cinemaId, $kid)['requests'][0]['id'];
expectError(static fn () => $requests->decline($second, [], $kid), 'FORBIDDEN', 'Child must not decline.');
$declined = $requests->decline($second, ['reason' => 'Erst am Wochenende'], $parent);
$kidView = $rewards->dashboard($kid)['requests'];
requestCheck($kidView[0]['status'] === 'DECLINED' && $kidView[0]['reason'] === 'Erst am Wochenende' && $balance($declined, $kid['id']) === 12, 'Decline failed.');

// Genehmigen bucht wie ein Einlösen und erscheint im Sternenbuch.
$third = $requests->create($cinemaId, $kid)['requests'][0]['id'];
expectError(static fn () => $requests->approve($third, $kid), 'FORBIDDEN', 'Child must not approve.');
$plan = (new ReminderPlanner())->build($parent, [], [], [], [], new DateTimeImmutable(), $requestRepository->pending());
requestCheck(in_array('WISH', array_column($plan['items'], 'type'), true), 'Reminder center must show pending wishes.');
$approved = $requests->approve($third, $parent);
requestCheck($balance($approved, $kid['id']) === 2, 'Approval must deduct stars.');
requestCheck($approved['activity'][0]['type'] === 'REDEEMED' && $approved['activity'][0]['rewardTitle'] === 'Kino', 'Approval must appear in the star book.');
expectError(static fn () => $requests->approve($third, $parent), 'REQUEST_CLOSED', 'Approving twice must fail.');

// Reicht der Stand bei der Genehmigung nicht mehr, scheitert sie mit klarer Meldung.
$rewards->bonus(['memberId' => $kid['id'], 'points' => 2, 'reason' => 'Zimmer aufgeräumt'], $parent);
$fourth = $requests->create($iceId, $kid)['requests'][0]['id'];
$rewards->redeem($iceId, ['memberId' => $kid['id']], $parent);
$error = expectError(static fn () => $requests->approve($fourth, $parent), 'INSUFFICIENT_POINTS', 'Approval without stars must fail.');
requestCheck(str_contains($error->getMessage(), 'Kim hat nur noch 0 Sterne'), 'Insufficient message must be German and clear.');
requestCheck($requestRepository->find($fourth)['status'] === 'PENDING', 'Failed approval must keep the request open.');

echo "Reward request smoke test passed.\n";
