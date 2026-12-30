<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

final class ChildAddressRepository
{
    public function __construct(private PDO $database) {}

    /** Nur eine Adresse, die noch öffnet. @return array{deviceId: string, key: string, createdAt: string, lastSeenAt: string}|null Der Schlüssel ist verschlüsselt. */
    public function find(string $memberUuid, string $now): ?array
    {
        $statement = $this->database->prepare(
            'SELECT device.uuid AS deviceId, address.key_encrypted AS key, device.created_at AS createdAt, device.last_seen_at AS lastSeenAt
             FROM child_addresses address
             INNER JOIN auth_devices device ON device.uuid = address.device_uuid AND device.revoked_at IS NULL
             INNER JOIN auth_device_tokens token ON token.device_uuid = device.uuid AND token.expires_at > :now
             WHERE address.member_uuid = :member_uuid'
        );
        $statement->execute(['member_uuid' => $memberUuid, 'now' => $now]);
        return $statement->fetch() ?: null;
    }

    public function save(string $memberUuid, string $deviceUuid, string $encryptedKey): void
    {
        $this->database->prepare('INSERT OR REPLACE INTO child_addresses (member_uuid, device_uuid, key_encrypted) VALUES (?, ?, ?)')
            ->execute([$memberUuid, $deviceUuid, $encryptedKey]);
    }

    public function delete(string $memberUuid): void
    {
        $this->database->prepare('DELETE FROM child_addresses WHERE member_uuid = ?')->execute([$memberUuid]);
    }
}
