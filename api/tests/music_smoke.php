<?php
declare(strict_types=1);

use FamilyHub\Core\AppException;
use FamilyHub\Core\ByteRange;
use FamilyHub\Core\PhotoStore;
use FamilyHub\Core\SongStore;
use FamilyHub\Core\SongTags;
use FamilyHub\Repositories\FamilyMemberRepository;
use FamilyHub\Repositories\SongRepository;
use FamilyHub\Services\MusicService;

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

// Ausschnitte: So fragen Browser und iPhones.
$range = static function (?string $header, int $size = 1000): ?array { $part = ByteRange::from($header, $size); return $part === null ? null : [$part->start, $part->end, $part->isPart]; };
foreach ([
    [null, [0, 999, false]], ['bytes=0-', [0, 999, true]], ['bytes=0-1', [0, 1, true]], ['bytes=200-499', [200, 499, true]], ['bytes=900-5000', [900, 999, true]],
    ['bytes=-100', [900, 999, true]], ['bytes=-5000', [0, 999, true]], ['bytes=1000-', null], ['bytes=-0', null],
    ['bytes=5-2', [0, 999, false]], ['bytes=0-1,5-6', [0, 999, false]], ['bytes=-', [0, 999, false]], ['quatsch', [0, 999, false]],
] as [$header, $expected]) { $check($range($header) === $expected, 'Ausschnitt falsch: ' . var_export($header, true) . ' ' . json_encode($range($header))); }

// Kleine MP3 mit Titel und Bild, in beiden Fassungen des ID3-Kopfs.
$png = (string) base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', true);
$seven = static fn (int $number): string => chr($number >> 21 & 127) . chr($number >> 14 & 127) . chr($number >> 7 & 127) . chr($number & 127);
$frame = static fn (int $version, string $name, string $content): string => $name . ($version === 4 ? $seven(strlen($content)) : pack('N', strlen($content))) . "\0\0" . $content;
$mp3 = static fn (int $version, string $frames): string => 'ID3' . chr($version) . "\0\0" . $seven(strlen($frames) + 20) . $frames . str_repeat("\0", 20) . str_repeat("\xFF\xFB\x90\x00" . str_repeat("\0", 413), 20);
$folder = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'familyhub-music-' . bin2hex(random_bytes(4)); mkdir($folder);
$put = static function (string $name, string $content) use ($folder): array { $path = $folder . DIRECTORY_SEPARATOR . 'upload-' . bin2hex(random_bytes(4)); file_put_contents($path, $content); return ['name' => $name, 'tmp_name' => $path, 'size' => strlen($content), 'error' => UPLOAD_ERR_OK]; };
$tagged = $put('a.mp3', $mp3(3, $frame(3, 'TIT2', "\1\xFF\xFE" . mb_convert_encoding('Sams Räuberlied', 'UTF-16LE', 'UTF-8')) . $frame(3, 'APIC', "\0image/png\0\3Cover\0" . $png)));
$check(SongTags::read($tagged['tmp_name']) === ['title' => 'Sams Räuberlied', 'cover' => $png], 'ID3 2.3 wird nicht gelesen.');
$newer = $put('b.mp3', $mp3(4, $frame(4, 'TIT2', "\3Größer Tag\0") . $frame(4, 'APIC', "\1image/png\0\3\xFF\xFEC\0\0\0" . $png)));
$check(SongTags::read($newer['tmp_name']) === ['title' => 'Größer Tag', 'cover' => $png], 'ID3 2.4 wird nicht gelesen.');
foreach (['', 'ID3', "ID3\3\0\0\x7F\x7F\x7F\x7Fkurz", 'ID3' . "\3\0\0" . $seven(30) . "TIT2\xFF\xFF\xFF\xFF\0\0", 'Kein Lied'] as $broken) {
    $check(SongTags::read($put('x', $broken)['tmp_name']) === ['title' => null, 'cover' => null], 'Ein kaputter Kopf liefert Unsinn.');
}

$database = new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
$files = glob($apiPath . '/database/migrations/*.sql') ?: []; sort($files, SORT_NATURAL); foreach ($files as $file) { $database->exec((string) file_get_contents($file)); }
$database->exec('PRAGMA foreign_keys = ON');
$person = static function (int $number, string $name, string $role) use ($database): array {
    $id = str_repeat((string) $number, 8) . '-1111-4111-8111-111111111111'; $now = gmdate('c');
    $database->prepare('INSERT INTO family_members (uuid, name, color, role, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)')->execute([$id, $name, '#345B48', $role, $now, $now]);
    return ['id' => $id, 'role' => $role];
};
$alex = $person(1, 'Alex', 'ADMIN'); $sam = $person(4, 'Sam', 'CHILD'); $robin = $person(5, 'Robin', 'CHILD');
$songs = new class($folder . DIRECTORY_SEPARATOR . 'music') extends SongStore {
    protected function isUpload(string $temporary): bool { return is_file($temporary); }
    protected function moveUpload(string $temporary, string $target): bool { return rename($temporary, $target); }
};
$covers = new PhotoStore($folder . DIRECTORY_SEPARATOR . 'covers');
$music = new MusicService(new SongRepository($database), new FamilyMemberRepository($database), $songs, $covers);
$titles = static fn (array $list): array => array_column($list, 'title');

