<?php
declare(strict_types=1);

use FamilyHub\Config\Config;
use FamilyHub\Core\AppException;
use FamilyHub\Core\Logger;
use FamilyHub\Core\MemoryMediaStore;
use FamilyHub\Repositories\MediaBackupRepository;
use FamilyHub\Services\MediaBackupService;
use FamilyHub\Services\MediaRestoreService;

$apiPath = dirname(__DIR__);
spl_autoload_register(static function (string $class) use ($apiPath): void {
    $prefix = 'FamilyHub\\';
    if (!str_starts_with($class, $prefix)) { return; }
    $segments = explode('\\', substr($class, strlen($prefix))); $segments[0] = strtolower($segments[0]);
    $path = $apiPath . DIRECTORY_SEPARATOR . implode(DIRECTORY_SEPARATOR, $segments) . '.php';
    if (is_file($path)) { require $path; }
});

$check = static function (bool $condition, string $message): void { if (!$condition) { throw new RuntimeException($message); } };
$rejects = static function (callable $action, string $code) use ($check): void {
    try { $action(); } catch (AppException $exception) { $check($exception->errorCode() === $code, 'Expected ' . $code . ', got ' . $exception->errorCode()); return; }
    throw new RuntimeException('Expected ' . $code . '.');
};
$uuid = static fn (int $number): string => sprintf('%08d-2222-4333-8444-555555555555', $number);
$removeTree = static function (string $root): void {
    if (!is_dir($root)) { return; }
    $items = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root, FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::CHILD_FIRST);
    foreach ($items as $item) { $item->isDir() ? @rmdir($item->getPathname()) : @unlink($item->getPathname()); }
    @rmdir($root);
};

$base = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'familyhub-media-smoke-' . bin2hex(random_bytes(4));
$database = new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$database->exec('CREATE TABLE memory_events (uuid TEXT, title TEXT, deleted_at TEXT NULL)');
$database->exec('CREATE TABLE memory_media (id INTEGER PRIMARY KEY, uuid TEXT, event_uuid TEXT, stored_name TEXT, original_name TEXT, media_kind TEXT, byte_size INTEGER, deleted_at TEXT NULL)');
/** Alter und neuer Server mit demselben Datenbankstand, aber eigenem Speicher. */
$server = static function (string $name) use ($base, $database): array {
    $config = new Config($base . DIRECTORY_SEPARATOR . $name);
    foreach ([$config->backupsPath(), $config->logsPath()] as $directory) { mkdir($directory, 0775, true); }
    $repository = new MediaBackupRepository($database); $store = new MemoryMediaStore($config->memoryMediaPath()); $logger = new Logger($config);
    $backups = new MediaBackupService($repository, $store, $config, $logger);
    return [$config, $backups, new MediaRestoreService($repository, $store, $backups, $config, $logger)];
};
$upload = static function (MediaRestoreService $restores, string $file) use ($base): array {
    ['id' => $id, 'chunkSize' => $chunkSize] = $restores->begin();
    $source = fopen($file, 'rb'); $offset = 0; $chunk = $base . DIRECTORY_SEPARATOR . 'chunk';
    while (($data = stream_get_contents($source, $chunkSize)) !== '' && $data !== false) {
        file_put_contents($chunk, $data);
        $restores->append($id, $offset, $chunk);
        // Das erste Stück kommt nach einem Verbindungsabbruch doppelt an.
        if ($offset === 0) { $restores->append($id, 0, $chunk); }
        $offset += strlen($data);
    }
    fclose($source);
    return $restores->finish($id);
};

