<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

/** Wo ihr in einer Serie seid, und die Folgen der Staffeln dazu. */
final class CinemaSeriesRepository
{
    public function __construct(private PDO $database) {}

    /** @return array<string, array{season: int, episode: int|null, together: bool, updatedAt: string}> je Titel */
    public function progress(): array
    {
        $byTitle = [];
        foreach ($this->database->query('SELECT * FROM cinema_progress')->fetchAll() as $row) {
            $byTitle[$row['title_uuid']] = [
                'season' => (int) $row['season'], 'episode' => $row['episode'] === null ? null : (int) $row['episode'],
                'together' => (bool) $row['together'], 'updatedAt' => $row['updated_at'],
            ];
        }
        return $byTitle;
    }

    public function saveProgress(string $titleUuid, int $season, ?int $episode, bool $together): void
    {
        $this->database->prepare('INSERT OR REPLACE INTO cinema_progress (title_uuid, season, episode, together, updated_at) VALUES (?, ?, ?, ?, ?)')
            ->execute([$titleUuid, $season, $episode, $together ? 1 : 0, gmdate('c')]);
    }

    /** @return array{episodes: list<array<string, mixed>>, syncedAt: string}|null */
    public function season(string $titleUuid, int $season): ?array
    {
        $statement = $this->database->prepare('SELECT episodes_json, synced_at FROM cinema_seasons WHERE title_uuid = ? AND season = ?');
        $statement->execute([$titleUuid, $season]);
        $row = $statement->fetch();
        return $row === false ? null : ['episodes' => json_decode($row['episodes_json'], true) ?: [], 'syncedAt' => $row['synced_at']];
    }

    /** @param list<array<string, mixed>> $episodes */
    public function saveSeason(string $titleUuid, int $season, array $episodes): void
    {
        $this->database->prepare('INSERT OR REPLACE INTO cinema_seasons (title_uuid, season, episodes_json, synced_at) VALUES (?, ?, ?, ?)')
            ->execute([$titleUuid, $season, json_encode($episodes, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE), gmdate('c')]);
    }
}
