<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

final class MemoryEventRepository
{
    /** So viele Bilder liegen auf dem Stapel eines Albums. */
    private const STACK = 3;

    public function __construct(private PDO $database) {}

    /** @return list<array<string, mixed>> */
    public function events(): array
    {
        $rows = $this->database->query(
            'SELECT event.*, COUNT(media.uuid) AS media_count,
                    MAX(media.created_at) AS latest_media_at
             FROM memory_events event
             LEFT JOIN memory_media media
               ON media.event_uuid = event.uuid AND media.deleted_at IS NULL
             WHERE event.deleted_at IS NULL
             GROUP BY event.id
             ORDER BY event.event_date DESC, event.created_at DESC'
        )->fetchAll();
        return $this->withPictures($rows);
    }

    /** @return array<string, mixed>|null */
    public function find(string $uuid): ?array
    {
        $statement = $this->database->prepare(
            'SELECT event.*, COUNT(media.uuid) AS media_count,
                    MAX(media.created_at) AS latest_media_at
             FROM memory_events event
             LEFT JOIN memory_media media
               ON media.event_uuid = event.uuid AND media.deleted_at IS NULL
             WHERE event.uuid = :uuid AND event.deleted_at IS NULL
             GROUP BY event.id LIMIT 1'
        );
        $statement->execute(['uuid' => $uuid]);
        $row = $statement->fetch();
        return $row === false ? null : $this->withPictures([$row])[0];
    }

    /** @param array<string, mixed> $data */
    public function create(array $data): void
    {
        $statement = $this->database->prepare(
            'INSERT INTO memory_events
                (uuid, title, description, event_date, created_by_member_uuid, created_at, updated_at)
             VALUES
                (:uuid, :title, :description, :event_date, :created_by_member_uuid, :created_at, :updated_at)'
        );
        $statement->execute($data);
    }

    /** @param array<string, mixed> $data */
    public function update(string $uuid, array $data): bool
    {
        $statement = $this->database->prepare(
            'UPDATE memory_events
             SET title = :title, description = :description,
                 event_date = :event_date, updated_at = :updated_at
             WHERE uuid = :uuid AND deleted_at IS NULL'
        );
        $statement->execute($data + ['uuid' => $uuid]);
        return $statement->rowCount() === 1;
    }

    public function setCover(string $uuid, ?string $mediaUuid): void
    {
        $statement = $this->database->prepare(
            'UPDATE memory_events
             SET cover_media_uuid = :cover_media_uuid, updated_at = :updated_at
             WHERE uuid = :uuid AND deleted_at IS NULL'
        );
        $statement->execute([
            'uuid' => $uuid,
            'cover_media_uuid' => $mediaUuid,
            'updated_at' => gmdate('c'),
        ]);
    }

    public function softDelete(string $uuid): bool
    {
        $statement = $this->database->prepare(
            'UPDATE memory_events SET deleted_at = :deleted_at, updated_at = :updated_at
             WHERE uuid = :uuid AND deleted_at IS NULL'
        );
        $now = gmdate('c');
        $statement->execute(['uuid' => $uuid, 'deleted_at' => $now, 'updated_at' => $now]);
        return $statement->rowCount() === 1;
    }

    /** @return list<array<string, mixed>> */
    public function media(string $eventUuid): array
    {
        $statement = $this->database->prepare(
            'SELECT uuid, event_uuid, stored_name, original_name, mime_type,
                    media_kind, byte_size, created_by_member_uuid, created_at
             FROM memory_media
             WHERE event_uuid = :event_uuid AND deleted_at IS NULL
               AND EXISTS (SELECT 1 FROM memory_events event WHERE event.uuid = memory_media.event_uuid AND event.deleted_at IS NULL)
             ORDER BY created_at DESC, id DESC'
        );
        $statement->execute(['event_uuid' => $eventUuid]);
        return array_map([$this, 'mapMedia'], $statement->fetchAll());
    }

