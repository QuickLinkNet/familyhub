<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\PhotoStore;
use FamilyHub\Models\FamilyMember;
use FamilyHub\Repositories\CallProfileRepository;
use FamilyHub\Repositories\FamilyMemberRepository;
use Throwable;

/** Wen man anrufen kann und wie die Person dabei aussieht. Kinder rufen nur Erwachsene an. */
final class CallProfileService
{
    private const MAX_NAME = 20;

    public function __construct(private CallProfileRepository $profiles, private FamilyMemberRepository $members, private PhotoStore $store) {}

    /** @param array{id: string, role: string} $actor @return list<array<string, mixed>> */
    public function people(array $actor): array
    {
        $profiles = $this->profiles->all();
        $people = array_values(array_filter($this->members->all(), fn (FamilyMember $member): bool => $this->mayCall($actor, $member)));
        return array_map(fn (FamilyMember $member): array => $this->person($actor, $member, $profiles), $people);
    }

    /** Aus wessen Sicht eine Nachricht geschrieben wird. @return array{id: string, role: string}|null */
    public function viewer(string $memberId): ?array
    {
        $member = $this->members->find($memberId);
        return $member === null || !$member->isActive ? null : ['id' => $member->uuid, 'role' => $member->role];
    }

    /** Die Person am anderen Ende. @param array{id: string, role: string} $actor @return array<string, mixed>|null */
    public function other(array $actor, string $memberId): ?array
    {
        $member = $this->members->find($memberId);
        return $member === null ? null : $this->person($actor, $member, $this->profiles->all());
    }

    /** @param array{id: string, role: string} $actor */
    public function callable(array $actor, string $memberId): FamilyMember
    {
        $member = $this->members->find($memberId);
        if ($member === null || !$this->mayCall($actor, $member)) { throw $this->unknown(); }
        return $member;
    }

    /** @param array{id: string, role: string} $actor @param array<string, mixed> $input @return list<array<string, mixed>> */
    public function rename(array $actor, string $memberId, array $input): array
    {
        $this->assertExists($memberId);
        $name = trim((string) ($input['callName'] ?? ''));
        if (mb_strlen($name) > self::MAX_NAME) { throw new AppException('VALIDATION_ERROR', 'Der Rufname darf höchstens ' . self::MAX_NAME . ' Zeichen lang sein.', 422); }
        $this->profiles->rename($memberId, $name === '' ? null : $name);
        return $this->people($actor);
    }

    /** @param array{id: string, role: string} $actor @param array<string, mixed> $file @return list<array<string, mixed>> */
    public function upload(array $actor, string $memberId, array $file): array
    {
        $this->assertExists($memberId);
        $photo = $this->store->add($file);
        $previous = $this->profiles->photo($memberId);
        try { $this->profiles->setPhoto($memberId, $photo); }
        catch (Throwable $error) { $this->store->remove($photo['storedName']); throw $error; }
        $this->store->remove($previous['storedName'] ?? null);
        return $this->people($actor);
    }

    /** @param array{id: string, role: string} $actor @return list<array<string, mixed>> */
    public function removePhoto(array $actor, string $memberId): array
    {
        $previous = $this->profiles->photo($memberId);
        if ($previous !== null) {
            $this->profiles->setPhoto($memberId, null);
            $this->store->remove($previous['storedName']);
        }
        return $this->people($actor);
    }

    /** @return array{path: string, mimeType: string} */
    public function photo(string $memberId): array
    {
        $photo = $this->profiles->photo($memberId);
        $path = $photo === null ? null : $this->store->find($photo['storedName']);
        if ($photo === null || $path === null) { throw new AppException('NOT_FOUND', 'Von dieser Person gibt es kein Bild.', 404); }
        return ['path' => $path, 'mimeType' => $photo['mimeType']];
    }

    /** @param array{id: string, role: string} $actor */
    private function mayCall(array $actor, FamilyMember $member): bool
    {
        return $member->isActive && $member->uuid !== $actor['id'] && ($actor['role'] !== 'CHILD' || $member->role !== 'CHILD');
    }

    /** @param array{id: string, role: string} $actor @param array<string, array{callName: string|null, photoId: string|null}> $profiles @return array<string, mixed> */
    private function person(array $actor, FamilyMember $member, array $profiles): array
    {
        $profile = $profiles[$member->uuid] ?? ['callName' => null, 'photoId' => null];
        return [
            'id' => $member->uuid,
            'name' => $actor['role'] === 'CHILD' ? ($profile['callName'] ?? $member->name) : $member->name,
            'callName' => $profile['callName'],
            'color' => $member->color,
            'isChild' => $member->role === 'CHILD',
            'photoId' => $profile['photoId'],
        ];
    }

    private function assertExists(string $memberId): void
    {
        if ($this->members->find($memberId) === null) { throw $this->unknown(); }
    }

    private function unknown(): AppException { return new AppException('NOT_FOUND', 'Diese Person kannst du nicht anrufen.', 404); }
}
