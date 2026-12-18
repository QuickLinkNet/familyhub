<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use DateTimeImmutable;
use FamilyHub\Config\Config;
use FamilyHub\Core\AppException;
use FamilyHub\Core\MemoryPreviewStore;
use FamilyHub\Repositories\MemoryEventRepository;

final class MemoryEventService
{
    private const MAX_IMAGE_SIZE = 25 * 1024 * 1024;
    private const MAX_VIDEO_SIZE = 256 * 1024 * 1024;
    private const MIME_EXTENSIONS = [
        'image/jpeg' => ['jpg', 'IMAGE'],
        'image/png' => ['png', 'IMAGE'],
        'image/webp' => ['webp', 'IMAGE'],
        'image/gif' => ['gif', 'IMAGE'],
        'video/mp4' => ['mp4', 'VIDEO'],
        'video/quicktime' => ['mov', 'VIDEO'],
        'video/webm' => ['webm', 'VIDEO'],
    ];

    public function __construct(private MemoryEventRepository $repository, private Config $config, private MemoryPreviewStore $previews) {}

    /** @return list<array<string, mixed>> */
    public function board(): array { return $this->repository->events(); }

    /** @return array<string, mixed> */
    public function show(string $uuid): array
    {
        $event = $this->repository->find($uuid) ?? throw new AppException('NOT_FOUND', 'Das Erinnerungs-Event wurde nicht gefunden.', 404);
        return $event + ['media' => $this->repository->media($uuid)];
    }

    /** @param array<string, mixed> $input @param array{id: string} $actor @return list<array<string, mixed>> */
    public function create(array $input, array $actor): array
    {
        $data = $this->validate($input);
        $now = gmdate('c');
        $this->repository->create($data + [
            'uuid' => $this->uuid(),
            'created_by_member_uuid' => $actor['id'],
            'created_at' => $now,
            'updated_at' => $now,
        ]);
        return $this->board();
    }

    /** @param array<string, mixed> $input @return list<array<string, mixed>> */
    public function update(string $uuid, array $input): array
    {
        $this->repository->find($uuid) ?? throw new AppException('NOT_FOUND', 'Das Erinnerungs-Event wurde nicht gefunden.', 404);
        if (!$this->repository->update($uuid, $this->validate($input) + ['updated_at' => gmdate('c')])) {
            throw new AppException('NOT_FOUND', 'Das Erinnerungs-Event wurde nicht gefunden.', 404);
        }
        return $this->board();
    }

    /** @param array<string, mixed> $input @return array<string, mixed> */
    public function setCover(string $uuid, array $input): array
    {
        $this->repository->find($uuid) ?? throw new AppException('NOT_FOUND', 'Das Erinnerungs-Event wurde nicht gefunden.', 404);
        $mediaUuid = $input['mediaId'] ?? null;
        if ($mediaUuid !== null && (!is_string($mediaUuid) || trim($mediaUuid) === '')) {
            throw new AppException('VALIDATION_ERROR', 'Es wurde kein gültiges Titelbild angegeben.', 422);
        }
        if (is_string($mediaUuid)) {
            $media = $this->repository->findMedia($mediaUuid);
            if ($media === null || $media['eventId'] !== $uuid || $media['kind'] !== 'IMAGE') {
                throw new AppException('VALIDATION_ERROR', 'Das Titelbild muss ein Bild aus diesem Event sein.', 422);
            }
        }
        $this->repository->setCover($uuid, $mediaUuid === null ? null : trim($mediaUuid));
        return $this->show($uuid);
    }

    public function delete(string $uuid): void
    {
        $this->repository->find($uuid) ?? throw new AppException('NOT_FOUND', 'Das Erinnerungs-Event wurde nicht gefunden.', 404);
        $media = $this->repository->media($uuid);
        if (!$this->repository->softDelete($uuid)) {
            throw new AppException('NOT_FOUND', 'Das Erinnerungs-Event wurde nicht gefunden.', 404);
        }
        foreach ($media as $item) {
            $deleted = $this->repository->deleteMedia((string) $item['id']);
            if ($deleted === null) { continue; }
            $path = $this->mediaDirectory($uuid) . DIRECTORY_SEPARATOR . (string) $deleted['storedName'];
            if (is_file($path)) { @unlink($path); }
            $this->previews->remove($uuid, (string) $deleted['storedName']);
        }
    }

