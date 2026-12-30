<?php
declare(strict_types=1);

namespace FamilyHub\Config;

final class Config
{
    public const VERSION = '0.61.0';

    public function __construct(private string $rootPath) {}

    public function rootPath(): string { return $this->rootPath; }
    public function apiPath(): string { return $this->rootPath . DIRECTORY_SEPARATOR . 'api'; }
    public function storagePath(): string { return $this->rootPath . DIRECTORY_SEPARATOR . 'storage'; }
    public function databasePath(): string { return $this->storagePath() . DIRECTORY_SEPARATOR . 'database' . DIRECTORY_SEPARATOR . 'app.sqlite'; }
    public function backupsPath(): string { return $this->storagePath() . DIRECTORY_SEPARATOR . 'backups'; }
    public function logsPath(): string { return $this->storagePath() . DIRECTORY_SEPARATOR . 'logs'; }
    public function wallPhotosPath(): string { return $this->storagePath() . DIRECTORY_SEPARATOR . 'wall-photos'; }
    public function recipePhotosPath(): string { return $this->storagePath() . DIRECTORY_SEPARATOR . 'recipe-photos'; }
    public function productPhotosPath(): string { return $this->storagePath() . DIRECTORY_SEPARATOR . 'product-photos'; }
    /** Bilder der Personen für Anrufe. */
    public function personPhotosPath(): string { return $this->storagePath() . DIRECTORY_SEPARATOR . 'person-photos'; }
    /** Fotos gefangener Rezepte, die noch in der Vorschau liegen. Nach einem Tag werden sie aufgeräumt. */
    public function recipeCatchesPath(): string { return $this->storagePath() . DIRECTORY_SEPARATOR . 'recipe-catches'; }
    public function memoryMediaPath(): string { return $this->storagePath() . DIRECTORY_SEPARATOR . 'memories'; }
    public function memoryPreviewPath(): string { return $this->storagePath() . DIRECTORY_SEPARATOR . 'memory-previews'; }
    public function musicPath(): string { return $this->storagePath() . DIRECTORY_SEPARATOR . 'music'; }
    public function musicCoversPath(): string { return $this->storagePath() . DIRECTORY_SEPARATOR . 'music-covers'; }
    public function cinemaImagesPath(): string { return $this->storagePath() . DIRECTORY_SEPARATOR . 'cinema-images'; }
    public function archiveRestorePath(): string { return $this->storagePath() . DIRECTORY_SEPARATOR . 'archive-restore.pending'; }
    public function calendarSourceKeyPath(): string { return $this->storagePath() . DIRECTORY_SEPARATOR . 'calendar-source.key'; }
    public function secretKeyPath(): string { return $this->storagePath() . DIRECTORY_SEPARATOR . 'application-secrets.key'; }
    public function migrationsPath(): string { return $this->apiPath() . DIRECTORY_SEPARATOR . 'database' . DIRECTORY_SEPARATOR . 'migrations'; }
    public function version(): string { return self::VERSION; }
    public static function userAgent(): string { return 'FamilyHub/' . self::VERSION; }
    public function backupLimit(): int { return 14; }
}
