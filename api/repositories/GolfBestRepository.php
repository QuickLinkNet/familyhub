<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

/** Bestwerte beim Golf, je Person und Liste genau einer. */
final class GolfBestRepository
{
    public function __construct(private PDO $database) {}

    /**
     * Wer führt? Bei gleichem Wert zuerst, wer ohne Zielhilfe gespielt hat, dann, wer früher dran war.
     *
     * @return list<array{memberId: string, name: string, color: string, value: int, bare: bool}>
     */
    public function ranked(string $board, bool $fewest): array
    {
        $order = $fewest ? 'ASC' : 'DESC';
        $statement = $this->database->prepare("SELECT b.member_uuid, m.name, m.color, b.value, b.bare FROM golf_bests b JOIN family_members m ON m.uuid = b.member_uuid
            WHERE b.board = ? AND m.is_active = 1 ORDER BY b.value {$order}, b.bare DESC, b.reached_at ASC, m.name ASC");
        $statement->execute([$board]);
        return array_map(static fn (array $row): array => [
            'memberId' => (string) $row['member_uuid'], 'name' => (string) $row['name'], 'color' => (string) $row['color'], 'value' => (int) $row['value'], 'bare' => (bool) $row['bare'],
        ], $statement->fetchAll(PDO::FETCH_ASSOC));
    }

    public function save(string $memberId, string $board, int $value, bool $bare, int $now): void
    {
        $this->database->prepare('INSERT OR REPLACE INTO golf_bests (member_uuid, board, value, bare, reached_at) VALUES (?, ?, ?, ?, ?)')->execute([$memberId, $board, $value, (int) $bare, $now]);
    }
}
