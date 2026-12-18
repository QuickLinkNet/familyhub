<?php
declare(strict_types=1);

use FamilyHub\Core\AppException;
use FamilyHub\Core\MemoryMediaResponse;
use FamilyHub\Core\MemoryPreviewStore;

$apiPath = dirname(__DIR__);
spl_autoload_register(static function (string $class) use ($apiPath): void {
    $prefix = 'FamilyHub\\';
    if (!str_starts_with($class, $prefix)) { return; }
    $segments = explode('\\', substr($class, strlen($prefix))); $segments[0] = strtolower($segments[0]);
    $path = $apiPath . DIRECTORY_SEPARATOR . implode(DIRECTORY_SEPARATOR, $segments) . '.php';
    if (is_file($path)) { require $path; }
});

$check = static function (bool $condition, string $message): void { if (!$condition) { throw new RuntimeException($message); } };
if (!function_exists('imagewebp')) { throw new RuntimeException('Der Test braucht GD mit WebP.'); }

$root = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'familyhub-preview-' . bin2hex(random_bytes(4));
$mediaRoot = $root . DIRECTORY_SEPARATOR . 'memories';
$previewRoot = $root . DIRECTORY_SEPARATOR . 'memory-previews';
$eventId = '11111111-2222-4333-8444-555555555555';
mkdir($mediaRoot . DIRECTORY_SEPARATOR . $eventId, 0775, true);
$file = static fn (string $name): string => $mediaRoot . DIRECTORY_SEPARATOR . $eventId . DIRECTORY_SEPARATOR . $name;
$name = static fn (int $number, string $extension): string => sprintf('%08d-aaaa-4bbb-8ccc-dddddddddddd.%s', $number, $extension);

/** Querformat-JPEG mit EXIF-Drehung und GPS-Angabe, wie es ein Handy liefert. */
$jpegWithExif = static function (string $path, int $width, int $height, int $orientation): void {
    $image = imagecreatetruecolor($width, $height);
    imagefilledrectangle($image, 0, 0, (int) ($width / 2), $height, (int) imagecolorallocate($image, 200, 40, 40));
    ob_start(); imagejpeg($image, null, 85); $jpeg = (string) ob_get_clean(); imagedestroy($image);
    $tiff = 'II*' . "\0" . pack('V', 8) . pack('v', 2)
        . pack('vvVvv', 0x0112, 3, 1, $orientation, 0)
        . pack('vvVV', 0x8825, 4, 1, 0) // GPS-Verweis, damit sichtbar wäre, wenn Metadaten übernommen würden
        . pack('V', 0);
    $app1 = "\xFF\xE1" . pack('n', strlen($tiff) + 8) . "Exif\0\0" . $tiff;
    file_put_contents($path, substr($jpeg, 0, 2) . $app1 . substr($jpeg, 2));
};

