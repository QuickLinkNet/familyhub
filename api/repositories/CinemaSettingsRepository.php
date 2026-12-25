<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

/** Zugang zur Filmdatenbank, die zwei Personen des Heimkinos und ihre Abos. */
final class CinemaSettingsRepository
{
    public function __construct(private PDO $database) {}

    /** @return array{token: string|null, members: list<string>, subscriptions: list<int>} */
    public function read(): array
    {
        $row = $this->database->query('SELECT * FROM cinema_settings WHERE id = 1')->fetch() ?: [];
        return [
            'token' => $row['source_token_encrypted'] ?? null,
            'members' => array_values(array_filter([$row['member_one_uuid'] ?? null, $row['member_two_uuid'] ?? null])),
            'subscriptions' => array_map('intval', json_decode((string) ($row['subscriptions_json'] ?? '[]'), true) ?: []),
        ];
    }

    public function saveToken(?string $encrypted): void { $this->write('source_token_encrypted = :value', ['value' => $encrypted]); }

    /** @param list<int> $providerIds */
    public function saveSubscriptions(array $providerIds): void { $this->write('subscriptions_json = :value', ['value' => json_encode($providerIds, JSON_THROW_ON_ERROR)]); }

    public function saveMembers(string $one, string $two): void { $this->write('member_one_uuid = :one, member_two_uuid = :two', ['one' => $one, 'two' => $two]); }

    /** @return list<array{id: string, name: string, color: string}> */
    public function adults(): array
    {
        return $this->database->query(
            "SELECT uuid AS id, name, color FROM family_members WHERE role IN ('ADMIN', 'PARENT') AND is_active = 1 AND deleted_at IS NULL ORDER BY id"
        )->fetchAll();
    }

    /** @param array<string, string|null> $values */
    private function write(string $assignment, array $values): void
    {
        $this->database->prepare('INSERT OR IGNORE INTO cinema_settings (id, updated_at) VALUES (1, ?)')->execute([gmdate('c')]);
        $this->database->prepare('UPDATE cinema_settings SET ' . $assignment . ', updated_at = :now WHERE id = 1')->execute($values + ['now' => gmdate('c')]);
    }
}
