<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

/** Ausgegebene Zugänge zum Vermittler und wie lange jeder höchstens benutzbar ist. PDO übergibt Zahlen als Text, daher die CASTs in MIN und MAX. */
final class CallRelayUsageRepository
{
    public function __construct(private PDO $database) {}

    /** Sekunden, die alle Zugänge seit `$since` zusammen höchstens benutzbar waren oder noch sind. */
    public function secondsSince(int $since): int
    {
        $statement = $this->database->prepare('SELECT COALESCE(SUM(until_at - MAX(started_at, CAST(? AS INTEGER))), 0) FROM call_relay_usage WHERE until_at > ?');
        $statement->execute([$since, $since]);
        return (int) $statement->fetchColumn();
    }

    public function countFor(string $callId): int
    {
        $statement = $this->database->prepare('SELECT COUNT(*) FROM call_relay_usage WHERE call_uuid = ?');
        $statement->execute([$callId]);
        return (int) $statement->fetchColumn();
    }

    public function add(string $callId, int $from, int $until): int
    {
        $this->database->prepare('INSERT INTO call_relay_usage (call_uuid, started_at, until_at) VALUES (?, ?, ?)')->execute([$callId, $from, $until]);
        return (int) $this->database->lastInsertId();
    }

    public function name(int $id, string $username): void
    {
        $this->database->prepare('UPDATE call_relay_usage SET username = ? WHERE id = ?')->execute([$username, $id]);
    }

    /** Noch benutzbare Zugänge, deren Anruf vorbei ist. @return list<array{id: int, username: string}> */
    public function leftOver(int $now): array
    {
        $statement = $this->database->prepare("SELECT id, username FROM call_relay_usage WHERE until_at > ? AND username IS NOT NULL
            AND NOT EXISTS (SELECT 1 FROM calls WHERE calls.uuid = call_relay_usage.call_uuid AND calls.status <> 'ended') ORDER BY id LIMIT 20");
        $statement->execute([$now]);
        return array_map(static fn (array $row): array => ['id' => (int) $row['id'], 'username' => (string) $row['username']], $statement->fetchAll(PDO::FETCH_ASSOC));
    }

    public function close(int $id, int $now): void
    {
        $this->database->prepare('UPDATE call_relay_usage SET until_at = MIN(until_at, CAST(? AS INTEGER)) WHERE id = ?')->execute([$now, $id]);
    }

    /** Mit einem neuen Schlüssel lassen sich alte Zugänge nicht mehr widerrufen. Sie bleiben bis zum Ablauf gebucht. */
    public function letGo(): void { $this->database->exec('UPDATE call_relay_usage SET username = NULL'); }

    /** Nur für Zugänge, die es nie gab. */
    public function drop(int $id): void { $this->database->prepare('DELETE FROM call_relay_usage WHERE id = ?')->execute([$id]); }

    public function forget(int $before): void { $this->database->prepare('DELETE FROM call_relay_usage WHERE until_at < ?')->execute([$before]); }
}
