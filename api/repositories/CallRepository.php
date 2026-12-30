<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

/** Anrufe und was sich die beiden Geräte zum Verbinden sagen. */
final class CallRepository
{
    private const COLUMNS = 'uuid AS id, caller_uuid AS caller, callee_uuid AS callee, status, outcome, caller_device AS callerDevice, callee_device AS calleeDevice,
        created_at AS createdAt, seen_at AS seenAt, rang_at AS rangAt, answered_at AS answeredAt, ended_at AS endedAt, pushes, pushed_at AS pushedAt';

    public function __construct(private PDO $database) {}

    /** @return array<string, mixed>|null */
    public function find(string $id): ?array
    {
        return $this->rows('uuid = ?', [$id])[0] ?? null;
    }

    /** Klingelnde und laufende Anrufe einer Person, der neueste zuerst. @return list<array<string, mixed>> */
    public function liveOf(string $memberId): array
    {
        return $this->rows("(caller_uuid = ? OR callee_uuid = ?) AND status IN ('ringing', 'active')", [$memberId, $memberId]);
    }

    /** @return list<array<string, mixed>> */
    public function endedOf(string $memberId, int $limit): array
    {
        return $this->rows("(caller_uuid = ? OR callee_uuid = ?) AND status = 'ended'", [$memberId, $memberId], $limit);
    }

    public function create(string $id, string $callerId, string $calleeId, string $device): void
    {
        $this->database->prepare("INSERT INTO calls (uuid, caller_uuid, callee_uuid, status, caller_device, created_at, seen_at) VALUES (?, ?, ?, 'ringing', ?, ?, ?)")
            ->execute([$id, $callerId, $calleeId, $device, time(), time()]);
    }

    public function touch(string $id): void { $this->run('UPDATE calls SET seen_at = ? WHERE uuid = ?', [time(), $id]); }
    public function markRang(string $id): void { $this->run('UPDATE calls SET rang_at = ? WHERE uuid = ? AND rang_at IS NULL', [time(), $id]); }
    public function countPush(string $id): void { $this->run('UPDATE calls SET pushes = pushes + 1, pushed_at = ? WHERE uuid = ?', [time(), $id]); }

    /** Nur das erste Gerät bekommt den Anruf. */
    public function accept(string $id, string $device): bool
    {
        return $this->run("UPDATE calls SET status = 'active', callee_device = ?, answered_at = ?, seen_at = ? WHERE uuid = ? AND status = 'ringing'", [$device, time(), time(), $id]) === 1;
    }

    /** `false`, wenn schon aufgelegt war. */
    public function end(string $id, string $outcome): bool
    {
        $ended = $this->run("UPDATE calls SET status = 'ended', outcome = ?, ended_at = ? WHERE uuid = ? AND status <> 'ended'", [$outcome, time(), $id]) === 1;
        $this->run('DELETE FROM call_signals WHERE call_uuid = ?', [$id]);
        return $ended;
    }

    public function addSignal(string $id, string $sender, string $body): void
    {
        $this->run('INSERT INTO call_signals (call_uuid, sender, body) VALUES (?, ?, ?)', [$id, $sender, $body]);
    }

    public function signalCount(string $id): int
    {
        $statement = $this->database->prepare('SELECT COUNT(*) FROM call_signals WHERE call_uuid = ?');
        $statement->execute([$id]);
        return (int) $statement->fetchColumn();
    }

    /** @return list<array<string, mixed>> */
    public function signalsFrom(string $id, string $sender, int $after): array
    {
        $statement = $this->database->prepare('SELECT id, body FROM call_signals WHERE call_uuid = ? AND sender = ? AND id > ? ORDER BY id');
        $statement->execute([$id, $sender, $after]);
        return array_map(static fn (array $row): array => ['id' => (int) $row['id']] + json_decode((string) $row['body'], true), $statement->fetchAll(PDO::FETCH_ASSOC));
    }

    public function forget(int $endedBefore): void { $this->run("DELETE FROM calls WHERE status = 'ended' AND ended_at < ?", [$endedBefore]); }

    /** @param list<mixed> $values @return list<array<string, mixed>> */
    private function rows(string $where, array $values, int $limit = 20): array
    {
        $statement = $this->database->prepare('SELECT ' . self::COLUMNS . " FROM calls WHERE {$where} ORDER BY created_at DESC, rowid DESC LIMIT {$limit}");
        $statement->execute($values);
        return array_map(static function (array $row): array {
            foreach (['createdAt', 'seenAt', 'pushes', 'pushedAt'] as $key) { $row[$key] = (int) $row[$key]; }
            foreach (['rangAt', 'answeredAt', 'endedAt'] as $key) { $row[$key] = $row[$key] === null ? null : (int) $row[$key]; }
            return $row;
        }, $statement->fetchAll(PDO::FETCH_ASSOC));
    }

    /** @param list<mixed> $values @return int geänderte Zeilen */
    private function run(string $sql, array $values): int
    {
        $statement = $this->database->prepare($sql);
        $statement->execute($values);
        return $statement->rowCount();
    }
}
