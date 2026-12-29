<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Repositories\FamilyMemberRepository;
use FamilyHub\Repositories\GameUnlockRepository;

/**
 * Manche Spiele müssen sich Kinder erst verdienen: Sie bleiben gesperrt, bis die Eltern sie für das einzelne Kind
 * freischalten. Erwachsene dürfen immer spielen.
 */
final class GameAccessService
{
    /** Gesperrt, bis freigeschaltet (im Frontend: `earnedGames` in src/features/games/access/earnedGames.ts). */
    public const EARNED = ['golf'];

    public function __construct(private GameUnlockRepository $unlocks, private FamilyMemberRepository $members) {}

    /** Spiele zum Verdienen, die diese Person spielen darf. @param array{id: string, role: string} $actor @return list<string> */
    public function openFor(array $actor): array
    {
        return $actor['role'] === 'CHILD' ? array_values(array_intersect(self::EARNED, $this->unlocks->of($actor['id']))) : self::EARNED;
    }

    /** @param array{id: string, role: string} $actor */
    public function assertMayPlay(array $actor, string $game): void
    {
        if (in_array($game, self::EARNED, true) && !in_array($game, $this->openFor($actor), true)) {
            throw new AppException('GAME_LOCKED', 'Dieses Spiel musst du dir erst verdienen.', 403);
        }
    }

    /** Für die Eltern. @param array{id: string, role: string} $actor @return list<string> */
    public function unlocked(array $actor, string $memberId): array
    {
        $this->assertChild($actor, $memberId);
        return array_values(array_intersect(self::EARNED, $this->unlocks->of($memberId)));
    }

    /** @param array{id: string, role: string} $actor @param array<string, mixed> $input @return list<string> */
    public function change(array $actor, string $memberId, string $game, array $input): array
    {
        $this->assertChild($actor, $memberId);
        if (!in_array($game, self::EARNED, true)) { throw new AppException('NOT_FOUND', 'Dieses Spiel ist für alle frei.', 404); }
        if (!is_bool($input['unlocked'] ?? null)) { throw new AppException('VALIDATION_ERROR', 'Freischalten oder sperren?', 422); }
        $this->unlocks->set($memberId, $game, $input['unlocked']);
        return $this->unlocked($actor, $memberId);
    }

    /** @param array{id: string, role: string} $actor */
    private function assertChild(array $actor, string $memberId): void
    {
        $member = $this->members->find($memberId) ?? throw new AppException('NOT_FOUND', 'Das Profil wurde nicht gefunden.', 404);
        FamilyMemberPolicy::assertMayManage($actor, $member->role);
        if ($member->role !== 'CHILD') { throw new AppException('VALIDATION_ERROR', 'Erwachsene dürfen immer spielen.', 422); }
    }
}
