<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

final class MemoryAlbumShareRepository
{
    public function __construct(private PDO $database) {}

    /** @param array<string, mixed> $data */
    public function create(array $data): void
    {
        $statement = $this->database->prepare(
            'INSERT INTO memory_album_share_links
                (uuid, token_hash, token_ciphertext, pin_hash, expires_at, scope, created_by_member_uuid, created_at)
             VALUES (:uuid, :token_hash, :token_ciphertext, :pin_hash, :expires_at, :scope, :created_by_member_uuid, :created_at)'
        );
        $statement->execute($data);
    }

    /** @return array<string, mixed>|null */
    public function find(string $uuid): ?array
    {
        $statement = $this->database->prepare(
            'SELECT uuid, pin_hash, expires_at, revoked_at, created_at, last_accessed_at, scope
             FROM memory_album_share_links WHERE uuid = :uuid LIMIT 1'
        );
        $statement->execute(['uuid' => $uuid]);
        $row = $statement->fetch();
        return $row === false ? null : $this->mapShare($row);
    }

    /** @return list<array<string, mixed>> */
    public function all(): array
    {
        $rows = $this->database->query(
            'SELECT uuid, pin_hash, expires_at, revoked_at, created_at, last_accessed_at, scope
             FROM memory_album_share_links ORDER BY revoked_at IS NOT NULL, created_at DESC'
        )->fetchAll();
        return array_map([$this, 'mapShare'], $rows);
    }

    /** Bleibt im Server: verschlüsselte Adresse und PIN-Hash. @return array{token_ciphertext: string|null, pin_hash: string|null} */
    public function secrets(string $uuid): array
    {
        $statement = $this->database->prepare('SELECT token_ciphertext, pin_hash FROM memory_album_share_links WHERE uuid = :uuid LIMIT 1');
        $statement->execute(['uuid' => $uuid]);
        $row = $statement->fetch();
        return ['token_ciphertext' => $row['token_ciphertext'] ?? null, 'pin_hash' => $row['pin_hash'] ?? null];
    }

    /** @return array<string, mixed>|null */
    public function activeByToken(string $tokenHash): ?array
    {
        $statement = $this->database->prepare(
            'SELECT uuid, pin_hash, expires_at, revoked_at, created_at, scope,
                    failed_attempts, locked_until
             FROM memory_album_share_links
             WHERE token_hash = :token_hash LIMIT 1'
        );
        $statement->execute(['token_hash' => $tokenHash]);
        $row = $statement->fetch();
        if ($row === false || $row['revoked_at'] !== null || ($row['expires_at'] !== null && strtotime((string) $row['expires_at']) <= time())) {
            return null;
        }
        return $row;
    }

    /** Gelöschte Alben zählen nicht mehr mit. @return list<string> */
    public function eventIds(string $shareUuid): array
    {
        $statement = $this->database->prepare(
            'SELECT choice.event_uuid FROM memory_album_share_events choice
             INNER JOIN memory_events event ON event.uuid = choice.event_uuid AND event.deleted_at IS NULL
             WHERE choice.share_uuid = :share_uuid ORDER BY choice.event_uuid'
        );
        $statement->execute(['share_uuid' => $shareUuid]);
        return array_map('strval', $statement->fetchAll(PDO::FETCH_COLUMN));
    }

    /** @param array<string, mixed> $data */
    public function update(string $uuid, array $data): void
    {
        $statement = $this->database->prepare(
            'UPDATE memory_album_share_links
             SET pin_hash = :pin_hash, expires_at = :expires_at, scope = :scope
             WHERE uuid = :uuid AND revoked_at IS NULL'
        );
        $statement->execute($data + ['uuid' => $uuid]);
    }

    /** @param list<string> $eventIds */
    public function replaceEvents(string $shareUuid, array $eventIds): void
    {
        $this->database->beginTransaction();
        try {
            $delete = $this->database->prepare('DELETE FROM memory_album_share_events WHERE share_uuid = :share_uuid');
            $delete->execute(['share_uuid' => $shareUuid]);
            if ($eventIds !== []) {
                $insert = $this->database->prepare('INSERT INTO memory_album_share_events (share_uuid, event_uuid) VALUES (:share_uuid, :event_uuid)');
                foreach ($eventIds as $eventId) {
                    $insert->execute(['share_uuid' => $shareUuid, 'event_uuid' => $eventId]);
                }
            }
            $this->database->commit();
        } catch (\Throwable $exception) {
            if ($this->database->inTransaction()) { $this->database->rollBack(); }
            throw $exception;
        }
    }

    public function touch(string $uuid, string $accessedAt): void
    {
        $statement = $this->database->prepare('UPDATE memory_album_share_links SET last_accessed_at = :accessed_at WHERE uuid = :uuid');
        $statement->execute(['uuid' => $uuid, 'accessed_at' => $accessedAt]);
    }

    public function recordFailure(string $uuid, int $attempts, ?string $lockedUntil): void
    {
        $statement = $this->database->prepare(
            'UPDATE memory_album_share_links SET failed_attempts = :attempts, locked_until = :locked_until WHERE uuid = :uuid'
        );
        $statement->execute(['uuid' => $uuid, 'attempts' => $attempts, 'locked_until' => $lockedUntil]);
    }

    public function resetFailures(string $uuid): void
    {
        $statement = $this->database->prepare('UPDATE memory_album_share_links SET failed_attempts = 0, locked_until = NULL WHERE uuid = :uuid');
        $statement->execute(['uuid' => $uuid]);
    }

    public function revoke(string $uuid, string $revokedAt): bool
    {
        $statement = $this->database->prepare(
            'UPDATE memory_album_share_links SET revoked_at = :revoked_at
             WHERE uuid = :uuid AND revoked_at IS NULL'
        );
        $statement->execute(['uuid' => $uuid, 'revoked_at' => $revokedAt]);
        return $statement->rowCount() === 1;
    }

    /** @param array<string, mixed> $row @return array<string, mixed> */
    private function mapShare(array $row): array
    {
        $uuid = (string) $row['uuid'];
        return [
            'id' => $uuid,
            'scope' => (string) ($row['scope'] ?? 'ALL'),
            'eventIds' => $this->eventIds($uuid),
            'hasPin' => $row['pin_hash'] !== null,
            'expiresAt' => $row['expires_at'],
            'revokedAt' => $row['revoked_at'],
            'active' => $row['revoked_at'] === null && ($row['expires_at'] === null || strtotime((string) $row['expires_at']) > time()),
            'createdAt' => (string) $row['created_at'],
            'lastAccessedAt' => $row['last_accessed_at'],
        ];
    }
}
