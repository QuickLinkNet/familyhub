<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use FamilyHub\Core\Transaction;
use FamilyHub\Core\Uuid;
use PDO;

/** Kinoabend: eine offene Runde, die geheimen Stimmen und der Treffer. */
final class CinemaNightRepository
{
    public function __construct(private PDO $database) {}

    /** Die offene Runde, sofern sie nach dem Zeitpunkt begann. @return array<string, mixed>|null */
    public function open(string $since): ?array
    {
        $statement = $this->database->prepare('SELECT * FROM cinema_nights WHERE closed_at IS NULL AND created_at >= ? ORDER BY id DESC LIMIT 1');
        $statement->execute([$since]);
        $row = $statement->fetch();
        return $row === false ? null : [
            'id' => $row['uuid'], 'kind' => $row['kind'], 'maxMinutes' => $row['max_minutes'] === null ? null : (int) $row['max_minutes'],
            'subscriptionOnly' => (bool) $row['subscription_only'], 'cards' => json_decode($row['cards_json'], true) ?: [],
            'matchId' => $row['match_title_uuid'], 'startedBy' => $row['started_by_member_uuid'], 'createdAt' => $row['created_at'],
        ];
    }

    /** Eine neue Runde beendet jede alte. @param array{kind: string, maxMinutes: int|null, subscriptionOnly: bool} $filter @param list<string> $cards */
    public function start(array $filter, array $cards, string $memberUuid): void
    {
        Transaction::immediate($this->database, function () use ($filter, $cards, $memberUuid): void {
            $this->database->prepare('UPDATE cinema_nights SET closed_at = ? WHERE closed_at IS NULL')->execute([gmdate('c')]);
            $this->database->prepare('INSERT INTO cinema_nights (uuid, kind, max_minutes, subscription_only, cards_json, started_by_member_uuid, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
                ->execute([Uuid::v4(), $filter['kind'], $filter['maxMinutes'], $filter['subscriptionOnly'] ? 1 : 0, json_encode($cards, JSON_THROW_ON_ERROR), $memberUuid, gmdate('c')]);
        });
    }

    public function close(string $nightUuid): void
    {
        $this->database->prepare('UPDATE cinema_nights SET closed_at = ? WHERE uuid = ?')->execute([gmdate('c'), $nightUuid]);
    }

    /** @return list<array{titleId: string, memberId: string, wants: bool}> */
    public function votes(string $nightUuid): array
    {
        $statement = $this->database->prepare('SELECT title_uuid, member_uuid, wants FROM cinema_votes WHERE night_uuid = ?');
        $statement->execute([$nightUuid]);
        return array_map(static fn (array $row): array => ['titleId' => $row['title_uuid'], 'memberId' => $row['member_uuid'], 'wants' => (bool) $row['wants']], $statement->fetchAll());
    }

    /** Stimme und Treffer in einem Schritt: Wischen beide im selben Moment, gibt es trotzdem genau einen Treffer. */
    public function vote(string $nightUuid, string $titleUuid, string $memberUuid, bool $wants, int $needed): void
    {
        Transaction::immediate($this->database, function () use ($nightUuid, $titleUuid, $memberUuid, $wants, $needed): void {
            $this->database->prepare('INSERT OR REPLACE INTO cinema_votes (night_uuid, title_uuid, member_uuid, wants) VALUES (?, ?, ?, ?)')->execute([$nightUuid, $titleUuid, $memberUuid, $wants ? 1 : 0]);
            $this->database->prepare('UPDATE cinema_nights SET match_title_uuid = :title WHERE uuid = :night AND match_title_uuid IS NULL
                AND (SELECT COUNT(*) FROM cinema_votes WHERE night_uuid = :night AND title_uuid = :title AND wants = 1) >= CAST(:needed AS INTEGER)')
                ->execute(['title' => $titleUuid, 'night' => $nightUuid, 'needed' => $needed]);
        });
    }
}
