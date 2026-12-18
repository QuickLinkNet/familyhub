<?php
declare(strict_types=1);

namespace FamilyHub\Core;

/**
 * Liefert eine Albumdatei aus, auf Wunsch (?size=480 oder ?size=1600) als Vorschaubild.
 * Die Zugriffsprüfung (Anmeldung, Freigabelink, PIN) passiert vorher im jeweiligen Service.
 */
final class MemoryMediaResponse
{
    public function __construct(private MemoryPreviewStore $previews) {}

    /** @param array{path: string, mimeType: string, size: int, name: string} $media */
    public function send(array $media, int $maxAge): void
    {
        $size = self::requestedSize();
        $file = $size === null ? null : $this->previews->preview($media['path'], $media['mimeType'], $size);
        $file ??= $media;
        header('Content-Type: ' . $file['mimeType']);
        header('Content-Length: ' . (string) $file['size']);
        header('Content-Disposition: inline; filename="' . addcslashes($media['name'], "\\\"") . '"');
        header('Cache-Control: private, max-age=' . (string) $maxAge);
        header('X-Content-Type-Options: nosniff');
        readfile($file['path']);
        exit;
    }

    /** Ohne Angabe das Original; andere Größen als 480 und 1600 sind ein Fehler. */
    public static function requestedSize(): ?int
    {
        $raw = $_GET['size'] ?? null;
        if ($raw === null || $raw === '') { return null; }
        $size = is_string($raw) && ctype_digit($raw) ? (int) $raw : 0;
        if (!in_array($size, MemoryPreviewStore::SIZES, true)) {
            throw new AppException('VALIDATION_ERROR', 'Die Bildgröße ist ungültig.', 422);
        }
        return $size;
    }
}
