<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

final class DeviceTokenRepository
{
    public function __construct(private PDO $database) {}

    public function save(string $deviceUuid, string $tokenHash, string $createdAt, string $expiresAt): void
    {
        $this->database->prepare('DELETE FROM auth_device_tokens WHERE expires_at <= :now')->execute(['now' => $createdAt]);
        $statement = $this->database->prepare(
            'INSERT INTO auth_device_tokens (device_uuid, token_hash, created_at, expires_at)
             VALUES (:device_uuid, :token_hash, :created_at, :expires_at)
             ON CONFLICT(device_uuid) DO UPDATE SET token_hash = excluded.token_hash,
                 created_at = excluded.created_at, expires_at = excluded.expires_at, is_start_key = 0'
        );
        $statement->execute(['device_uuid' => $deviceUuid, 'token_hash' => $tokenHash, 'created_at' => $createdAt, 'expires_at' => $expiresAt]);
    }

    /** Nur Geräte, die niemand abgemeldet hat. Ein Startschlüssel gilt nur, solange die Person ein Kind ist. @return array{device_uuid: string, member_uuid: string, is_start_key: int}|null */
    public function find(string $tokenHash, string $now): ?array
    {
        $statement = $this->database->prepare(
            "SELECT device.uuid AS device_uuid, device.member_uuid, token.is_start_key
             FROM auth_device_tokens token
             INNER JOIN auth_devices device ON device.uuid = token.device_uuid
             INNER JOIN family_members member ON member.uuid = device.member_uuid
             WHERE token.token_hash = :token_hash AND token.expires_at > :now AND device.revoked_at IS NULL
             AND (token.is_start_key = 0 OR member.role = 'CHILD') LIMIT 1"
        );
        $statement->execute(['token_hash' => $tokenHash, 'now' => $now]);
        $row = $statement->fetch();
        return $row === false ? null : $row;
    }

    public function extend(string $tokenHash, string $expiresAt): void
    {
        $this->database->prepare('UPDATE auth_device_tokens SET expires_at = :expires_at WHERE token_hash = :token_hash')
            ->execute(['token_hash' => $tokenHash, 'expires_at' => $expiresAt]);
    }

    /** Dieser Schlüssel steckt in der eigenen Adresse eines Kindes. */
    public function markAsStartKey(string $tokenHash): void
    {
        $this->database->prepare('UPDATE auth_device_tokens SET is_start_key = 1 WHERE token_hash = :token_hash')->execute(['token_hash' => $tokenHash]);
    }

    public function hasStartKey(string $deviceUuid): bool
    {
        $statement = $this->database->prepare('SELECT 1 FROM auth_device_tokens WHERE device_uuid = :device_uuid AND is_start_key = 1 LIMIT 1');
        $statement->execute(['device_uuid' => $deviceUuid]);
        return $statement->fetchColumn() !== false;
    }

    /** Ein Startschlüssel bleibt, bis jemand das Gerät aus der Liste nimmt. */
    public function delete(string $deviceUuid): void
    {
        $this->database->prepare('DELETE FROM auth_device_tokens WHERE device_uuid = :device_uuid AND is_start_key = 0')->execute(['device_uuid' => $deviceUuid]);
    }
}
