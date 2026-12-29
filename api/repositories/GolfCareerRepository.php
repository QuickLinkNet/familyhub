<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

/** Golf-Karriere je Person: Münzen, Beutel, Kleidung, Zähler. */
final class GolfCareerRepository
{
    private const LISTS = ['items', 'owned', 'worn', 'stats', 'earned', 'today', 'today_done'];
    /** So lange erkennt der Server eine Meldung wieder, die ein Gerät noch einmal schickt. */
    private const KEEP = 7_776_000;

    public function __construct(private PDO $database) {}

    /** @return array{coins: int, items: array<string, int>, owned: list<string>, worn: array<string, string>, stats: array<string, int>, earned: list<string>, day: string, today: array<string, int>, today_done: list<string>}|null */
    public function find(string $memberId): ?array
    {
        $statement = $this->database->prepare('SELECT coins, items, owned, worn, stats, earned, day, today, today_done FROM golf_careers WHERE member_uuid = ?');
        $statement->execute([$memberId]);
        $row = $statement->fetch(PDO::FETCH_ASSOC);
        if ($row === false) { return null; }
        foreach (self::LISTS as $key) { $row[$key] = json_decode((string) $row[$key], true) ?: []; }
        return array_merge($row, ['coins' => (int) $row['coins'], 'day' => (string) $row['day']]);
    }

    /** @param array<string, mixed> $career */
    public function save(string $memberId, array $career): void
    {
        foreach (self::LISTS as $key) { $career[$key] = json_encode($career[$key], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR); }
        $this->database->prepare('INSERT OR REPLACE INTO golf_careers (member_uuid, coins, items, owned, worn, stats, earned, day, today, today_done) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
            ->execute([$memberId, $career['coins'], $career['items'], $career['owned'], $career['worn'], $career['stats'], $career['earned'], $career['day'], $career['today'], $career['today_done']]);
    }

    /** `false`, wenn diese Meldung schon gezählt ist. */
    public function note(string $memberId, string $key, int $now): bool
    {
        $statement = $this->database->prepare('INSERT OR IGNORE INTO golf_events (member_uuid, event_key, created_at) VALUES (?, ?, ?)');
        $statement->execute([$memberId, $key, $now]);
        return $statement->rowCount() === 1;
    }

    public function forget(int $now): void
    {
        $this->database->prepare('DELETE FROM golf_events WHERE created_at < ?')->execute([$now - self::KEEP]);
    }
}
