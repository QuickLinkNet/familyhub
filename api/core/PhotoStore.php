<?php
declare(strict_types=1);

namespace FamilyHub\Core;

/** Ein Ordner mit hochgeladenen Fotos: prüft Größe und Dateityp, vergibt eigene Dateinamen. */
class PhotoStore
{
    public const MAX_FILE_SIZE = 8_388_608;
    public const MIME_EXTENSIONS = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];

    public function __construct(private string $directory) {}

    /** @param array<string, mixed> $file Eintrag aus $_FILES @return array{uuid: string, storedName: string, mimeType: string} */
    public function add(array $file): array
    {
        $error = (int) ($file['error'] ?? UPLOAD_ERR_NO_FILE);
        $size = (int) ($file['size'] ?? 0);
        $temporary = (string) ($file['tmp_name'] ?? '');
        if ($error !== UPLOAD_ERR_OK || $size < 1 || $size > self::MAX_FILE_SIZE || !$this->isUpload($temporary)) {
            throw new AppException('VALIDATION_ERROR', 'Bitte ein Foto mit höchstens 8 MB auswählen.', 422);
        }
        $mime = (new \finfo(FILEINFO_MIME_TYPE))->file($temporary);
        if (!is_string($mime) || !isset(self::MIME_EXTENSIONS[$mime])) {
            throw new AppException('VALIDATION_ERROR', 'Unterstützt werden JPG-, PNG- und WebP-Fotos.', 422);
        }
        if (!is_dir($this->directory) && !mkdir($this->directory, 0770, true) && !is_dir($this->directory)) {
            throw new AppException('PHOTO_STORAGE_FAILED', 'Der Fotospeicher konnte nicht angelegt werden.', 500);
        }
        $uuid = $this->uuid();
        $storedName = $uuid . '.' . self::MIME_EXTENSIONS[$mime];
        if (!$this->moveUpload($temporary, $this->path($storedName))) {
            throw new AppException('PHOTO_STORAGE_FAILED', 'Das Foto konnte nicht gespeichert werden.', 500);
        }
        return ['uuid' => $uuid, 'storedName' => $storedName, 'mimeType' => $mime];
    }

    /** Pfad einer vorhandenen Datei oder null. */
    public function find(string $storedName): ?string
    {
        $path = $this->path($storedName);
        return is_file($path) ? $path : null;
    }

    public function remove(?string $storedName): void
    {
        if ($storedName === null || $storedName === '') { return; }
        $path = $this->path($storedName);
        if (is_file($path)) { @unlink($path); }
    }

    protected function isUpload(string $temporary): bool { return is_uploaded_file($temporary); }
    protected function moveUpload(string $temporary, string $target): bool { return move_uploaded_file($temporary, $target); }

    private function path(string $storedName): string { return $this->directory . DIRECTORY_SEPARATOR . basename($storedName); }

    private function uuid(): string
    {
        $bytes = random_bytes(16); $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40); $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80); $hex = bin2hex($bytes);
        return sprintf('%s-%s-%s-%s-%s', substr($hex, 0, 8), substr($hex, 8, 4), substr($hex, 12, 4), substr($hex, 16, 4), substr($hex, 20));
    }
}
