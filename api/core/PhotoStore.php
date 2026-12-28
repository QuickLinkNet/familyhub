<?php
declare(strict_types=1);

namespace FamilyHub\Core;

/** Ein Ordner mit Fotos. */
class PhotoStore extends FileStore
{
    public const MAX_FILE_SIZE = 8_388_608;
    public const MIME_EXTENSIONS = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];

    /** Ein Foto, das der Server selbst geholt hat. @return array{uuid: string, storedName: string, mimeType: string} */
    public function addContent(string $content): array
    {
        if ($content === '' || strlen($content) > self::MAX_FILE_SIZE) { throw new AppException('VALIDATION_ERROR', 'Das Foto ist leer oder größer als 8 MB.', 422); }
        return $this->store((new \finfo(FILEINFO_MIME_TYPE))->buffer($content), static fn (string $target): bool => file_put_contents($target, $content, LOCK_EX) === strlen($content));
    }

    protected function types(): array { return self::MIME_EXTENSIONS; }
    protected function maxSize(): int { return self::MAX_FILE_SIZE; }
    protected function sizeProblem(): AppException { return new AppException('VALIDATION_ERROR', 'Bitte ein Foto mit höchstens 8 MB auswählen.', 422); }
    protected function typeProblem(): AppException { return new AppException('VALIDATION_ERROR', 'Unterstützt werden JPG-, PNG- und WebP-Fotos.', 422); }
    protected function storageProblem(): AppException { return new AppException('PHOTO_STORAGE_FAILED', 'Das Foto konnte nicht gespeichert werden.', 500); }
}