// Ein Lied für Sam, eins für alle.
$own = $music->add($tagged, ['memberIds' => json_encode([$sam['id']]), 'duration' => '95'], $alex)[0];
$check($own['title'] === 'Sams Räuberlied' && $own['duration'] === 95 && $own['hasCover'] && $own['memberIds'] === [$sam['id']], 'Titel, Länge, Bild oder Person fehlen.');
$music->add($put('Unser_Quatsch Lied.mp3', $mp3(3, '')), ['duration' => 'x'], $alex);
$shared = array_values(array_filter($music->all($alex), static fn (array $song): bool => $song['memberIds'] === []))[0];
$check($shared['title'] === 'Unser Quatsch Lied' && $shared['duration'] === null && !$shared['hasCover'], 'Der Dateiname wird nicht zum Titel.');
$check(count($music->all($alex)) === 2 && count($music->all($sam)) === 2 && $titles($music->all($robin)) === ['Unser Quatsch Lied'], 'Ein Kind sieht die falschen Lieder.');
$check(array_column($music->all($sam), 'memberIds') === [[], []], 'Kinder erfahren, für wen Lieder sind.');
$check(is_file($music->audio($own['id'], $sam)['path']) && $music->audio($own['id'], $sam)['mimeType'] === 'audio/mpeg', 'Sam kann das Lied nicht hören.');
$check(file_get_contents($music->cover($own['id'], $sam)['path']) === $png, 'Das Bild ist nicht da.');
$fails(static fn () => $music->audio($own['id'], $robin), 'NOT_FOUND');
$fails(static fn () => $music->cover($own['id'], $robin), 'NOT_FOUND');
$fails(static fn () => $music->cover($shared['id'], $sam), 'NOT_FOUND');

// Ändern und löschen.
$music->update($own['id'], ['title' => ' Räuber ', 'memberIds' => [$robin['id'], $robin['id']]], $alex);
$check($titles($music->all($robin)) === ['Räuber', 'Unser Quatsch Lied'] || $titles($music->all($robin)) === ['Unser Quatsch Lied', 'Räuber'], 'Das Lied ist nicht bei Robin.');
$fails(static fn () => $music->audio($own['id'], $sam), 'NOT_FOUND');
foreach ([['title' => '', 'memberIds' => []], ['title' => str_repeat('x', 81), 'memberIds' => []], ['title' => 'Lied'], ['title' => 'Lied', 'memberIds' => ['fremd']], ['title' => 'Lied', 'memberIds' => 'alle']] as $broken) {
    $fails(static fn () => $music->update($own['id'], $broken, $alex), 'VALIDATION_ERROR');
}
$path = $music->audio($own['id'], $alex)['path']; $music->delete($own['id']);
$check(!is_file($path) && count($music->all($alex)) === 1 && (glob($folder . '/covers/*') ?: []) === [], 'Nach dem Löschen bleiben Dateien.');
$fails(static fn () => $music->delete($own['id']), 'NOT_FOUND');

// Fremde Dateien und Reste.
$fails(static fn () => $music->add($put('bild.mp3', $png), [], $alex), 'VALIDATION_ERROR');
$fails(static fn () => $music->add($put('seite.mp3', '<?php echo 1;'), [], $alex), 'VALIDATION_ERROR');
$fails(static fn () => $music->add([], [], $alex), 'VALIDATION_ERROR');
$fails(static fn () => $music->add($put('x.mp3', $mp3(3, '')), ['memberIds' => '["fremd"]'], $alex), 'VALIDATION_ERROR');
$check(count(glob($folder . '/music/*') ?: []) === 1, 'Abgelehnte Dateien bleiben liegen.');
$wave = $music->add($put('ton.wav', 'RIFF' . pack('V', 36) . 'WAVEfmt ' . pack('VvvVVvv', 16, 1, 1, 8000, 8000, 1, 8) . 'data' . pack('V', 0)), [], $alex);
$check(in_array('ton', $titles($wave), true) && $music->audio($wave[array_search('ton', $titles($wave), true)]['id'], $sam)['mimeType'] === 'audio/wav', 'WAV geht nicht.');

foreach (['music', 'covers', ''] as $part) { $directory = rtrim($folder . DIRECTORY_SEPARATOR . $part, DIRECTORY_SEPARATOR); foreach (glob($directory . '/*') ?: [] as $file) { if (is_file($file)) { unlink($file); } } if (is_dir($directory)) { rmdir($directory); } }
echo "Music smoke test passed.\n";
