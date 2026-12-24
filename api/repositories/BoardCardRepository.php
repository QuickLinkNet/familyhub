<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use FamilyHub\Core\Transaction;
use PDO;

/** Karten der Tafel samt „Wer ist an welchen Tagen dran?“. */
final class BoardCardRepository
{
    public function __construct(private PDO $database) {}

    /** Karten, die gerade an der Tafel hängen. @return list<array<string, mixed>> */
    public function onBoard(): array
    {
        return $this->list('archived_at IS NULL');
    }

    /** Eine vergangene Woche zeigt, was dort einen Magneten bekam, auch abgenommene Karten. @return list<array<string, mixed>> */
    public function markedBetween(string $from, string $to): array
    {
        return $this->list('uuid IN (SELECT card_uuid FROM board_marks WHERE mark_date BETWEEN ? AND ?)', [$from, $to]);
    }

    /** Selbst beschriftete Karten bleiben im Kasten, auch wenn sie nicht hängen. @return list<array<string, mixed>> */
    public function own(): array
    {
        return $this->list('card_key IS NULL');
    }

    /** @return array<string, mixed>|null */
    public function find(string $uuid): ?array { return $this->list('uuid = ?', [$uuid])[0] ?? null; }

    /** @return array<string, mixed>|null */
    public function findByKey(string $key): ?array { return $this->list('card_key = ?', [$key])[0] ?? null; }

    /** Mehrere Karten auf einmal: entweder hängen alle oder keine. */
    public function atomically(callable $work): void { Transaction::immediate($this->database, $work); }

    /**
     * Hängt eine neue Karte auf oder eine vorhandene (wieder) mit neuen Angaben. Alte Magnete bleiben dabei erhalten.
     * @param array<string, mixed> $card
     */
    public function save(array $card, string $actorUuid): void
    {
        $now = gmdate('c');
        $values = [
            'uuid' => $card['id'], 'group_key' => $card['group'], 'icon' => $card['icon'], 'title' => $card['title'], 'stars' => $card['stars'],
            'kind' => $card['kind'], 'is_private' => $card['isPrivate'] ? 1 : 0, 'updated_at' => $now,
        ];
        $update = $this->database->prepare(
            'UPDATE board_cards SET group_key = :group_key, icon = :icon, title = :title, stars = :stars, kind = :kind, is_private = :is_private, archived_at = NULL, updated_at = :updated_at WHERE uuid = :uuid'
        );
        $update->execute($values);
        if ($update->rowCount() === 0) {
            $insert = $this->database->prepare(
                'INSERT INTO board_cards (uuid, card_key, group_key, icon, title, stars, kind, is_private, sort, created_by_member_uuid, created_at, updated_at)
                 VALUES (:uuid, :card_key, :group_key, :icon, :title, :stars, :kind, :is_private, (SELECT COALESCE(MAX(sort), 0) + 1 FROM board_cards), :actor, :created_at, :updated_at)'
            );
            $insert->execute($values + ['card_key' => $card['key'], 'actor' => $actorUuid, 'created_at' => $now]);
        }
        $this->database->prepare('DELETE FROM board_card_members WHERE card_uuid = ?')->execute([$card['id']]);
        $member = $this->database->prepare('INSERT INTO board_card_members (card_uuid, member_uuid, weekdays) VALUES (?, ?, ?)');
        foreach ($card['members'] as $entry) { $member->execute([$card['id'], $entry['memberId'], implode(',', $entry['weekdays'])]); }
    }

    public function archive(string $uuid): bool
    {
        $statement = $this->database->prepare('UPDATE board_cards SET archived_at = :now, updated_at = :now WHERE uuid = :uuid AND archived_at IS NULL');
        $statement->execute(['now' => gmdate('c'), 'uuid' => $uuid]);
        return $statement->rowCount() === 1;
    }

    /** @param list<string> $values @return list<array<string, mixed>> */
    private function list(string $where, array $values = []): array
    {
        $statement = $this->database->prepare('SELECT * FROM board_cards WHERE ' . $where . ' ORDER BY sort, id');
        $statement->execute($values);
        $members = $this->members();
        return array_map(static fn (array $row): array => [
            'id' => $row['uuid'], 'key' => $row['card_key'], 'group' => $row['group_key'], 'icon' => $row['icon'], 'title' => $row['title'],
            'stars' => (int) $row['stars'], 'kind' => $row['kind'], 'isPrivate' => (bool) $row['is_private'],
            'onBoard' => $row['archived_at'] === null, 'members' => $members[$row['uuid']] ?? [],
        ], $statement->fetchAll());
    }

    /** @return array<string, list<array{memberId: string, weekdays: list<int>}>> */
    private function members(): array
    {
        $rows = $this->database->query(
            "SELECT bcm.* FROM board_card_members bcm JOIN family_members fm ON fm.uuid = bcm.member_uuid
             WHERE fm.is_active = 1 AND fm.deleted_at IS NULL ORDER BY fm.name COLLATE NOCASE"
        )->fetchAll();
        $byCard = [];
        foreach ($rows as $row) {
            $byCard[$row['card_uuid']][] = ['memberId' => $row['member_uuid'], 'weekdays' => array_map('intval', explode(',', $row['weekdays']))];
        }
        return $byCard;
    }
}
