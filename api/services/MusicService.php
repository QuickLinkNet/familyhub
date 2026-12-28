<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\ArrayShape;
use FamilyHub\Core\PhotoStore;
use FamilyHub\Core\SongStore;
use FamilyHub\Core\SongTags;
use FamilyHub\Repositories\FamilyMemberRepository;
use FamilyHub\Repositories\SongRepository;

/** Eigene Musik der Kinder. Erwachsene pflegen die Lieder, ein Kind hört nur seine und die für alle. */
final class MusicService
{
    private const MAX_TITLE = 80;
    private const MAX_SECONDS = 7200;

    public function __construct(
        private SongRepository $songs,
        private FamilyMemberRepository $members,
        private SongStore $files,
        private PhotoStore $covers
    ) {}

    /** @param array{id: string, role: string} $actor @return list<array<string, mixed>> */
    public function all(array $actor): array
    {
        $listener = self::listener($actor);
        $members = $listener === null ? $this->songs->members() : [];
        return array_map(static fn (array $song): array => [
            'id' => $song['uuid'],
            'title' => $song['title'],
            'duration' => $song['duration_seconds'] === null ? null : (int) $song['duration_seconds'],
            'hasCover' => $song['cover_stored_name'] !== null,
            'memberIds' => $members[(string) $song['uuid']] ?? [],
        ], $this->songs->all($listener));
    }

    /** @param array<string, mixed> $file @param array<string, mixed> $input @param array{id: string, role: string} $actor @return list<array<string, mixed>> */
    public function add(array $file, array $input, array $actor): array
    {
        $memberIds = $this->readMembers(json_decode((string) ($input['memberIds'] ?? '[]'), true));
        $seconds = (int) ($input['duration'] ?? 0);
        $stored = $this->files->add($file);
        $cover = null;
        try {
            $path = (string) $this->files->find($stored['storedName']);
            $tags = $stored['mimeType'] === 'audio/mpeg' ? SongTags::read($path) : ['title' => null, 'cover' => null];
            $cover = $tags['cover'] === null ? null : $this->keepCover($tags['cover']);
            $this->songs->create([
                'uuid' => $stored['uuid'],
                'title' => $this->titleFrom($tags['title'], (string) ($file['name'] ?? '')),
                'stored_name' => $stored['storedName'],
                'mime_type' => $stored['mimeType'],
                'byte_size' => (int) filesize($path),
                'duration_seconds' => $seconds > 0 && $seconds <= self::MAX_SECONDS ? $seconds : null,
                'cover_stored_name' => $cover['storedName'] ?? null,
                'cover_mime_type' => $cover['mimeType'] ?? null,
                'created_by_member_uuid' => $actor['id'],
                'created_at' => gmdate('c'),
            ], $memberIds);
        } catch (\Throwable $error) {
            $this->files->remove($stored['storedName']);
            $this->covers->remove($cover['storedName'] ?? null);
            throw $error;
        }
        return $this->all($actor);
    }

    /** @param array<string, mixed> $input @param array{id: string, role: string} $actor @return list<array<string, mixed>> */
    public function update(string $uuid, array $input, array $actor): array
    {
        $this->songs->find($uuid) ?? throw $this->missing();
        $title = trim((string) (is_string($input['title'] ?? null) ? $input['title'] : ''));
        if ($title === '' || mb_strlen($title) > self::MAX_TITLE) { throw new AppException('VALIDATION_ERROR', 'Der Titel braucht 1 bis 80 Zeichen.', 422); }
        $this->songs->update($uuid, $title, $this->readMembers($input['memberIds'] ?? null));
        return $this->all($actor);
    }

    public function delete(string $uuid): void
    {
        $song = $this->songs->find($uuid) ?? throw $this->missing();
        $this->songs->delete($uuid);
        $this->files->remove((string) $song['stored_name']);
        $this->covers->remove($song['cover_stored_name'] === null ? null : (string) $song['cover_stored_name']);
    }

    /** @param array{id: string, role: string} $actor @return array{path: string, mimeType: string} */
    public function audio(string $uuid, array $actor): array
    {
        $song = $this->songs->find($uuid, self::listener($actor)) ?? throw $this->missing();
        return ['path' => $this->files->find((string) $song['stored_name']) ?? throw $this->missing(), 'mimeType' => (string) $song['mime_type']];
    }

    /** @param array{id: string, role: string} $actor @return array{path: string, mimeType: string} */
    public function cover(string $uuid, array $actor): array
    {
        $song = $this->songs->find($uuid, self::listener($actor)) ?? throw $this->missing();
        return ['path' => $this->covers->find((string) $song['cover_stored_name']) ?? throw $this->missing(), 'mimeType' => (string) $song['cover_mime_type']];
    }

    /** Für wen gefiltert wird: Kinder für sich, Erwachsene gar nicht. @param array{id: string, role: string} $actor */
    private static function listener(array $actor): ?string { return $actor['role'] === 'CHILD' ? $actor['id'] : null; }

    /** @return array{storedName: string, mimeType: string}|null */
    private function keepCover(string $image): ?array
    {
        try { return $this->covers->addContent($image); } catch (AppException) { return null; }
    }

    private function titleFrom(?string $tag, string $fileName): string
    {
        $name = trim(str_replace('_', ' ', pathinfo(str_replace('\\', '/', $fileName), PATHINFO_FILENAME)));
        $title = mb_scrub($tag ?? ($name === '' ? 'Unser Lied' : $name), 'UTF-8');
        return mb_substr($title, 0, self::MAX_TITLE);
    }

    /** @return list<string> */
    private function readMembers(mixed $memberIds): array
    {
        if (!is_array($memberIds) || !ArrayShape::isList($memberIds) || count($memberIds) > 30) { throw $this->unknownMember(); }
        foreach ($memberIds as $memberId) {
            if (!is_string($memberId) || $this->members->find($memberId) === null) { throw $this->unknownMember(); }
        }
        return array_values(array_unique($memberIds));
    }

    private function unknownMember(): AppException { return new AppException('VALIDATION_ERROR', 'Bitte wähle Personen aus eurer Familie.', 422); }
    private function missing(): AppException { return new AppException('NOT_FOUND', 'Dieses Lied gibt es nicht mehr.', 404); }
}