try {
    [$oldConfig, $oldBackups] = $server('old');
    [$newConfig, $newBackups, $restores] = $server('new');
    $album = $uuid(1); $deletedAlbum = $uuid(2);
    $database->exec("INSERT INTO memory_events VALUES ('$album', 'Sommer', NULL), ('$deletedAlbum', 'Alt', '2026-01-01')");
    mkdir($oldConfig->memoryMediaPath() . DIRECTORY_SEPARATOR . $album, 0775, true);
    $insert = $database->prepare('INSERT INTO memory_media VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    $paths = [];
    $add = static function (int $number, string $kind, int $size, bool $write = true) use ($insert, $uuid, $album, $oldConfig, $newConfig, &$paths): void {
        $name = $uuid($number) . ($kind === 'VIDEO' ? '.mp4' : '.jpg');
        $insert->execute([$number, $uuid($number), $album, $name, 'Datei ' . $number, $kind, $size, null]);
        if (!$write) { return; }
        $path = $oldConfig->memoryMediaPath() . DIRECTORY_SEPARATOR . $album . DIRECTORY_SEPARATOR . $name;
        $file = fopen($path, 'wb'); $block = random_bytes(min($size, 1_048_576));
        for ($left = $size; $left > 0; $left -= strlen($block)) { fwrite($file, $left < strlen($block) ? substr($block, 0, $left) : $block); }
        fclose($file);
        $paths[$path] = $newConfig->memoryMediaPath() . DIRECTORY_SEPARATOR . $album . DIRECTORY_SEPARATOR . $name;
    };
    for ($number = 10; $number < 50; $number++) { $add($number, 'IMAGE', 20_000 + $number); }
    $add(50, 'VIDEO', 150 * 1024 * 1024);
    $add(51, 'VIDEO', 90 * 1024 * 1024);
    $add(52, 'VIDEO', 60 * 1024 * 1024);
    $insert->execute([60, $uuid(60), $album, $uuid(60) . '.jpg', 'Gelöscht', 'IMAGE', 5, '2026-01-01']);
    $insert->execute([61, $uuid(61), $deletedAlbum, $uuid(61) . '.jpg', 'Altes Album', 'IMAGE', 5, null]);

    $overview = $oldBackups->overview();
    $check($overview['photoCount'] === 40 && $overview['videoCount'] === 3 && $overview['missingCount'] === 0, 'The overview counts are wrong.');
    $check($overview['size'] > 268_435_456 && count($overview['parts']) === 4, 'The media were not split as expected.');
    $check(array_sum(array_column($overview['parts'], 'fileCount')) === 43 && array_sum(array_column($overview['parts'], 'size')) === $overview['size'], 'The parts do not cover all media.');
    $rejects(static fn () => $oldBackups->createPart(10, 52), 'VALIDATION_ERROR');
    $rejects(static fn () => $oldBackups->createPart(900, 901), 'NOT_FOUND');
    $rejects(static fn () => $oldBackups->createPart(52, 10), 'NOT_FOUND');

    $parts = array_map(static fn (array $part): string => $oldBackups->createPart($part['from'], $part['to'])['path'], $overview['parts']);
    $check($newBackups->overview()['missingCount'] === 43, 'A new server must report all media as missing.');

    // Beschädigter Teil: ein Bild passt nicht zur Prüfsumme, der Rest kommt trotzdem an.
    $tampered = $base . DIRECTORY_SEPARATOR . 'tampered.zip'; copy($parts[0], $tampered);
    $zip = new ZipArchive(); $zip->open($tampered); $zip->addFromString('memories/' . $album . '/' . $uuid(10) . '.jpg', str_repeat('x', 20_010)); $zip->close();
    $result = $upload($restores, $tampered);
    $check($result['installed'] === 39 && $result['damaged'] === ['Datei 10'] && $result['missingCount'] === 4, 'The damaged photo was not reported.');

    $result = $upload($restores, $parts[0]);
    $check($result['installed'] === 1 && $result['present'] === 39 && $result['damaged'] === [], 'The intact part did not repair the damaged photo.');
    foreach (array_slice($parts, 1) as $part) { $check($upload($restores, $part)['installed'] === 1, 'A video was not restored.'); }
    $check($newBackups->overview()['missingCount'] === 0, 'Media are still missing after the restore.');
    foreach ($paths as $old => $new) { $check(is_file($new) && hash_file('sha256', $old) === hash_file('sha256', $new), 'A restored file differs: ' . basename($new)); }

    // Vorhandenes gleicher Größe bleibt, Abgeschnittenes wird ersetzt, Gelöschtes kommt nicht zurück.
    $targets = array_values($paths);
    file_put_contents($targets[1], str_repeat('y', 20_011)); file_put_contents($targets[2], 'kurz');
    $database->exec("UPDATE memory_media SET deleted_at = '2026-01-02' WHERE id = 13"); unlink($targets[3]);
    $result = $upload($restores, $parts[0]);
    $check($result['different'] === 1 && $result['installed'] === 1 && $result['unknown'] === 1 && $result['present'] === 37, 'Existing media were not handled carefully.');
    $check(file_get_contents($targets[1]) === str_repeat('y', 20_011) && !is_file($targets[3]), 'Existing or deleted media were changed.');

    // Ein gelöschtes Bild verschiebt die übrigen Teile nicht.
    $check(array_column(array_slice($oldBackups->overview()['parts'], 1), 'from') === [50, 51, 52], 'Deleting a photo moved other parts.');

    // Abgebrochene und fremde Dateien.
    $cut = $base . DIRECTORY_SEPARATOR . 'cut.zip'; file_put_contents($cut, substr((string) file_get_contents($parts[0]), 0, 50_000));
    $rejects(static fn () => $upload($restores, $cut), 'INVALID_MEDIA_PART');
    $foreign = $base . DIRECTORY_SEPARATOR . 'foreign.zip'; $zip = new ZipArchive(); $zip->open($foreign, ZipArchive::CREATE); $zip->addFromString('manifest.json', '{"format":"familyhub-portable-archive"}'); $zip->close();
    $rejects(static fn () => $upload($restores, $foreign), 'INVALID_MEDIA_PART');
    $zip = new ZipArchive(); $zip->open($foreign, ZipArchive::CREATE | ZipArchive::OVERWRITE); $zip->addFromString('../../evil.php', 'x');
    $zip->addFromString('manifest.json', json_encode(['format' => 'familyhub-media-part', 'formatVersion' => 1, 'files' => ['../../evil.php' => ['size' => 1, 'sha256' => hash('sha256', 'x')]]])); $zip->close();
    $check($upload($restores, $foreign)['unknown'] === 1 && glob($base . '/evil.php') === [] && glob($base . '/new/evil.php') === [], 'A foreign path was accepted.');
    $id = $restores->begin()['id'];
    $rejects(static fn () => $restores->append($id, 5, $cut), 'UPLOAD_OUT_OF_ORDER');
    $rejects(static fn () => $restores->append('../x', 0, $cut), 'NOT_FOUND');
    $rejects(static fn () => $restores->finish(str_repeat('a', 32)), 'NOT_FOUND');

    // Fehlt eine Datei auf dem Server, steht sie mit Namen und Album in der Übersicht.
    $add(70, 'IMAGE', 99, false);
    $check($oldBackups->overview()['missing'] === [['name' => 'Datei 70', 'album' => 'Sommer']], 'The missing file is not listed.');

    $leftover = glob($newConfig->memoryMediaPath() . '/*/*.tmp') ?: [];
    $check($leftover === [] && count(glob($newConfig->backupsPath() . '/.media-upload-*') ?: []) === 1, 'Temporary files were left behind.');
    touch($newConfig->backupsPath() . '/.media-upload-' . $id . '.tmp', time() - 90_000);
    $newBackups->removeStale();
    $check((glob($newConfig->backupsPath() . '/.media-*') ?: []) === [], 'Stale uploads were not removed.');
    echo "Media backup smoke test passed.\n";
} finally {
    gc_collect_cycles();
    $removeTree($base);
}
