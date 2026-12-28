<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

/** Lieder und für wen sie sind. */
final class SongRepository
{
    /** Ohne Eintrag in `song_members` gehört ein Lied allen Kindern. */
    private const FOR_MEMBER = '(NOT EXISTS (SELECT 1 FROM song_members WHERE song_uuid = songs.uuid)
        OR EXISTS (SELECT 1 FROM song_members WHERE song_uuid = songs.uuid AND member_uuid = :member))';

    public function __construct(private PDO $database) {}

    /** Neue Lieder zuerst. Mit Person nur die Lieder, die sie hören darf. @return list<array<string, mixed>> */
    public function all(?string $memberId): array
    {
        $where = $memberId === null ? '' : ' WHERE ' . self::FOR_MEMBER;
        $statement = $this->database->prepare("SELECT * FROM songs{$where} ORDER BY created_at DESC, title COLLATE NOCASE");
        $statement->execute($memberId === null ? [] : ['member' => $memberId]);
        return $statement->fetchAll(PDO::FETCH_ASSOC);
    }

    /** @return array<string, mixed>|null */
    public function find(string $uuid, ?string $memberId = null): ?array
    {
        $where = $memberId === null ? '' : ' AND ' . self::FOR_MEMBER;
        $statement = $this->database->prepare("SELECT * FROM songs WHERE uuid = :uuid{$where}");
        $statement->execute(['uuid' => $uuid] + ($memberId === null ? [] : ['member' => $memberId]));
        return $statement->fetch(PDO::FETCH_ASSOC) ?: null;
    }

    /** @return array<string, list<string>> Personen je Lied */
    public function members(): array
    {
        $members = [];
        foreach ($this->database->query('SELECT song_uuid, member_uuid FROM song_members ORDER BY member_uuid')->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $members[(string) $row['song_uuid']][] = (string) $row['member_uuid'];
        }
        return $members;
    }

    /** @param array<string, mixed> $song @param list<string> $memberIds */
    public function create(array $song, array $memberIds): void
    {
        $this->together(function () use ($song, $memberIds): void {
            $columns = array_keys($song);
            $this->database->prepare('INSERT INTO songs (' . implode(', ', $columns) . ') VALUES (:' . implode(', :', $columns) . ')')->execute($song);
            $this->assign((string) $song['uuid'], $memberIds);
        });
    }

    /** @param list<string> $memberIds */
    public function update(string $uuid, string $title, array $memberIds): void
    {
        $this->together(function () use ($uuid, $title, $memberIds): void {
            $this->database->prepare('UPDATE songs SET title = ? WHERE uuid = ?')->execute([$title, $uuid]);
            $this->database->prepare('DELETE FROM song_members WHERE song_uuid = ?')->execute([$uuid]);
            $this->assign($uuid, $memberIds);
        });
    }

    public function delete(string $uuid): void { $this->database->prepare('DELETE FROM songs WHERE uuid = ?')->execute([$uuid]); }

    /** @param list<string> $memberIds */
    private function assign(string $uuid, array $memberIds): void
    {
        $statement = $this->database->prepare('INSERT INTO song_members (song_uuid, member_uuid) VALUES (?, ?)');
        foreach ($memberIds as $memberId) { $statement->execute([$uuid, $memberId]); }
    }

    private function together(callable $work): void
    {
        $this->database->beginTransaction();
        try { $work(); $this->database->commit(); }
        catch (\Throwable $error) { $this->database->rollBack(); throw $error; }
    }
}
