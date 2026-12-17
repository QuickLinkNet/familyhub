<?php
declare(strict_types=1);

namespace FamilyHub\Core;

/** Ablage der Albumdateien: ein Ordner je Erinnerung, ein fester Name je Datei. */
final class MemoryMediaStore
{
    public const ARCHIVE_FOLDER = 'memories';

    public function __construct(private string $root) {}

    /** @param array{eventId: string, storedName: string} $media */
    public function path(array $media): string
    {
        $this->assertSafe($media);
        return $this->root . DIRECTORY_SEPARATOR . $media['eventId'] . DIRECTORY_SEPARATOR . $media['storedName'];
    }

    /** @param array{eventId: string, storedName: string} $media */
    public function entry(array $media): string
    {
        $this->assertSafe($media);
        return self::ARCHIVE_FOLDER . '/' . $media['eventId'] . '/' . $media['storedName'];
    }

    /** Vorhanden und vollständig, gemessen an der Größe aus der Datenbank.
     * @param array{eventId: string, storedName: string, size: int} $media */
    public function isIntact(array $media): bool
    {
        $path = $this->path($media);
        clearstatcache(true, $path);
        return is_file($path) && filesize($path) === $media['size'];
    }

    /** @param array{eventId: string, storedName: string} $media */
    private function assertSafe(array $media): void
    {
        if (preg_match('/^[a-f0-9-]{36}$/i', $media['eventId']) !== 1 || preg_match('/^[a-f0-9-]{36}\.[a-z0-9]{2,5}$/i', $media['storedName']) !== 1) {
            throw new AppException('MEDIA_STORAGE_FAILED', 'Ein gespeicherter Dateiname im Familienalbum ist ungültig.');
        }
    }
}
