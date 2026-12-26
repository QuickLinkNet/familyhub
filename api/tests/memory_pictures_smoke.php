<?php
declare(strict_types=1);

use FamilyHub\Repositories\MemoryEventRepository;

$apiPath = dirname(__DIR__);
require $apiPath . '/repositories/MemoryEventRepository.php';
$check = static function (bool $condition, string $message): void { if (!$condition) { fwrite(STDERR, $message . "\n"); exit(1); } };

$database = new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
$files = glob($apiPath . '/database/migrations/*.sql') ?: []; sort($files, SORT_NATURAL); foreach ($files as $file) { $database->exec((string) file_get_contents($file)); }
$now = gmdate('c'); $alex = '11111111-1111-4111-8111-111111111111';
$database->prepare('INSERT INTO family_members (uuid, name, color, role, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)')->execute([$alex, 'Alex', '#345B48', 'PARENT', $now, $now]);

$albums = new MemoryEventRepository($database);
$album = static fn (string $id, string $date) => $albums->create(['uuid' => $id, 'title' => $id, 'description' => null, 'event_date' => $date, 'created_by_member_uuid' => $alex, 'created_at' => $now, 'updated_at' => $now]);
$media = static fn (string $id, string $event, int $minute, string $kind = 'IMAGE') => $albums->addMedia(['uuid' => $id, 'event_uuid' => $event, 'stored_name' => $id, 'original_name' => $id, 'mime_type' => $kind === 'IMAGE' ? 'image/jpeg' : 'video/mp4', 'media_kind' => $kind, 'byte_size' => 1, 'created_by_member_uuid' => $alex, 'created_at' => gmdate('c', 1_700_000_000 + $minute * 60)]);
$pictures = static fn (string $id): array => $albums->find($id)['pictureIds'];

$check($albums->events() === [], 'Ohne Alben bleibt die Liste leer.');
$album('see', '2026-07-01'); $album('leer', '2026-06-01'); $album('film', '2026-05-01');
foreach (['a', 'b', 'c', 'd'] as $minute => $id) { $media($id, 'see', $minute); }
$media('video', 'see', 9, 'VIDEO'); $media('nur-video', 'film', 1, 'VIDEO');

$check($pictures('see') === ['d', 'c', 'b'], 'Ohne Titelbild liegen die neuesten Fotos oben, Videos nie.');
$check($pictures('leer') === [] && $pictures('film') === [], 'Ohne Fotos gibt es keine Bilder.');
$check(array_column($albums->events(), 'pictureIds', 'id') === ['see' => ['d', 'c', 'b'], 'leer' => [], 'film' => []], 'Die Liste zeigt dieselben Bilder.');
$albums->setCover('see', 'a'); $check($pictures('see') === ['a', 'd', 'c'], 'Das gewählte Titelbild liegt ganz oben.');
$albums->deleteMedia('a'); $check($pictures('see') === ['d', 'c', 'b'] && $albums->find('see')['coverMediaId'] === null, 'Ein gelöschtes Titelbild verschwindet vom Stapel.');
echo "Memory pictures smoke test passed.\n";
