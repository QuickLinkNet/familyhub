<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;

/** Plakate und Szenenbilder: Der Server holt sie einmal und behält sie höchstens 90 Tage. So ruft der Browser keine fremde Adresse auf. */
final class CinemaImageService
{
    private const SIZES = ['w92', 'w342', 'w1280'];
    private const MAX_AGE = 90 * 86_400;
    private const MIME_TYPES = ['image/jpeg', 'image/png'];

    public function __construct(private TmdbClient $client, private string $directory) {}

    /** @return array{path: string, mimeType: string} */
    public function find(string $size, string $file): array
    {
        if (!in_array($size, self::SIZES, true) || preg_match('/^[A-Za-z0-9_-]{4,80}\.(jpg|png)$/', $file) !== 1) {
            throw new AppException('NOT_FOUND', 'Dieses Bild gibt es nicht.', 404);
        }
        $path = $this->directory . DIRECTORY_SEPARATOR . $size . '-' . $file;
        $known = is_file($path);
        if (!$known || filemtime($path) < time() - self::MAX_AGE) {
            try { $this->load($size, $file, $path); }
            catch (AppException $error) { if (!$known) { throw $error; } }
        }
        return ['path' => $path, 'mimeType' => $this->mimeType((string) file_get_contents($path))];
    }

    private function load(string $size, string $file, string $path): void
    {
        $content = $this->client->image($size, $file);
        $this->mimeType($content);
        if (!is_dir($this->directory) && !mkdir($this->directory, 0770, true) && !is_dir($this->directory)) {
            throw new AppException('PHOTO_STORAGE_FAILED', 'Der Speicher für Plakate konnte nicht angelegt werden.', 500);
        }
        // Erst vollständig schreiben, dann umbenennen: Niemand bekommt ein halbes Plakat.
        $temporary = $path . '.' . bin2hex(random_bytes(4)) . '.part';
        if (file_put_contents($temporary, $content) === false || !rename($temporary, $path)) {
            @unlink($temporary);
            throw new AppException('PHOTO_STORAGE_FAILED', 'Das Plakat konnte nicht gespeichert werden.', 500);
        }
    }

    private function mimeType(string $content): string
    {
        $type = (new \finfo(FILEINFO_MIME_TYPE))->buffer($content);
        if (!in_array($type, self::MIME_TYPES, true)) { throw new AppException('NOT_FOUND', 'Dieses Bild gibt es nicht.', 404); }
        return $type;
    }
}