    /** @return array<string, mixed>|null */
    public function findMedia(string $uuid): ?array
    {
        $statement = $this->database->prepare(
            'SELECT uuid, event_uuid, stored_name, original_name, mime_type,
                    media_kind, byte_size, created_by_member_uuid, created_at
             FROM memory_media
             WHERE uuid = :uuid AND deleted_at IS NULL
               AND EXISTS (SELECT 1 FROM memory_events event WHERE event.uuid = memory_media.event_uuid AND event.deleted_at IS NULL)
             LIMIT 1'
        );
        $statement->execute(['uuid' => $uuid]);
        $row = $statement->fetch();
        return $row === false ? null : $this->mapMedia($row);
    }

    /** @param array<string, mixed> $data */
    public function addMedia(array $data): void
    {
        $statement = $this->database->prepare(
            'INSERT INTO memory_media
                (uuid, event_uuid, stored_name, original_name, mime_type, media_kind,
                 byte_size, created_by_member_uuid, created_at)
             VALUES
                (:uuid, :event_uuid, :stored_name, :original_name, :mime_type, :media_kind,
                 :byte_size, :created_by_member_uuid, :created_at)'
        );
        $statement->execute($data);
    }

    /** @return array<string, mixed>|null */
    public function deleteMedia(string $uuid): ?array
    {
        $media = $this->findMedia($uuid);
        if ($media === null) { return null; }
        $clearCover = $this->database->prepare(
            'UPDATE memory_events
             SET cover_media_uuid = NULL, updated_at = :updated_at
             WHERE cover_media_uuid = :media_uuid AND deleted_at IS NULL'
        );
        $clearCover->execute(['media_uuid' => $uuid, 'updated_at' => gmdate('c')]);
        $statement = $this->database->prepare(
            'UPDATE memory_media SET deleted_at = :deleted_at
             WHERE uuid = :uuid AND deleted_at IS NULL'
        );
        $statement->execute(['uuid' => $uuid, 'deleted_at' => gmdate('c')]);
        return $statement->rowCount() === 1 ? $media : null;
    }

    /**
     * Legt zu jedem Album die obersten Bilder: zuerst das gewählte Titelbild, dann die neuesten Fotos.
     *
     * @param list<array<string, mixed>> $rows
     * @return list<array<string, mixed>>
     */
    private function withPictures(array $rows): array
    {
        $events = array_map([$this, 'mapEvent'], $rows);
        if ($events === []) { return []; }
        $marks = implode(', ', array_fill(0, count($events), '?'));
        $statement = $this->database->prepare(
            "SELECT uuid, event_uuid FROM memory_media
             WHERE event_uuid IN ({$marks}) AND media_kind = 'IMAGE' AND deleted_at IS NULL
             ORDER BY created_at DESC, id DESC"
        );
        $statement->execute(array_column($events, 'id'));
        $pictures = [];
        foreach ($statement->fetchAll() as $media) { $pictures[(string) $media['event_uuid']][] = (string) $media['uuid']; }
        return array_map(static function (array $event) use ($pictures): array {
            $all = $pictures[$event['id']] ?? [];
            $cover = array_values(array_intersect($all, [$event['coverMediaId']]));
            $event['pictureIds'] = array_slice(array_values(array_unique(array_merge($cover, $all))), 0, self::STACK);
            return $event;
        }, $events);
    }

    /** @param array<string, mixed> $row @return array<string, mixed> */
    private function mapEvent(array $row): array
    {
        return [
            'id' => (string) $row['uuid'],
            'title' => (string) $row['title'],
            'description' => $row['description'],
            'eventDate' => (string) $row['event_date'],
            'mediaCount' => (int) $row['media_count'],
            'coverMediaId' => $row['cover_media_uuid'] === null ? null : (string) $row['cover_media_uuid'],
            'latestMediaAt' => $row['latest_media_at'],
            'createdAt' => (string) $row['created_at'],
            'updatedAt' => (string) $row['updated_at'],
        ];
    }

    /** @param array<string, mixed> $row @return array<string, mixed> */
    private function mapMedia(array $row): array
    {
        return [
            'id' => (string) $row['uuid'],
            'eventId' => (string) $row['event_uuid'],
            'storedName' => (string) $row['stored_name'],
            'name' => (string) $row['original_name'],
            'mimeType' => (string) $row['mime_type'],
            'kind' => (string) $row['media_kind'],
            'size' => (int) $row['byte_size'],
            'createdAt' => (string) $row['created_at'],
        ];
    }
}
