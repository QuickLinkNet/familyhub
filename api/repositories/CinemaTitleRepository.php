<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

/** Filme und Serien im Heimkino samt den Angaben der Filmdatenbank. */
final class CinemaTitleRepository
{
    public function __construct(private PDO $database) {}

    /** @return list<array<string, mixed>> */
    public function all(): array { return $this->list('1 = 1'); }

    /** @return array<string, mixed>|null */
    public function find(string $uuid): ?array { return $this->list('uuid = ?', [$uuid])[0] ?? null; }

    /** @return array<string, mixed>|null */
    public function findBySource(string $kind, int $sourceId): ?array { return $this->list('kind = ? AND source_id = ?', [$kind, $sourceId])[0] ?? null; }

    /** Handschriftlich eingetragene Titel erkennt nur der Name wieder. @return array<string, mixed>|null */
    public function findByName(string $kind, string $title): ?array
    {
        foreach ($this->list('kind = ?', [$kind]) as $known) {
            if (mb_strtolower($known['title']) === mb_strtolower($title)) { return $known; }
        }
        return null;
    }

    /** @param array<string, mixed> $facts */
    public function insert(string $uuid, string $kind, ?int $sourceId, string $title, array $facts, string $actorUuid): void
    {
        $now = gmdate('c');
        $this->database->prepare(
            'INSERT INTO cinema_titles (uuid, kind, source_id, title, facts_json, synced_at, added_by_member_uuid, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        )->execute([$uuid, $kind, $sourceId, $title, $this->json($facts), $sourceId === null ? null : $now, $actorUuid, $now, $now]);
    }

    /** @param array<string, mixed> $facts */
    public function saveFacts(string $uuid, array $facts): void
    {
        $this->database->prepare('UPDATE cinema_titles SET facts_json = ?, synced_at = ? WHERE uuid = ?')->execute([$this->json($facts), gmdate('c'), $uuid]);
    }

    /** Merkt sich den Versuch, damit ein nicht mehr auffindbarer Titel nicht jedes Mal neu geladen wird. */
    public function touchSync(string $uuid): void
    {
        $this->database->prepare('UPDATE cinema_titles SET synced_at = ? WHERE uuid = ?')->execute([gmdate('c'), $uuid]);
    }

    public function setStatus(string $uuid, string $status): void
    {
        $now = gmdate('c');
        $this->database->prepare("UPDATE cinema_titles SET status = :status, seen_at = CASE WHEN :status = 'seen' THEN COALESCE(seen_at, :now) ELSE NULL END, updated_at = :now WHERE uuid = :uuid")
            ->execute(['status' => $status, 'now' => $now, 'uuid' => $uuid]);
    }

    public function delete(string $uuid): bool
    {
        $statement = $this->database->prepare('DELETE FROM cinema_titles WHERE uuid = ?');
        $statement->execute([$uuid]);
        return $statement->rowCount() === 1;
    }

    /** Älteste Angaben zuerst. @return list<array<string, mixed>> */
    public function stale(string $before, int $limit): array
    {
        return array_slice($this->list('source_id IS NOT NULL AND synced_at < ?', [$before], 'synced_at'), 0, $limit);
    }

    /** @param list<string> $values @return list<array<string, mixed>> */
    private function list(string $where, array $values = [], string $order = 'id'): array
    {
        $statement = $this->database->prepare('SELECT * FROM cinema_titles WHERE ' . $where . ' ORDER BY ' . $order);
        $statement->execute($values);
        return array_map(static fn (array $row): array => [
            'id' => $row['uuid'], 'kind' => $row['kind'], 'sourceId' => $row['source_id'] === null ? null : (int) $row['source_id'], 'title' => $row['title'],
            'status' => $row['status'], 'facts' => json_decode($row['facts_json'], true) ?: [], 'seenAt' => $row['seen_at'],
            'addedBy' => $row['added_by_member_uuid'], 'addedAt' => $row['created_at'],
        ], $statement->fetchAll());
    }

    /** @param array<string, mixed> $facts */
    private function json(array $facts): string { return json_encode($facts, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE); }
}
