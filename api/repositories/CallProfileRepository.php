<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

/** Bild und Rufname einer Person für Anrufe. */
final class CallProfileRepository
{
    public function __construct(private PDO $database) {}

    /** @return array<string, array{callName: string|null, photoId: string|null}> je Person */
    public function all(): array
    {
        $profiles = [];
        foreach ($this->database->query('SELECT member_uuid, call_name, photo_uuid FROM call_profiles')->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $profiles[(string) $row['member_uuid']] = ['callName' => $row['call_name'], 'photoId' => $row['photo_uuid']];
        }
        return $profiles;
    }

    public function rename(string $memberId, ?string $callName): void
    {
        $this->prepare($memberId);
        $this->database->prepare('UPDATE call_profiles SET call_name = ? WHERE member_uuid = ?')->execute([$callName, $memberId]);
    }

    /** @return array{storedName: string, mimeType: string}|null */
    public function photo(string $memberId): ?array
    {
        $statement = $this->database->prepare('SELECT photo_stored_name AS storedName, photo_mime_type AS mimeType FROM call_profiles WHERE member_uuid = ? AND photo_uuid IS NOT NULL');
        $statement->execute([$memberId]);
        $row = $statement->fetch(PDO::FETCH_ASSOC);
        return $row === false ? null : $row;
    }

    /** @param array{uuid: string, storedName: string, mimeType: string}|null $photo */
    public function setPhoto(string $memberId, ?array $photo): void
    {
        $this->prepare($memberId);
        $this->database->prepare('UPDATE call_profiles SET photo_uuid = ?, photo_stored_name = ?, photo_mime_type = ? WHERE member_uuid = ?')
            ->execute([$photo['uuid'] ?? null, $photo['storedName'] ?? null, $photo['mimeType'] ?? null, $memberId]);
    }

    private function prepare(string $memberId): void
    {
        $this->database->prepare('INSERT OR IGNORE INTO call_profiles (member_uuid) VALUES (?)')->execute([$memberId]);
    }
}
