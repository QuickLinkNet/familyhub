<?php
declare(strict_types=1);

namespace FamilyHub\Core;

/**
 * Kleine WebP-Vorschaubilder für Albumfotos. Entstehen beim ersten Abruf und liegen getrennt von den Originalen,
 * damit Sicherung und Archiv unverändert bleiben. Bei jedem Problem gibt es null, dann kommt das Original.
 */
final class MemoryPreviewStore
{
    public const SIZES = [480, 1600];
    private const QUALITY = 80;
    private const BYTES_PER_PIXEL = 10; // Original, gedrehte Kopie und Ziel, großzügig gerechnet
    private const MEMORY_RESERVE = 16 * 1024 * 1024;
    private const LOADERS = ['image/jpeg' => 'imagecreatefromjpeg', 'image/png' => 'imagecreatefrompng', 'image/webp' => 'imagecreatefromwebp'];

    public function __construct(private string $root) {}

    /** @return array{path: string, mimeType: string, size: int}|null */
    public function preview(string $originalPath, string $mimeType, int $size): ?array
    {
        $loader = self::LOADERS[$mimeType] ?? null;
        if (!in_array($size, self::SIZES, true) || $loader === null || !function_exists($loader) || !function_exists('imagewebp')) { return null; }
        [$eventId, $storedName] = $this->names($originalPath);
        if ($eventId === null) { return null; }
        $target = $this->root . DIRECTORY_SEPARATOR . $eventId . DIRECTORY_SEPARATOR . pathinfo($storedName, PATHINFO_FILENAME) . '-' . $size . '.webp';
        clearstatcache(true, $target);
        if (is_file($target) && filemtime($target) >= filemtime($originalPath)) { return $this->file($target); }
        return $this->create($originalPath, $mimeType, $loader, $size, $target) ? $this->file($target) : null;
    }

    /** Beide Größen eines Fotos entfernen. */
    public function remove(string $eventId, string $storedName): void
    {
        if (!$this->safe($eventId, $storedName)) { return; }
        foreach (self::SIZES as $size) {
            $path = $this->root . DIRECTORY_SEPARATOR . $eventId . DIRECTORY_SEPARATOR . pathinfo($storedName, PATHINFO_FILENAME) . '-' . $size . '.webp';
            if (is_file($path)) { @unlink($path); }
        }
        @rmdir($this->root . DIRECTORY_SEPARATOR . $eventId); // nur wenn leer
    }

    private function create(string $source, string $mimeType, string $loader, int $size, string $target): bool
    {
        $info = @getimagesize($source);
        if ($info === false || $info[0] < 1 || $info[1] < 1 || max($info[0], $info[1]) <= $size) { return false; }
        if (!$this->fitsMemory($info[0] * $info[1])) { return false; }
        $temporary = $target . '.tmp-' . bin2hex(random_bytes(4));
        $image = null;
        $scaled = null;
        try {
            $image = $loader($source);
            if (!$image instanceof \GdImage) { return false; }
            $image = $this->orient($image, $source, $mimeType);
            [$width, $height] = [imagesx($image), imagesy($image)];
            $ratio = $size / max($width, $height);
            $scaled = imagecreatetruecolor(max(1, (int) round($width * $ratio)), max(1, (int) round($height * $ratio)));
            imagealphablending($scaled, false);
            imagesavealpha($scaled, true);
            imagecopyresampled($scaled, $image, 0, 0, 0, 0, imagesx($scaled), imagesy($scaled), $width, $height);
            $directory = dirname($target);
            if (!is_dir($directory) && !mkdir($directory, 0775, true) && !is_dir($directory)) { return false; }
            // WebP aus GD enthält keine EXIF-Daten: Standort und Kameradaten bleiben draußen.
            if (!imagewebp($scaled, $temporary, self::QUALITY) || !rename($temporary, $target)) { return false; }
            return true;
        } catch (\Throwable $error) {
            return false;
        } finally {
            if ($image instanceof \GdImage) { imagedestroy($image); }
            if ($scaled instanceof \GdImage) { imagedestroy($scaled); }
            if (is_file($temporary)) { @unlink($temporary); }
        }
    }

    /** Drehung aus der Kamera (EXIF Orientation) anwenden, damit Hochkant-Fotos richtig stehen. */
    private function orient(\GdImage $image, string $source, string $mimeType): \GdImage
    {
        if ($mimeType !== 'image/jpeg' || !function_exists('exif_read_data')) { return $image; }
        $exif = @exif_read_data($source);
        $orientation = is_array($exif) ? (int) ($exif['Orientation'] ?? 1) : 1;
        $rotation = [3 => 180, 4 => 180, 5 => -90, 6 => -90, 7 => 90, 8 => 90][$orientation] ?? 0;
        if ($rotation !== 0) {
            $rotated = imagerotate($image, $rotation, 0);
            if ($rotated instanceof \GdImage) { imagedestroy($image); $image = $rotated; }
        }
        if (in_array($orientation, [2, 4, 5, 7], true)) { imageflip($image, IMG_FLIP_HORIZONTAL); }
        return $image;
    }

    private function fitsMemory(int $pixels): bool
    {
        $limit = $this->bytes((string) ini_get('memory_limit'));
        return $limit < 0 || $pixels * self::BYTES_PER_PIXEL + self::MEMORY_RESERVE <= $limit - memory_get_usage();
    }

    private function bytes(string $value): int
    {
        if (trim($value) === '-1') { return -1; }
        if (preg_match('/^\s*(\d+)\s*([kmg]?)\s*$/i', $value, $match) !== 1) { return -1; }
        return (int) $match[1] * 1024 ** ['' => 0, 'k' => 1, 'm' => 2, 'g' => 3][strtolower($match[2])];
    }

    /** @return array{0: string|null, 1: string} */
    private function names(string $originalPath): array
    {
        $eventId = basename(dirname($originalPath));
        $storedName = basename($originalPath);
        return $this->safe($eventId, $storedName) && is_file($originalPath) ? [$eventId, $storedName] : [null, ''];
    }

    private function safe(string $eventId, string $storedName): bool
    {
        return preg_match('/^[a-f0-9-]{36}$/i', $eventId) === 1 && preg_match('/^[a-f0-9-]{36}\.[a-z0-9]{2,5}$/i', $storedName) === 1;
    }

    /** @return array{path: string, mimeType: string, size: int} */
    private function file(string $path): array
    {
        return ['path' => $path, 'mimeType' => 'image/webp', 'size' => (int) filesize($path)];
    }
}
