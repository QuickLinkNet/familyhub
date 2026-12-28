<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

final class PasskeyRepository
{
    public function __construct(private PDO $database) {}

    /** @return list<array<string, mixed>> */
    public function forMember(string $memberUuid): array
    {
        $statement = $this->database->prepare('SELECT credential_id, created_at, last_used_at FROM auth_passkeys WHERE member_uuid = :member_uuid ORDER BY created_at');
        $statement->execute(['member_uuid' => $memberUuid]);
        return $statement->fetchAll();
    }

    /** Nur für Personen, die noch zur Familie gehören. @return array<string, mixed>|null */
    public function find(string $credentialId): ?array
    {
        $statement = $this->database->prepare(
            'SELECT passkey.uuid, passkey.member_uuid, passkey.public_key, passkey.sign_count
             FROM auth_passkeys passkey
             INNER JOIN family_members member ON member.uuid = passkey.member_uuid
             WHERE passkey.credential_id = :credential_id AND member.is_active = 1 AND member.deleted_at IS NULL LIMIT 1'
        );
        $statement->execute(['credential_id' => $credentialId]);
        $row = $statement->fetch();
        return $row === false ? null : $row;
    }

    /** @param array<string, mixed> $data @return bool false, wenn es den Schlüssel schon gibt */
    public function create(array $data): bool
    {
        $statement = $this->database->prepare(
            'INSERT INTO auth_passkeys (uuid, member_uuid, device_uuid, credential_id, public_key, sign_count, created_at)
             VALUES (:uuid, :member_uuid, :device_uuid, :credential_id, :public_key, :sign_count, :created_at)
             ON CONFLICT(credential_id) DO NOTHING'
        );
        $statement->execute($data);
        return $statement->rowCount() === 1;
    }

    public function used(string $uuid, int $signCount, string $usedAt): void
    {
        $this->database->prepare('UPDATE auth_passkeys SET sign_count = :sign_count, last_used_at = :used_at WHERE uuid = :uuid')
            ->execute(['uuid' => $uuid, 'sign_count' => $signCount, 'used_at' => $usedAt]);
    }

    public function delete(string $credentialId, string $memberUuid): void
    {
        $this->database->prepare('DELETE FROM auth_passkeys WHERE credential_id = :credential_id AND member_uuid = :member_uuid')
            ->execute(['credential_id' => $credentialId, 'member_uuid' => $memberUuid]);
    }
}
