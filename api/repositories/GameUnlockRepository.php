<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

/** Welche Spiele die Eltern einem Kind freigeschaltet haben. */
final class GameUnlockRepository
{
    public function __construct(private PDO $database) {}

    /** @return list<string> */
    public function of(string $memberId): array
    {
        $statement = $this->database->prepare('SELECT game FROM game_unlocks WHERE member_uuid = ? ORDER BY game');
        $statement->execute([$memberId]);
        return $statement->fetchAll(PDO::FETCH_COLUMN);
    }

    public function set(string $memberId, string $game, bool $unlocked): void
    {
        $this->database->prepare($unlocked
            ? 'INSERT OR IGNORE INTO game_unlocks (member_uuid, game) VALUES (?, ?)'
            : 'DELETE FROM game_unlocks WHERE member_uuid = ? AND game = ?')->execute([$memberId, $game]);
    }
}
