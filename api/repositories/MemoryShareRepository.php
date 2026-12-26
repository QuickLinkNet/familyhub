<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

final class MemoryShareRepository
{
    public function __construct(private PDO $database) {}

    /** @param array<string, mixed> $data */
    public function create(array $data): void
    {
        $statement = $this->database->prepare(
            'INSERT INTO memory_share_links
                (uuid, event_uuid, token_hash, token_ciphertext, pin_hash, expires_at, created_by_member_uuid, created_at)
             VALUES
                (:uuid, :event_uuid, :token_hash, :token_ciphertext, :pin_hash, :expires_at, :created_by_member_uuid, :created_at)'
        );
        $statement->execute($data);
    }

    /** @return array<string, mixed>|null */
    public function find(string $uuid): ?array
    {
        $statement = $this->database->prepare(
            'SELECT uuid, event_uuid, pin_hash, expires_at, revoked_at, created_at, last_accessed_at
             FROM memory_share_links WHERE uuid = :uuid LIMIT 1'
        );
        $statement->execute(['uuid' => $uuid]);
        $row = $statement->fetch();
        return $row === false ? null : $this->mapShare($row);
    }

    /** @return list<array<string, mixed>> */
    public function forEvent(string $eventUuid): array
    {
        $statement = $this->database->prepare(
            'SELECT uuid, event_uuid, pin_hash, expires_at, revoked_at, created_at, last_accessed_at
             FROM memory_share_links
             WHERE event_uuid = :event_uuid
             ORDER BY revoked_at IS NOT NULL, created_at DESC'
        );
        $statement->execute(['event_uuid' => $eventUuid]);
        return array_map([$this, 'mapShare'], $statement->fetchAll());
    }

    /** Links aller Alben, die es noch gibt. @return list<array<string, mixed>> */
    public function all(): array
    {
        $rows = $this->database->query(
            'SELECT share.uuid, share.event_uuid, share.pin_hash, share.expires_at, share.revoked_at, share.created_at, share.last_accessed_at
             FROM memory_share_links share
             INNER JOIN memory_events event ON event.uuid = share.event_uuid AND event.deleted_at IS NULL
             ORDER BY share.revoked_at IS NOT NULL, share.created_at DESC'
        )->fetchAll();
        return array_map([$this, 'mapShare'], $rows);
    }

    /** Bleibt im Server: verschlüsselte Adresse und PIN-Hash. @return array{token_ciphertext: string|null, pin_hash: string|null} */
    public function secrets(string $uuid): array
    {
        $statement = $this->database->prepare('SELECT token_ciphertext, pin_hash FROM memory_share_links WHERE uuid = :uuid LIMIT 1');
        $statement->execute(['uuid' => $uuid]);
        $row = $statement->fetch();
        return ['token_ciphertext' => $row['token_ciphertext'] ?? null, 'pin_hash' => $row['pin_hash'] ?? null];
    }

    /** @param array{pin_hash: string|null, expires_at: string|null} $data */
    public function update(string $uuid, array $data): void
    {
        $statement = $this->database->prepare(
            'UPDATE memory_share_links SET pin_hash = :pin_hash, expires_at = :expires_at WHERE uuid = :uuid AND revoked_at IS NULL'
        );
        $statement->execute($data + ['uuid' => $uuid]);
    }

    /** @return array<string, mixed>|null */
    public function activeByToken(string $tokenHash): ?array
    {
        $statement = $this->database->prepare(
            'SELECT share.uuid, share.event_uuid, share.pin_hash, share.expires_at,
                    share.revoked_at, share.created_at, share.failed_attempts, share.locked_until,
                    event.title, event.description, event.event_date
             FROM memory_share_links share
             INNER JOIN memory_events event ON event.uuid = share.event_uuid
             WHERE share.token_hash = :token_hash AND event.deleted_at IS NULL
             LIMIT 1'
        );
        $statement->execute(['token_hash' => $tokenHash]);
        $row = $statement->fetch();
        if ($row === false || $row['revoked_at'] !== null || ($row['expires_at'] !== null && strtotime((string) $row['expires_at']) <= time())) {
            return null;
        }
        return $row;
    }

    public function touch(string $uuid, string $accessedAt): void
    {
        $statement = $this->database->prepare(
            'UPDATE memory_share_links SET last_accessed_at = :accessed_at WHERE uuid = :uuid'
        );
        $statement->execute(['uuid' => $uuid, 'accessed_at' => $accessedAt]);
    }

    public function recordFailure(string $uuid, int $attempts, ?string $lockedUntil): void
    {
        $statement = $this->database->prepare(
            'UPDATE memory_share_links SET failed_attempts = :attempts, locked_until = :locked_until WHERE uuid = :uuid'
        );
        $statement->execute(['uuid' => $uuid, 'attempts' => $attempts, 'locked_until' => $lockedUntil]);
    }

    public function resetFailures(string $uuid): void
    {
        $statement = $this->database->prepare(
            'UPDATE memory_share_links SET failed_attempts = 0, locked_until = NULL WHERE uuid = :uuid'
        );
        $statement->execute(['uuid' => $uuid]);
    }

    public function revoke(string $eventUuid, string $uuid, string $revokedAt): bool
    {
        $statement = $this->database->prepare(
            'UPDATE memory_share_links SET revoked_at = :revoked_at
             WHERE uuid = :uuid AND event_uuid = :event_uuid AND revoked_at IS NULL'
        );
        $statement->execute(['uuid' => $uuid, 'event_uuid' => $eventUuid, 'revoked_at' => $revokedAt]);
        return $statement->rowCount() === 1;
    }

    /** @param array<string, mixed> $row @return array<string, mixed> */
    private function mapShare(array $row): array
    {
        return [
            'id' => (string) $row['uuid'],
            'eventId' => (string) $row['event_uuid'],
            'hasPin' => $row['pin_hash'] !== null,
            'expiresAt' => $row['expires_at'],
            'revokedAt' => $row['revoked_at'],
            'active' => $row['revoked_at'] === null && ($row['expires_at'] === null || strtotime((string) $row['expires_at']) > time()),
            'createdAt' => (string) $row['created_at'],
            'lastAccessedAt' => $row['last_accessed_at'],
        ];
    }
}
