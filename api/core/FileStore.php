<?php
declare(strict_types=1);

namespace FamilyHub\Core;

/** Ein Ordner mit hochgeladenen Dateien: prüft Größe und Dateityp, vergibt eigene Dateinamen. */
abstract class FileStore
{
    public function __construct(private string $directory) {}

    /** @return array<string, string> Dateityp => Endung */
    abstract protected function types(): array;
    abstract protected function maxSize(): int;
    abstract protected function sizeProblem(): AppException;
    abstract protected function typeProblem(): AppException;
    abstract protected function storageProblem(): AppException;

    /** @param array<string, mixed> $file Eintrag aus $_FILES @return array{uuid: string, storedName: string, mimeType: string} */
    public function add(array $file): array
    {
        $error = (int) ($file['error'] ?? UPLOAD_ERR_NO_FILE);
        $size = (int) ($file['size'] ?? 0);
        $temporary = (string) ($file['tmp_name'] ?? '');
        if ($error !== UPLOAD_ERR_OK || $size < 1 || $size > $this->maxSize() || !$this->isUpload($temporary)) { throw $this->sizeProblem(); }
        return $this->store($this->detect($temporary), fn (string $target): bool => $this->moveUpload($temporary, $target));
    }

    /** Räumt liegen gebliebene Dateien auf. */
    public function prune(int $olderThanSeconds): void
    {
        foreach (glob($this->directory . DIRECTORY_SEPARATOR . '*') ?: [] as $path) {
            if (is_file($path) && (filemtime($path) ?: 0) < time() - $olderThanSeconds) { @unlink($path); }
        }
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

    protected function detect(string $path): string|false { return (new \finfo(FILEINFO_MIME_TYPE))->file($path); }
    protected function isUpload(string $temporary): bool { return is_uploaded_file($temporary); }
    protected function moveUpload(string $temporary, string $target): bool { return move_uploaded_file($temporary, $target); }

    /** @param callable(string): bool $write @return array{uuid: string, storedName: string, mimeType: string} */
    protected function store(string|false $mime, callable $write): array
    {
        $extension = $this->types()[(string) $mime] ?? throw $this->typeProblem();
        if (!is_dir($this->directory) && !mkdir($this->directory, 0770, true) && !is_dir($this->directory)) { throw $this->storageProblem(); }
        $uuid = Uuid::v4();
        $storedName = $uuid . '.' . $extension;
        if (!$write($this->path($storedName))) { throw $this->storageProblem(); }
        return ['uuid' => $uuid, 'storedName' => $storedName, 'mimeType' => (string) $mime];
    }

    private function path(string $storedName): string { return $this->directory . DIRECTORY_SEPARATOR . basename($storedName); }
}
