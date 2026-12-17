<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

final class MediaBackupRepository
{
    public function __construct(private PDO $database) {}

    /**
     * Alle nicht gelöschten Albumdateien in fester Reihenfolge, wahlweise nur ein Nummernbereich.
     * @return list<array{number: int, eventId: string, eventTitle: string, storedName: string, name: string, kind: string, size: int}>
     */
    public function activeMedia(int $from = 1, int $to = PHP_INT_MAX): array
    {
        $statement = $this->database->prepare(
            'SELECT media.id, media.event_uuid, media.stored_name, media.original_name, media.media_kind, media.byte_size, event.title
             FROM memory_media media
             JOIN memory_events event ON event.uuid = media.event_uuid AND event.deleted_at IS NULL
             WHERE media.deleted_at IS NULL AND media.id BETWEEN :from AND :to
             ORDER BY media.id'
        );
        $statement->bindValue('from', $from, PDO::PARAM_INT);
        $statement->bindValue('to', $to, PDO::PARAM_INT);
        $statement->execute();
        return array_map(static fn (array $row): array => [
            'number' => (int) $row['id'],
            'eventId' => (string) $row['event_uuid'],
            'eventTitle' => (string) $row['title'],
            'storedName' => (string) $row['stored_name'],
            'name' => (string) $row['original_name'],
            'kind' => (string) $row['media_kind'],
            'size' => (int) $row['byte_size'],
        ], $statement->fetchAll(PDO::FETCH_ASSOC));
    }
}
