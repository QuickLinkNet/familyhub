<?php
declare(strict_types=1);

use FamilyHub\Core\AppException;
use FamilyHub\Services\SafariProgressService;

require_once dirname(__DIR__) . '/core/AppException.php';
require_once dirname(__DIR__) . '/services/SafariProgressService.php';

$db = new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$db->exec('PRAGMA foreign_keys = ON');
$db->exec((string) file_get_contents(dirname(__DIR__) . '/database/migrations/002_family_members.sql'));
$db->exec((string) file_get_contents(dirname(__DIR__) . '/database/migrations/039_safari_progress.sql'));
$insert = $db->prepare('INSERT INTO family_members (uuid, name, color, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)');
foreach (['child-a', 'child-b'] as $member) {
    $insert->execute([$member, 'Testperson', '#345B48', 'CHILD', gmdate('c'), gmdate('c')]);
}
$service = new SafariProgressService($db);
$check = static function (bool $valid, string $message): void {
    if (!$valid) { throw new RuntimeException($message); }
};
$check($service->show('child-a') === ['completed' => [], 'stars' => 0, 'unlockedGames' => []], 'Initial state');
try {
    $service->complete('child-a', '2');
    throw new RuntimeException('Locked chapter accepted');
} catch (AppException $error) {
    $check($error->errorCode() === 'CHAPTER_LOCKED', 'Expected locked chapter');
}
foreach ([1 => 1, 2 => 2, 3 => 3, 4 => 4, 5 => 6, 6 => 8] as $chapter => $stars) {
    $progress = $service->complete('child-a', (string) $chapter);
    $check($progress['stars'] === $stars, 'Wrong star total');
    $check($progress['awardedStars'] === ($chapter >= 5 ? 2 : 1), 'Wrong award');
    $repeated = $service->complete('child-a', (string) $chapter);
    $check($repeated['stars'] === $progress['stars'] && $repeated['awardedStars'] === 0, 'Duplicate award');
    $check($progress['unlockedGames'] === ($stars >= 6 ? ['memory', 'balloons'] : ($stars >= 3 ? ['memory'] : [])), 'Wrong unlocks');
}
$check($service->show('child-b')['stars'] === 0, 'Progress leaked between profiles');
try {
    $service->complete('child-a', '7');
    throw new RuntimeException('Invalid chapter accepted');
} catch (AppException $error) {
    $check($error->errorCode() === 'VALIDATION_ERROR', 'Expected validation error');
}
echo "Safari progress smoke test passed.\n";
