<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Config\Config;
use FamilyHub\Core\AppException;
use FamilyHub\Core\Logger;
use FamilyHub\Core\MemoryMediaStore;
use FamilyHub\Repositories\MediaBackupRepository;
use Throwable;
use ZipArchive;

/** Albumfotos und Videos als ZIP-Teile sichern, getrennt vom Familienarchiv. */
final class MediaBackupService
{
    public const FORMAT = 'familyhub-media-part';
    public const FORMAT_VERSION = 1;
    /** Ein Teil endet vor dieser Größe. Eine größere Einzeldatei bekommt einen eigenen Teil. */
    private const PART_SIZE = 128 * 1024 * 1024;
    private const PART_FILES = 1000;
    private const LISTED_PROBLEMS = 20;

    public function __construct(
        private MediaBackupRepository $repository,
        private MemoryMediaStore $store,
        private Config $config,
        private Logger $logger
    ) {}

    /** @return array<string, mixed> */
    public function overview(): array
    {
        $intact = [];
        $missing = [];
        foreach ($this->repository->activeMedia() as $media) {
            if ($this->store->isIntact($media)) { $intact[] = $media; } else { $missing[] = $media; }
        }
        $videos = count(array_filter($intact, static fn (array $media): bool => $media['kind'] === 'VIDEO'));
        return [
            'photoCount' => count($intact) - $videos,
            'videoCount' => $videos,
            'size' => array_sum(array_column($intact, 'size')),
            'parts' => $this->parts($intact),
            'missingCount' => count($missing),
            'missing' => array_map(
                static fn (array $media): array => ['name' => $media['name'], 'album' => $media['eventTitle']],
                array_slice($missing, 0, self::LISTED_PROBLEMS)
            ),
        ];
    }

    /**
     * Der Teil ist über die Nummern der Dateien festgelegt. Neue oder gelöschte Bilder
     * verschieben deshalb nichts zwischen den Teilen.
     * @return array{path: string, name: string, size: int, fileCount: int}
     */
    public function createPart(int $from, int $to): array
    {
        if (!class_exists(ZipArchive::class)) { throw new AppException('ZIP_UNAVAILABLE', 'Die PHP-Erweiterung zip ist für Sicherungen der Alben erforderlich.', 503); }
        $files = $from < 1 || $to < $from ? [] : array_values(array_filter($this->repository->activeMedia($from, $to), fn (array $media): bool => $this->store->isIntact($media)));
        if ($files === []) { throw new AppException('NOT_FOUND', 'Dieser Teil enthält keine Dateien mehr. Bitte die Seite neu laden.', 404); }
        if (count($this->parts($files)) > 1) { throw new AppException('VALIDATION_ERROR', 'Dieser Teil wäre zu groß. Bitte die Seite neu laden.', 422); }

        $this->removeStale();
        $path = $this->config->backupsPath() . DIRECTORY_SEPARATOR . '.media-part-' . bin2hex(random_bytes(6)) . '.tmp';
        try {
            $zip = new ZipArchive();
            if ($zip->open($path, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) { throw $this->failed(); }
            $declared = [];
            foreach ($files as $media) {
                $source = $this->store->path($media);
                $entry = $this->store->entry($media);
                $hash = hash_file('sha256', $source);
                // Fotos und Videos sind schon verdichtet, erneutes Packen kostet nur Laufzeit.
                if ($hash === false || !$zip->addFile($source, $entry) || !$zip->setCompressionName($entry, ZipArchive::CM_STORE)) { throw $this->failed(); }
                $declared[$entry] = ['size' => $media['size'], 'sha256' => $hash];
            }
            $manifest = ['format' => self::FORMAT, 'formatVersion' => self::FORMAT_VERSION, 'appVersion' => $this->config->version(), 'exportedAt' => gmdate('c'), 'files' => $declared];
            if (!$zip->addFromString('manifest.json', json_encode($manifest, JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR)) || !$zip->close()) { throw $this->failed(); }
            clearstatcache(true, $path);
            $size = filesize($path);
            if ($size === false || $size < 1) { throw $this->failed(); }
            $this->logger->info('Album media part created', ['files' => count($files), 'size' => $size]);
            return ['path' => $path, 'name' => sprintf('familyhub-medien-%s-%d-%d.zip', gmdate('Ymd'), $from, $to), 'size' => $size, 'fileCount' => count($files)];
        } catch (Throwable $exception) {
            @unlink($path);
            throw $exception instanceof AppException ? $exception : $this->failed();
        }
    }

    /** Reste abgebrochener Vorgänge, die älter als ein Tag sind. */
    public function removeStale(): void
    {
        foreach (glob($this->config->backupsPath() . DIRECTORY_SEPARATOR . '.media-*') ?: [] as $path) {
            if (is_file($path) && (filemtime($path) ?: time()) < time() - 86_400) { @unlink($path); }
        }
    }

    /** @param list<array<string, mixed>> $files @return list<array{from: int, to: int, fileCount: int, size: int}> */
    private function parts(array $files): array
    {
        $parts = [];
        foreach ($files as $media) {
            $last = array_key_last($parts);
            if ($last === null || $parts[$last]['size'] + $media['size'] > self::PART_SIZE || $parts[$last]['fileCount'] >= self::PART_FILES) {
                $parts[] = ['from' => $media['number'], 'to' => $media['number'], 'fileCount' => 1, 'size' => $media['size']];
                continue;
            }
            $parts[$last]['to'] = $media['number'];
            $parts[$last]['fileCount']++;
            $parts[$last]['size'] += $media['size'];
        }
        return $parts;
    }

    private function failed(): AppException
    {
        return new AppException('MEDIA_BACKUP_FAILED', 'Die Sicherung der Alben konnte nicht erstellt werden.');
    }
}