$store = new MemoryPreviewStore($previewRoot);
try {
    // Hochkant-Foto vom Handy: 2000x1000 gespeichert, EXIF sagt „um 90° drehen“.
    $portrait = $file($name(1, 'jpg'));
    $jpegWithExif($portrait, 2000, 1000, 6);
    $small = $store->preview($portrait, 'image/jpeg', 480);
    $check($small !== null && $small['mimeType'] === 'image/webp', 'JPEG bekommt ein WebP-Vorschaubild.');
    [$w, $h] = getimagesize($small['path']);
    if (function_exists('exif_read_data')) {
        $check([$w, $h] === [240, 480], "Hochkant-Foto steht richtig (240x480), bekommen {$w}x{$h}.");
    } else {
        $check(max($w, $h) === 480, 'Lange Seite 480 px.');
    }
    $bytes = (string) file_get_contents($small['path']);
    $check(strpos($bytes, 'EXIF') === false && strpos($bytes, 'Exif') === false, 'Keine Kameradaten im Vorschaubild.');
    $check(strpos($small['path'], $previewRoot) === 0, 'Vorschaubilder liegen getrennt von den Originalen.');

    $large = $store->preview($portrait, 'image/jpeg', 1600);
    $check($large !== null && max(array_slice(getimagesize($large["path"]), 0, 2)) === 1600, 'Große Vorschau hat 1600 px lange Seite.');

    // Zwischenspeicher: zweiter Abruf erzeugt nichts neu.
    $before = filemtime($small['path']);
    clearstatcache();
    $again = $store->preview($portrait, 'image/jpeg', 480);
    $check($again !== null && $again['path'] === $small['path'] && filemtime($again['path']) === $before, 'Vorschaubild wird wiederverwendet.');

    // Ersetztes Original (neuer als die Vorschau) erzeugt eine neue Vorschau.
    touch($small['path'], time() - 60);
    touch($portrait, time());
    clearstatcache();
    $check(filemtime($store->preview($portrait, 'image/jpeg', 480)['path']) >= filemtime($portrait), 'Veraltete Vorschau wird erneuert.');

    // Rückfall auf das Original.
    $tiny = $file($name(2, 'png'));
    $image = imagecreatetruecolor(300, 200); imagepng($image, $tiny); imagedestroy($image);
    $check($store->preview($tiny, 'image/png', 480) === null, 'Kleines Bild bleibt Original.');
    $gif = $file($name(3, 'gif'));
    $image = imagecreatetruecolor(900, 900); imagegif($image, $gif); imagedestroy($image);
    $check($store->preview($gif, 'image/gif', 480) === null, 'GIF bleibt Original.');
    $video = $file($name(4, 'mp4'));
    file_put_contents($video, 'kein echtes Video');
    $check($store->preview($video, 'video/mp4', 480) === null, 'Video bleibt Original.');
    $broken = $file($name(5, 'jpg'));
    file_put_contents($broken, 'kaputt');
    $check($store->preview($broken, 'image/jpeg', 480) === null, 'Kaputtes Bild fällt auf das Original zurück.');
    $check($store->preview($portrait, 'image/jpeg', 999) === null, 'Unbekannte Größe gibt kein Vorschaubild.');
    $check($store->preview($mediaRoot . '/../../etc/passwd.jpg', 'image/jpeg', 480) === null, 'Fremde Pfade werden ignoriert.');

    // Zu groß für den Speicher: Original statt Absturz.
    $huge = $file($name(6, 'png'));
    $image = imagecreatetruecolor(3000, 3000); imagepng($image, $huge, 9); imagedestroy($image);
    $limit = ini_get('memory_limit');
    ini_set('memory_limit', (string) (memory_get_usage() + 48 * 1024 * 1024));
    $check($store->preview($huge, 'image/png', 480) === null, 'Zu großes Bild für den Speicher bleibt Original.');
    ini_set('memory_limit', (string) $limit);

    // Löschen entfernt beide Größen und den leeren Ordner.
    $store->remove($eventId, $name(1, 'jpg'));
    $check(!is_file($small['path']) && !is_file($large['path']), 'Vorschaubilder werden mit dem Foto gelöscht.');
    $check(!is_dir($previewRoot . DIRECTORY_SEPARATOR . $eventId), 'Kein leerer Ordner bleibt liegen.');
    $store->remove('../x', '../../y.jpg'); // darf nichts tun

    // Größenangabe in der Adresse.
    $size = static function (?string $value): ?int { $_GET = $value === null ? [] : ['size' => $value]; return MemoryMediaResponse::requestedSize(); };
    $check($size(null) === null && $size('') === null, 'Ohne Angabe kommt das Original.');
    $check($size('480') === 480 && $size('1600') === 1600, 'Erlaubte Größen werden erkannt.');
    foreach (['999', 'abc', '480.5', '-480'] as $bad) {
        try { $size($bad); throw new RuntimeException("Größe $bad hätte abgelehnt werden müssen."); }
        catch (AppException $error) { $check($error->errorCode() === 'VALIDATION_ERROR', 'Ungültige Größe ergibt VALIDATION_ERROR.'); }
    }
    $_GET = ['size' => ['480']];
    try { MemoryMediaResponse::requestedSize(); throw new RuntimeException('Array als Größe hätte abgelehnt werden müssen.'); }
    catch (AppException $error) { $check($error->errorCode() === 'VALIDATION_ERROR', 'Array als Größe wird abgelehnt.'); }

    echo "Memory preview smoke test passed.\n";
} finally {
    $items = is_dir($root) ? new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root, FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::CHILD_FIRST) : [];
    foreach ($items as $item) { $item->isDir() ? @rmdir($item->getPathname()) : @unlink($item->getPathname()); }
    @rmdir($root);
}
