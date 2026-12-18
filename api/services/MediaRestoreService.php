<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Config\Config;
use FamilyHub\Core\AppException;
use FamilyHub\Core\Logger;
use FamilyHub\Core\MemoryMediaStore;
use FamilyHub\Repositories\MediaBackupRepository;
use ZipArchive;

/** Medienteile stückweise annehmen, prüfen und fehlende Albumdateien ergänzen. */
final class MediaRestoreService
{
    private const CHUNK_SIZE = 8 * 1024 * 1024;
    private const MAX_PART_SIZE = 512 * 1024 * 1024;
    private const MAX_MANIFEST_SIZE = 1_048_576;

    public function __construct(
        private MediaBackupRepository $repository,
        private MemoryMediaStore $store,
        private MediaBackupService $backups,
        private Config $config,
        private Logger $logger
    ) {}

    /** @return array{id: string, chunkSize: int} */
    public function begin(): array
    {
        $this->backups->removeStale();
        $id = bin2hex(random_bytes(16));
        if (@file_put_contents($this->uploadPath($id), '') === false) { throw new AppException('STORAGE_UNAVAILABLE', 'Der Speicher für die Sicherung ist nicht beschreibbar.'); }
        return ['id' => $id, 'chunkSize' => $this->chunkSize()];
    }

