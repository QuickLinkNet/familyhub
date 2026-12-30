<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\ArrayShape;
use FamilyHub\Repositories\FamilyMemberRepository;
use FamilyHub\Repositories\GameProgressRepository;

/** Spielstände je Person, damit sie auf jedem Gerät da sind. Geschafftes kann nur mehr werden. */
final class GameProgressService
{
    /** Spiele mit Spielstand und ihre Level. 0 steht für ein Spiel ohne Level. */
    public const LEVELS = ['sternhafen' => 60, 'wolkenwerft' => 18, 'zahlenfunken' => 0, 'golf' => 0];
    private const MAX_STATE_BYTES = 524_288;
    private const MAX_POINTS = 1_000_000_000;
    /** Zahlenfunken hat drei Rekorde und Herzen für 18 Felder. */
    private const MAX_RECORDS = 40;

    public function __construct(private GameProgressRepository $progress, private FamilyMemberRepository $members) {}

    /** @return array{solved: list<int>, best: object, state: string|null, savedAt: int} */
    public function show(string $memberId, string $game): array
    {
        $this->levelCount($game);
        $state = $this->progress->state($memberId, $game);
        return [
            'solved' => $this->progress->levels($memberId, $game),
            'best' => (object) $this->progress->records($memberId, $game),
            'state' => $state['state'] ?? null,
            'savedAt' => $state['savedAt'] ?? 0,
        ];
    }

    /** @param array<string, mixed> $input @return array{solved: list<int>, best: object, state: string|null, savedAt: int} */
    public function save(string $memberId, string $game, array $input): array
    {
        $levels = $this->readLevels($input['solved'] ?? [], $this->levelCount($game));
        $records = $this->readRecords($input['best'] ?? []);
        [$state, $savedAt] = $this->readState($input);
        $this->progress->together(function () use ($memberId, $game, $levels, $records, $state, $savedAt): void {
            $this->progress->addLevels($memberId, $game, $levels);
            $this->progress->raiseRecords($memberId, $game, $records);
            $this->progress->saveState($memberId, $game, $state, $savedAt);
        });
        return $this->show($memberId, $game);
    }

    /** Alle Spiele mit Leveln für die Eltern. @param array{id: string, role: string} $actor @return list<array{game: string, levels: int, solved: int, upTo: int}> */
    public function overview(array $actor, string $memberId): array
    {
        $this->assertManaged($actor, $memberId);
        $games = [];
        foreach (array_filter(self::LEVELS) as $game => $count) {
            $solved = $this->progress->levels($memberId, $game);
            $upTo = 0;
            while (in_array($upTo, $solved, true)) { $upTo++; }
            $games[] = ['game' => $game, 'levels' => $count, 'solved' => count($solved), 'upTo' => $upTo];
        }
        return $games;
    }

    /**
     * Trägt nach, was auf einem anderen Gerät schon geschafft war: alle Level bis einschließlich `upTo`.
     *
     * @param array{id: string, role: string} $actor @param array<string, mixed> $input
     * @return list<array{game: string, levels: int, solved: int, upTo: int}>
     */
    public function catchUp(array $actor, string $memberId, string $game, array $input): array
    {
        $count = $this->levelCount($game);
        $this->assertManaged($actor, $memberId);
        $upTo = $input['upTo'] ?? null;
        if (!is_int($upTo) || $upTo < 1 || $upTo > $count) { throw $this->invalid('Dieses Level gibt es nicht.'); }
        $this->progress->together(fn () => $this->progress->addLevels($memberId, $game, range(0, $upTo - 1)));
        return $this->overview($actor, $memberId);
    }

    /** @param array{id: string, role: string} $actor */
    private function assertManaged(array $actor, string $memberId): void
    {
        $member = $this->members->find($memberId) ?? throw new AppException('NOT_FOUND', 'Das Profil wurde nicht gefunden.', 404);
        FamilyMemberPolicy::assertMayManage($actor, $member->role);
    }

    private function levelCount(string $game): int
    {
        return self::LEVELS[$game] ?? throw new AppException('NOT_FOUND', 'Dieses Spiel gibt es nicht.', 404);
    }

    /** @return list<int> */
    private function readLevels(mixed $levels, int $count): array
    {
        if (!is_array($levels) || !ArrayShape::isList($levels) || count($levels) > $count) { throw $this->invalid('Die geschafften Level sind ungültig.'); }
        foreach ($levels as $level) {
            if (!is_int($level) || $level < 0 || $level >= $count) { throw $this->invalid('Die geschafften Level sind ungültig.'); }
        }
        return $levels;
    }

    /** @return array<string, int> */
    private function readRecords(mixed $records): array
    {
        if (!is_array($records) || count($records) > self::MAX_RECORDS) { throw $this->invalid('Die Rekorde sind ungültig.'); }
        foreach ($records as $name => $points) {
            if (preg_match('/^[a-z]{1,20}$/D', (string) $name) !== 1 || !is_int($points) || $points < 0 || $points > self::MAX_POINTS) { throw $this->invalid('Die Rekorde sind ungültig.'); }
        }
        return $records;
    }

    /** Eine vorgehende Uhr am Gerät darf spätere Stände nicht aussperren. @param array<string, mixed> $input @return array{string, int} */
    private function readState(array $input): array
    {
        $state = $input['state'] ?? null;
        $savedAt = $input['savedAt'] ?? null;
        if (!is_string($state) || strlen($state) > self::MAX_STATE_BYTES || !is_array(json_decode($state, true)) || !is_int($savedAt) || $savedAt < 0) {
            throw $this->invalid('Der Spielstand ist ungültig.');
        }
        return [$state, min($savedAt, (int) (microtime(true) * 1000))];
    }

    private function invalid(string $message): AppException { return new AppException('VALIDATION_ERROR', $message, 422); }
}
