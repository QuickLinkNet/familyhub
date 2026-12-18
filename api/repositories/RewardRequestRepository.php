<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

/** Wunschanfragen von Kindern: offen, genehmigt, abgelehnt oder zurückgezogen. */
final class RewardRequestRepository
{
    public const APPROVED = 'APPROVED';
    public const NOT_PENDING = 'NOT_PENDING';
    public const INSUFFICIENT = 'INSUFFICIENT';

    public function __construct(private PDO $database, private RewardRepository $rewards) {}

    /**
     * Offene Anfragen und Entscheidungen der letzten drei Tage, neueste zuerst.
     * @return list<array<string, mixed>>
     */
    public function visible(?string $memberUuid): array
    {
        $since = gmdate('c', time() - 3 * 86400);
        $sql = $this->select() . " WHERE (rq.status = 'PENDING' OR (rq.status IN ('APPROVED', 'DECLINED') AND rq.decided_at >= :since))"
            . ($memberUuid === null ? '' : ' AND rq.member_uuid = :member_uuid')
            . ' ORDER BY rq.created_at DESC, rq.id DESC LIMIT 50';
        $statement = $this->database->prepare($sql);
        $statement->execute($memberUuid === null ? ['since' => $since] : ['since' => $since, 'member_uuid' => $memberUuid]);
        return array_map([$this, 'map'], $statement->fetchAll());
    }

    /** @return list<array<string, mixed>> */
    public function pending(): array
    {
        $statement = $this->database->query($this->select() . " WHERE rq.status = 'PENDING' ORDER BY rq.created_at, rq.id");
        return array_map([$this, 'map'], $statement->fetchAll());
    }

    /** @return array<string, mixed>|null */
    public function find(string $uuid): ?array
    {
        $statement = $this->database->prepare($this->select() . ' WHERE rq.uuid = :uuid LIMIT 1');
        $statement->execute(['uuid' => $uuid]);
        $row = $statement->fetch();
        return $row === false ? null : $this->map($row);
    }

    public function hasPending(string $memberUuid, string $rewardUuid): bool
    {
        $statement = $this->database->prepare("SELECT 1 FROM reward_requests WHERE member_uuid = :member_uuid AND reward_uuid = :reward_uuid AND status = 'PENDING' LIMIT 1");
        $statement->execute(['member_uuid' => $memberUuid, 'reward_uuid' => $rewardUuid]);
        return $statement->fetchColumn() !== false;
    }

    /** Sterne, die offene Anfragen eines Kindes schon vormerken. */
    public function reservedPoints(string $memberUuid): int
    {
        $statement = $this->database->prepare("SELECT COALESCE(SUM(r.cost_points), 0) FROM reward_requests rq JOIN rewards r ON r.uuid = rq.reward_uuid WHERE rq.member_uuid = :member_uuid AND rq.status = 'PENDING'");
        $statement->execute(['member_uuid' => $memberUuid]);
        return (int) $statement->fetchColumn();
    }

    /** @param array<string, mixed> $data */
    public function create(array $data): void
    {
        $statement = $this->database->prepare(
            "INSERT INTO reward_requests (uuid, reward_uuid, member_uuid, status, created_at, updated_at)
             VALUES (:uuid, :reward_uuid, :member_uuid, 'PENDING', :created_at, :updated_at)"
        );
        $statement->execute($data);
    }

    /** Beendet eine offene Anfrage ohne Buchung (zurückgezogen oder abgelehnt). */
    public function close(string $uuid, string $status, string $actorUuid, ?string $reason): bool
    {
        $now = gmdate('c');
        $statement = $this->database->prepare(
            "UPDATE reward_requests SET status = :status, decline_reason = :reason, decided_by_member_uuid = :actor, decided_at = :now, updated_at = :now
             WHERE uuid = :uuid AND status = 'PENDING'"
        );
        $statement->execute(['status' => $status, 'reason' => $reason, 'actor' => $actorUuid, 'now' => $now, 'uuid' => $uuid]);
        return $statement->rowCount() === 1;
    }

    /**
     * Genehmigen bucht die Sterne wie ein direktes Einlösen – atomar mit dem Statuswechsel.
     * @param array<string, mixed> $entry
     */
    public function approve(string $uuid, array $entry, int $cost): string
    {
        $this->database->exec('BEGIN IMMEDIATE');
        try {
            $status = $this->database->prepare('SELECT status FROM reward_requests WHERE uuid = :uuid');
            $status->execute(['uuid' => $uuid]);
            if ($status->fetchColumn() !== 'PENDING') { $this->database->exec('ROLLBACK'); return self::NOT_PENDING; }
            if ($this->rewards->balance((string) $entry['member_uuid']) < $cost) { $this->database->exec('ROLLBACK'); return self::INSUFFICIENT; }
            $this->rewards->addEntry($entry);
            $update = $this->database->prepare(
                "UPDATE reward_requests SET status = 'APPROVED', ledger_uuid = :ledger, decided_by_member_uuid = :actor, decided_at = :now, updated_at = :now WHERE uuid = :uuid"
            );
            $update->execute(['ledger' => $entry['uuid'], 'actor' => $entry['created_by_member_uuid'], 'now' => $entry['created_at'], 'uuid' => $uuid]);
            $this->database->exec('COMMIT');
            return self::APPROVED;
        } catch (\Throwable $error) {
            try { $this->database->exec('ROLLBACK'); } catch (\Throwable) {}
            throw $error;
        }
    }

    private function select(): string
    {
        return 'SELECT rq.*, r.title AS reward_title, r.icon AS reward_icon, r.cost_points AS reward_cost,
                       fm.name AS member_name, fm.color AS member_color, dm.name AS decided_by_name
                FROM reward_requests rq
                JOIN rewards r ON r.uuid = rq.reward_uuid
                JOIN family_members fm ON fm.uuid = rq.member_uuid
                LEFT JOIN family_members dm ON dm.uuid = rq.decided_by_member_uuid';
    }

    /** @param array<string, mixed> $row @return array<string, mixed> */
    private function map(array $row): array
    {
        return [
            'id' => $row['uuid'],
            'reward' => ['id' => $row['reward_uuid'], 'title' => $row['reward_title'], 'icon' => $row['reward_icon'], 'costPoints' => (int) $row['reward_cost']],
            'member' => ['id' => $row['member_uuid'], 'name' => $row['member_name'], 'color' => $row['member_color']],
            'status' => $row['status'],
            'reason' => $row['decline_reason'],
            'decidedBy' => $row['decided_by_member_uuid'] === null ? null : ['id' => $row['decided_by_member_uuid'], 'name' => $row['decided_by_name']],
            'decidedAt' => $row['decided_at'],
            'createdAt' => $row['created_at'],
        ];
    }
}
