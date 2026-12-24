<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use FamilyHub\Core\Transaction;
use FamilyHub\Core\Uuid;
use PDO;

/** Magnete auf der Tafel. Jeder Magnet gehört zu genau einer Sternbuchung, beide entstehen und verschwinden zusammen. */
final class BoardMarkRepository
{
    public const DONE = 'DONE';
    public const UNCHANGED = 'UNCHANGED';
    public const SPENT = 'SPENT';

    public function __construct(private PDO $database, private RewardRepository $rewards) {}

    /** @return list<array{cardId: string, memberId: string, date: string}> */
    public function between(string $from, string $to): array
    {
        $statement = $this->database->prepare('SELECT card_uuid, member_uuid, mark_date FROM board_marks WHERE mark_date BETWEEN ? AND ? ORDER BY mark_date, id');
        $statement->execute([$from, $to]);
        return array_map(static fn (array $row): array => ['cardId' => $row['card_uuid'], 'memberId' => $row['member_uuid'], 'date' => $row['mark_date']], $statement->fetchAll());
    }

    /** Ein zweiter Tipp auf dasselbe Feld ändert nichts und bringt keinen zweiten Stern. */
    public function set(string $cardUuid, string $memberUuid, string $date, int $stars, string $reason, string $actorUuid): string
    {
        return Transaction::immediate($this->database, function () use ($cardUuid, $memberUuid, $date, $stars, $reason, $actorUuid): string {
            if ($this->ledgerOf($cardUuid, $memberUuid, $date) !== null) { return self::UNCHANGED; }
            $ledger = Uuid::v4();
            $now = gmdate('c');
            $this->rewards->addEntry([
                'uuid' => $ledger, 'member_uuid' => $memberUuid, 'reward_uuid' => null, 'entry_type' => 'EARNED',
                'points_delta' => $stars, 'reason' => $reason, 'created_by_member_uuid' => $actorUuid, 'created_at' => $now,
            ]);
            $this->database->prepare('INSERT INTO board_marks (card_uuid, member_uuid, mark_date, ledger_uuid, created_by_member_uuid, created_at) VALUES (?, ?, ?, ?, ?, ?)')
                ->execute([$cardUuid, $memberUuid, $date, $ledger, $actorUuid, $now]);
            return self::DONE;
        });
    }

    /** Nimmt Magnet und Sterne zurück. Schon ausgegebene Sterne lassen sich nicht zurückholen. */
    public function remove(string $cardUuid, string $memberUuid, string $date): string
    {
        return Transaction::immediate($this->database, function () use ($cardUuid, $memberUuid, $date): string {
            $ledger = $this->ledgerOf($cardUuid, $memberUuid, $date);
            if ($ledger === null) { return self::UNCHANGED; }
            if ($this->rewards->balance($memberUuid) < $this->rewards->entryPoints($ledger)) { return self::SPENT; }
            $this->database->prepare('DELETE FROM board_marks WHERE ledger_uuid = ?')->execute([$ledger]);
            $this->rewards->removeEntry($ledger);
            return self::DONE;
        });
    }

    private function ledgerOf(string $cardUuid, string $memberUuid, string $date): ?string
    {
        $statement = $this->database->prepare('SELECT ledger_uuid FROM board_marks WHERE card_uuid = ? AND member_uuid = ? AND mark_date = ?');
        $statement->execute([$cardUuid, $memberUuid, $date]);
        $ledger = $statement->fetchColumn();
        return $ledger === false ? null : (string) $ledger;
    }
}