    /** @param array<string, mixed> $file @return array{received: int} */
    public function appendUpload(string $id, int $offset, array $file): array
    {
        $temporary = (string) ($file['tmp_name'] ?? '');
        if ((int) ($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK || !is_uploaded_file($temporary)) {
            throw new AppException('VALIDATION_ERROR', 'Ein Stück der Sicherung ist nicht angekommen.', 422);
        }
        return $this->append($id, $offset, $temporary);
    }

    /** Ein schon empfangenes Stück darf nach einem Abbruch erneut kommen. @return array{received: int} */
    public function append(string $id, int $offset, string $chunkPath): array
    {
        $path = $this->existingUpload($id);
        $size = filesize($chunkPath);
        if ($size === false || $size < 1 || $offset < 0 || $offset + $size > self::MAX_PART_SIZE) { throw new AppException('VALIDATION_ERROR', 'Die Sicherung ist leer oder zu groß.', 422); }
        $target = fopen($path, 'r+b');
        $source = fopen($chunkPath, 'rb');
        if ($target === false || $source === false || !flock($target, LOCK_EX)) { throw new AppException('STORAGE_UNAVAILABLE', 'Die Sicherung konnte nicht zwischengespeichert werden.'); }
        try {
            $received = (int) (fstat($target)['size'] ?? 0);
            if ($offset > $received) { throw new AppException('UPLOAD_OUT_OF_ORDER', 'Ein Stück der Sicherung fehlt. Bitte erneut einspielen.', 409); }
            fseek($target, $offset);
            if (stream_copy_to_stream($source, $target) !== $size || !fflush($target)) {
                ftruncate($target, $received);
                throw new AppException('STORAGE_FULL', 'Der Speicherplatz auf dem Server reicht nicht.', 507);
            }
            return ['received' => max($received, $offset + $size)];
        } finally {
            fclose($source);
            fclose($target);
        }
    }

    /** @return array<string, mixed> */
    public function finish(string $id): array
    {
        $path = $this->existingUpload($id);
        try { return $this->install($path); } finally { @unlink($path); }
    }

    /**
     * Ergänzt nur Dateien, die zum heutigen Stand der Alben gehören. Vorhandenes bleibt unangetastet.
     * @return array{installed: int, present: int, different: int, unknown: int, damaged: list<string>, missingCount: int}
     */
    private function install(string $path): array
    {
        if (!class_exists(ZipArchive::class)) { throw new AppException('ZIP_UNAVAILABLE', 'Die PHP-Erweiterung zip ist für Sicherungen der Alben erforderlich.', 503); }
        $zip = new ZipArchive();
        if ($zip->open($path) !== true) { throw new AppException('INVALID_MEDIA_PART', 'Die Datei ist unvollständig oder keine Sicherung der Alben.', 422); }
        $result = ['installed' => 0, 'present' => 0, 'different' => 0, 'unknown' => 0, 'damaged' => []];
        try {
            $declared = $this->manifest($zip);
            $known = [];
            foreach ($this->repository->activeMedia() as $media) { $known[$this->store->entry($media)] = $media; }
            foreach ($declared as $entry => $file) {
                $media = $known[$entry] ?? null;
                if ($media === null) { $result['unknown']++; continue; }
                $size = is_array($file) ? (int) ($file['size'] ?? 0) : 0;
                $hash = is_array($file) ? strtolower((string) ($file['sha256'] ?? '')) : '';
                if ($this->store->isIntact($media)) {
                    $same = hash_equals($hash, hash_file('sha256', $this->store->path($media)) ?: '');
                    $result[$same ? 'present' : 'different']++;
                    continue;
                }
                if ($size === $media['size'] && $this->extract($zip, $entry, $media, $hash)) { $result['installed']++; } else { $result['damaged'][] = $media['name']; }
            }
        } finally {
            $zip->close();
        }
        $this->logger->info('Album media part restored', ['installed' => $result['installed'], 'damaged' => count($result['damaged'])]);
        return $result + ['missingCount' => $this->backups->overview()['missingCount']];
    }

    /** @return array<string, mixed> */
    private function manifest(ZipArchive $zip): array
    {
        $stat = $zip->statName('manifest.json');
        $raw = $stat !== false && $stat['size'] <= self::MAX_MANIFEST_SIZE ? $zip->getFromName('manifest.json') : false;
        $manifest = is_string($raw) ? json_decode($raw, true, 8) : null;
        if (is_array($manifest) && ($manifest['format'] ?? null) === 'familyhub-portable-archive') {
            throw new AppException('INVALID_MEDIA_PART', 'Das ist ein Komplettarchiv. Bitte über „Archiv einspielen“ zurückholen.', 422);
        }
        if (!is_array($manifest) || ($manifest['format'] ?? null) !== MediaBackupService::FORMAT || ($manifest['formatVersion'] ?? null) !== MediaBackupService::FORMAT_VERSION || !is_array($manifest['files'] ?? null)) {
            throw new AppException('INVALID_MEDIA_PART', 'Die Datei ist keine Sicherung der Alben.', 422);
        }
        return $manifest['files'];
    }

    /** Erst vollständig prüfen, dann in einem Schritt an den Platz legen. @param array<string, mixed> $media */
    private function extract(ZipArchive $zip, string $entry, array $media, string $expectedHash): bool
    {
        $source = $zip->getStream($entry);
        if ($source === false) { return false; }
        $target = $this->store->path($media);
        $directory = dirname($target);
        if (!is_dir($directory) && !mkdir($directory, 0770, true) && !is_dir($directory)) { fclose($source); throw new AppException('MEDIA_STORAGE_FAILED', 'Der Erinnerungs-Speicher konnte nicht angelegt werden.'); }
        $temporary = $target . '.' . bin2hex(random_bytes(4)) . '.tmp';
        $output = fopen($temporary, 'xb');
        if ($output === false) { fclose($source); throw new AppException('MEDIA_STORAGE_FAILED', 'Der Erinnerungs-Speicher ist nicht beschreibbar.'); }
        try {
            $context = hash_init('sha256');
            $written = 0;
            while (!feof($source)) {
                $data = fread($source, 1_048_576);
                if ($data === false) { return false; }
                if ($data === '') { continue; }
                $written += strlen($data);
                if ($written > $media['size']) { return false; }
                if (fwrite($output, $data) !== strlen($data)) { throw new AppException('STORAGE_FULL', 'Der Speicherplatz auf dem Server reicht nicht.', 507); }
                hash_update($context, $data);
            }
            fclose($output);
            if ($written !== $media['size'] || !hash_equals($expectedHash, hash_final($context))) { return false; }
            if (!rename($temporary, $target)) { throw new AppException('MEDIA_STORAGE_FAILED', 'Eine Albumdatei konnte nicht gespeichert werden.'); }
            return true;
        } finally {
            if (is_resource($output)) { fclose($output); }
            fclose($source);
            if (is_file($temporary)) { @unlink($temporary); }
        }
    }

    private function chunkSize(): int
    {
        $limits = [self::CHUNK_SIZE];
        foreach (['upload_max_filesize' => 0, 'post_max_size' => 65_536] as $setting => $reserve) {
            $limit = self::iniBytes((string) ini_get($setting));
            if ($limit > 0) { $limits[] = max(262_144, $limit - $reserve); }
        }
        return min($limits);
    }

    /** Wie ini_parse_quantity(), das es erst ab PHP 8.2 gibt: „8M“ → 8388608. */
    private static function iniBytes(string $value): int
    {
        if (preg_match('/^\s*(\d+)\s*([kmg]?)\s*$/i', $value, $match) !== 1) { return 0; }
        $power = ['' => 0, 'k' => 1, 'm' => 2, 'g' => 3][strtolower($match[2])];
        return (int) $match[1] * 1024 ** $power;
    }

    private function existingUpload(string $id): string
    {
        $path = preg_match('/^[a-f0-9]{32}$/', $id) === 1 ? $this->uploadPath($id) : '';
        if ($path === '' || !is_file($path)) { throw new AppException('NOT_FOUND', 'Dieser Vorgang ist abgelaufen. Bitte erneut einspielen.', 404); }
        clearstatcache(true, $path);
        return $path;
    }

    private function uploadPath(string $id): string
    {
        return $this->config->backupsPath() . DIRECTORY_SEPARATOR . '.media-upload-' . $id . '.tmp';
    }
}