    /** @param array<string, mixed> $file @param array{id: string} $actor @return array<string, mixed> */
    public function upload(string $eventUuid, array $file, array $actor): array
    {
        $this->repository->find($eventUuid) ?? throw new AppException('NOT_FOUND', 'Das Erinnerungs-Event wurde nicht gefunden.', 404);
        $error = (int) ($file['error'] ?? UPLOAD_ERR_NO_FILE);
        $size = (int) ($file['size'] ?? 0);
        $temporary = (string) ($file['tmp_name'] ?? '');
        if ($error !== UPLOAD_ERR_OK || $size < 1 || !is_uploaded_file($temporary)) {
            throw new AppException('VALIDATION_ERROR', 'Die Datei konnte nicht verarbeitet werden.', 422);
        }
        $mime = (new \finfo(FILEINFO_MIME_TYPE))->file($temporary);
        if (!is_string($mime) || !isset(self::MIME_EXTENSIONS[$mime])) {
            throw new AppException('VALIDATION_ERROR', 'Unterstützt werden gängige Bild- und Videoformate.', 422);
        }
        [$extension, $kind] = self::MIME_EXTENSIONS[$mime];
        $maxSize = $kind === 'VIDEO' ? self::MAX_VIDEO_SIZE : self::MAX_IMAGE_SIZE;
        if ($size > $maxSize) {
            $limit = $kind === 'VIDEO' ? '256 MB' : '25 MB';
            throw new AppException('FILE_TOO_LARGE', "Die Datei darf höchstens {$limit} groß sein.", 422);
        }
        $uuid = $this->uuid();
        $storedName = $uuid . '.' . $extension;
        $directory = $this->mediaDirectory($eventUuid);
        if (!is_dir($directory) && !mkdir($directory, 0770, true) && !is_dir($directory)) {
            throw new AppException('MEDIA_STORAGE_FAILED', 'Der Erinnerungs-Speicher konnte nicht angelegt werden.', 500);
        }
        $path = $directory . DIRECTORY_SEPARATOR . $storedName;
        if (!move_uploaded_file($temporary, $path)) {
            throw new AppException('MEDIA_STORAGE_FAILED', 'Die Datei konnte nicht gespeichert werden.', 500);
        }
        try {
            $this->repository->addMedia([
                'uuid' => $uuid,
                'event_uuid' => $eventUuid,
                'stored_name' => $storedName,
                'original_name' => mb_substr(basename((string) ($file['name'] ?? 'Erinnerung')), 0, 180),
                'mime_type' => $mime,
                'media_kind' => $kind,
                'byte_size' => $size,
                'created_by_member_uuid' => $actor['id'],
                'created_at' => gmdate('c'),
            ]);
        } catch (\Throwable $error) {
            @unlink($path);
            throw $error;
        }
        return $this->show($eventUuid);
    }

    /** @return array{path: string, mimeType: string, size: int, name: string} */
    public function mediaFile(string $uuid): array
    {
        $media = $this->repository->findMedia($uuid) ?? throw new AppException('NOT_FOUND', 'Die Erinnerung wurde nicht gefunden.', 404);
        $path = $this->mediaDirectory((string) $media['eventId']) . DIRECTORY_SEPARATOR . (string) $media['storedName'];
        if (!is_file($path)) { throw new AppException('NOT_FOUND', 'Die Erinnerungsdatei wurde nicht gefunden.', 404); }
        return ['path' => $path, 'mimeType' => $media['mimeType'], 'size' => $media['size'], 'name' => $media['name']];
    }

    public function deleteMedia(string $uuid): void
    {
        $media = $this->repository->deleteMedia($uuid) ?? throw new AppException('NOT_FOUND', 'Die Erinnerung wurde nicht gefunden.', 404);
        $path = $this->mediaDirectory((string) $media['eventId']) . DIRECTORY_SEPARATOR . (string) $media['storedName'];
        if (is_file($path)) { @unlink($path); }
        $this->previews->remove((string) $media['eventId'], (string) $media['storedName']);
    }

    /** @param array<string, mixed> $input @return array<string, mixed> */
    private function validate(array $input): array
    {
        $title = trim((string) ($input['title'] ?? ''));
        $description = trim((string) ($input['description'] ?? ''));
        $eventDate = trim((string) ($input['eventDate'] ?? ''));
        $date = DateTimeImmutable::createFromFormat('!Y-m-d', $eventDate);
        if (mb_strlen($title) < 2 || mb_strlen($title) > 80 || mb_strlen($description) > 500
            || $date === false || $date->format('Y-m-d') !== $eventDate) {
            throw new AppException('VALIDATION_ERROR', 'Titel, Beschreibung oder Datum des Events ist ungültig.', 422);
        }
        return ['title' => $title, 'description' => $description === '' ? null : $description, 'event_date' => $eventDate];
    }

    private function mediaDirectory(string $eventUuid): string
    {
        return $this->config->memoryMediaPath() . DIRECTORY_SEPARATOR . $eventUuid;
    }

    private function uuid(): string
    {
        $bytes = random_bytes(16); $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40); $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80); $hex = bin2hex($bytes);
        return sprintf('%s-%s-%s-%s-%s', substr($hex, 0, 8), substr($hex, 8, 4), substr($hex, 12, 4), substr($hex, 16, 4), substr($hex, 20));
    }
}
