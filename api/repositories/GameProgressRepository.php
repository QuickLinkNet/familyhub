<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

/** Spielstände je Person. Jede Anweisung ist für sich vollständig, zwei Geräte können einander nichts wegnehmen. */
final class GameProgressRepository
{
    public function __construct(private PDO $database) {}

    /** @return list<int> Nummern ab 0 */
    public function levels(string $memberId, string $game): array
    {
        $statement = $this->database->prepare('SELECT level FROM game_levels WHERE member_uuid = ? AND game = ? ORDER BY level');
        $statement->execute([$memberId, $game]);
        return array_map('intval', $statement->fetchAll(PDO::FETCH_COLUMN));
    }

    /** @return array<string, int> */
    public function records(string $memberId, string $game): array
    {
        $statement = $this->database->prepare('SELECT name, points FROM game_records WHERE member_uuid = ? AND game = ? ORDER BY name');
        $statement->execute([$memberId, $game]);
        return array_map('intval', $statement->fetchAll(PDO::FETCH_KEY_PAIR));
    }

    /** @return array{state: string, savedAt: int}|null */
    public function state(string $memberId, string $game): ?array
    {
        $statement = $this->database->prepare('SELECT state, saved_at FROM game_states WHERE member_uuid = ? AND game = ?');
        $statement->execute([$memberId, $game]);
        $row = $statement->fetch(PDO::FETCH_ASSOC);
        return $row === false ? null : ['state' => (string) $row['state'], 'savedAt' => (int) $row['saved_at']];
    }

    /** @param list<int> $levels */
    public function addLevels(string $memberId, string $game, array $levels): void
    {
        $statement = $this->database->prepare('INSERT OR IGNORE INTO game_levels (member_uuid, game, level, solved_at) VALUES (?, ?, ?, ?)');
        $now = gmdate('c');
        foreach ($levels as $level) { $statement->execute([$memberId, $game, $level, $now]); }
    }

    /** @param array<string, int> $records */
    public function raiseRecords(string $memberId, string $game, array $records): void
    {
        $statement = $this->database->prepare(
            'INSERT INTO game_records (member_uuid, game, name, points) VALUES (?, ?, ?, ?)
             ON CONFLICT(member_uuid, game, name) DO UPDATE SET points = MAX(points, excluded.points)'
        );
        foreach ($records as $name => $points) { $statement->execute([$memberId, $game, $name, $points]); }
    }

    /** Ein älterer Stand von einem anderen Gerät überschreibt den neueren nicht. */
    public function saveState(string $memberId, string $game, string $state, int $savedAt): void
    {
        $this->database->prepare(
            'INSERT INTO game_states (member_uuid, game, state, saved_at) VALUES (?, ?, ?, ?)
             ON CONFLICT(member_uuid, game) DO UPDATE SET state = excluded.state, saved_at = excluded.saved_at WHERE excluded.saved_at >= saved_at'
        )->execute([$memberId, $game, $state, $savedAt]);
    }

    public function together(callable $work): void
    {
        $this->database->beginTransaction();
        try { $work(); $this->database->commit(); }
        catch (\Throwable $error) { $this->database->rollBack(); throw $error; }
    }
}
