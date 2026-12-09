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
                (uuid, token_hash, pin_hash, expires_at, created_by_member_uuid, created_at)
             VALUES (:uuid, :token_hash, :pin_hash, :expires_at, :created_by_member_uuid, :created_at)'
        );
        $statement->execute($data);
    }

    /** @return array<string, mixed>|null */
    public function find(string $uuid): ?array
    {
        $statement = $this->database->prepare(
            'SELECT uuid, pin_hash, expires_at, revoked_at, created_at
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
            'SELECT uuid, pin_hash, expires_at, revoked_at, created_at
             FROM memory_album_share_links ORDER BY revoked_at IS NOT NULL, created_at DESC'
        )->fetchAll();
        return array_map([$this, 'mapShare'], $rows);
    }

    /** @return array<string, mixed>|null */
    public function activeByToken(string $tokenHash): ?array
    {
        $statement = $this->database->prepare(
            'SELECT uuid, pin_hash, expires_at, revoked_at, created_at,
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
        $statement = $this->database->prepare(
            'UPDATE memory_album_share_links SET failed_attempts = 0, locked_until = NULL WHERE uuid = :uuid'
        );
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
        return [
            'id' => (string) $row['uuid'],
            'hasPin' => $row['pin_hash'] !== null,
            'expiresAt' => $row['expires_at'],
            'revokedAt' => $row['revoked_at'],
            'active' => $row['revoked_at'] === null && ($row['expires_at'] === null || strtotime((string) $row['expires_at']) > time()),
            'createdAt' => (string) $row['created_at'],
        ];
    }
}
