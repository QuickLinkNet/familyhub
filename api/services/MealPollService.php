<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use DateTimeImmutable;
use FamilyHub\Core\AppException;
use FamilyHub\Models\FamilyMember;
use FamilyHub\Repositories\FamilyMemberRepository;
use FamilyHub\Repositories\MealPollRepository;
use FamilyHub\Repositories\MealRepository;
use FamilyHub\Repositories\ShoppingRepository;

/** Was essen wir? Alle wischen am eigenen Gerät. Wer was mag, bleibt geheim, bis der Treffer feststeht. */
final class MealPollService
{
    private const HOURS = 24;

    public function __construct(
        private MealPollRepository $polls, private MealRepository $recipes, private FamilyMemberRepository $members,
        private ShoppingRepository $shopping, private MealService $meals, private PantryService $pantry
    ) {}

    /** @param array{id: string} $actor @return array<string, mixed>|null */
    public function current(array $actor): ?array
    {
        $poll = $this->open();
        if ($poll === null) { return null; }
        $votes = $this->polls->votes($poll['id']); $people = $this->people(); $standing = $this->standing($poll, $votes, $people);
        $mine = array_values(array_filter($votes, static fn (array $vote): bool => $vote['memberId'] === $actor['id']));
        $liked = static fn (string $recipeId): array => array_column(array_filter($votes, static fn (array $vote): bool => $vote['recipeId'] === $recipeId && $vote['wants']), 'memberId');
        $decided = $poll['winnerId'] !== null;
        return array_diff_key($poll, ['counted' => 0]) + [
            'votes' => array_map(static fn (array $vote): array => ['recipeId' => $vote['recipeId'], 'wants' => $vote['wants']], $mine),
            'swiped' => array_map(static fn (string $id): array => ['memberId' => $id, 'count' => $standing['swiped'][$id]], $people),
            'over' => $standing['over'], 'tie' => $decided || !$standing['over'] ? [] : $standing['leaders'],
            'fans' => $decided ? $liked($poll['winnerId']) : [],
            'runnersUp' => $decided ? array_slice(array_values(array_filter(array_map(static fn (string $id): array => ['recipeId' => $id, 'votes' => $standing['likes'][$id]], array_keys($standing['likes'])), static fn (array $entry): bool => $entry['votes'] > 0 && $entry['recipeId'] !== $poll['winnerId'])), 0, 3) : [],
        ];
    }

    /** @param array<string, mixed> $input @param array{id: string} $actor */
    public function start(array $input, array $actor): void
    {
        $date = is_string($input['date'] ?? null) ? $input['date'] : ''; $mealType = (string) ($input['mealType'] ?? ''); $listId = $input['listId'] ?? null;
        $parsed = DateTimeImmutable::createFromFormat('!Y-m-d', $date); $today = date('Y-m-d');
        if ($parsed === false || $parsed->format('Y-m-d') !== $date || $date < date('Y-m-d', strtotime('-1 day')) || $date > date('Y-m-d', strtotime('+31 days')) || !in_array($mealType, ['BREAKFAST', 'LUNCH', 'DINNER'], true)
            || ($listId !== null && (!is_string($listId) || $this->shopping->findList($listId) === null))) {
            throw new AppException('VALIDATION_ERROR', 'Mahlzeit oder Einkaufsliste ist ungültig.', 422);
        }
        $plan = $this->recipes->planner($date, $date);
        if (in_array($mealType, array_column($plan['entries'], 'mealType'), true)) { throw new AppException('CONFLICT', 'Für diese Mahlzeit ist schon etwas geplant.', 409); }
        $cards = MealPollDeck::build($plan['recipes'], $this->polls->lastPlanned($today), $mealType, $today);
        if (count($cards) < 2) { throw new AppException('MEAL_POLL_NO_CARDS', 'Dafür passen noch zu wenige Rezepte. Fangt erst ein paar neue.', 422); }
        $this->polls->start($date, $mealType, $cards, $listId, $actor['id']);
    }

    /** @param array<string, mixed> $input @param array{id: string} $actor */
    public function vote(array $input, array $actor): void
    {
        $poll = $this->requireOpen($input); $recipeId = (string) ($input['recipeId'] ?? '');
        if (!in_array($recipeId, $poll['cards'], true) || !is_bool($input['wants'] ?? null)) { throw new AppException('VALIDATION_ERROR', 'Diese Karte gehört nicht zur Abstimmung.', 422); }
        if ($poll['winnerId'] !== null || $poll['counted']) { return; }
        $this->polls->vote($poll['id'], $recipeId, $actor['id'], $input['wants']);
        $standing = $this->standing($poll, $this->polls->votes($poll['id']), $people = $this->people());
        if ($standing['likes'][$recipeId] >= count($people)) { $this->decide($poll, $recipeId); }
        elseif ($standing['over'] && count($standing['leaders']) === 1) { $this->decide($poll, $standing['leaders'][0]); }
    }

    /** „Auszählen“: Danach zählt keine Stimme mehr. @param array<string, mixed> $input */
    public function count(array $input): void
    {
        $poll = $this->requireOpen($input);
        if ($poll['winnerId'] !== null) { return; }
        $this->polls->count($poll['id']);
        $leaders = $this->standing(['counted' => true] + $poll, $this->polls->votes($poll['id']), $this->people())['leaders'];
        if (count($leaders) === 1) { $this->decide($poll, $leaders[0]); }
    }

    /** Bei Gleichstand entscheidet ein Elternteil. @param array<string, mixed> $input */
    public function choose(array $input): void
    {
        $poll = $this->requireOpen($input); $recipeId = (string) ($input['recipeId'] ?? '');
        $standing = $this->standing($poll, $this->polls->votes($poll['id']), $this->people());
        if (!$standing['over'] || !in_array($recipeId, $standing['leaders'] ?: $poll['cards'], true)) { throw new AppException('VALIDATION_ERROR', 'Dieses Rezept steht nicht zur Wahl.', 422); }
        if ($poll['winnerId'] === null) { $this->decide($poll, $recipeId); }
    }

    public function close(): void
    {
        $poll = $this->open();
        if ($poll !== null) { $this->polls->close($poll['id']); }
    }

    /** Die offene Abstimmung. Gelöschte Rezepte fallen aus dem Stapel. @return array<string, mixed>|null */
    public function open(): ?array
    {
        $poll = $this->polls->open(gmdate('c', time() - self::HOURS * 3600));
        if ($poll === null) { return null; }
        $poll['cards'] = array_values(array_filter($poll['cards'], fn (string $id): bool => $this->recipes->findRecipe($id) !== null));
        return $poll;
    }

    /** @param array<string, mixed> $poll */
    public function isFinished(array $poll, string $memberId): bool
    {
        return $poll['counted'] || ($this->standing($poll, $this->polls->votes($poll['id']), [$memberId])['swiped'][$memberId] >= count($poll['cards']));
    }

    /** @param array<string, mixed> $poll */
    private function decide(array $poll, string $recipeId): void
    {
        if (!$this->polls->decide($poll['id'], $recipeId)) { return; }
        $recipe = $this->recipes->findRecipe($recipeId) ?? []; $starter = ['id' => $poll['startedBy']];
        $planned = !in_array($poll['mealType'], array_column($this->recipes->planner($poll['date'], $poll['date'])['entries'], 'mealType'), true);
        if ($planned) { $this->meals->plan(['date' => $poll['date'], 'mealType' => $poll['mealType'], 'recipeId' => $recipeId], $starter); }
        $marked = $poll['listId'] === null ? [] : $this->pantry->mark($recipe['ingredients'] ?? []);
        $wanted = array_column(array_filter($marked, static fn (array $ingredient): bool => !$ingredient['atHome']), 'id');
        $added = $wanted === [] ? 0 : $this->meals->addToShopping($recipeId, ['listId' => $poll['listId'], 'ingredientIds' => $wanted], $starter)['addedCount'];
        $this->polls->saveOutcome($poll['id'], $planned, $added, array_values(array_column(array_filter($marked, static fn (array $ingredient): bool => $ingredient['atHome']), 'name')));
    }

    /** @param array<string, mixed> $poll @param list<array<string, mixed>> $votes @param list<string> $people @return array{likes: array<string, int>, swiped: array<string, int>, over: bool, leaders: list<string>} */
    private function standing(array $poll, array $votes, array $people): array
    {
        $likes = array_fill_keys($poll['cards'], 0); $swiped = array_fill_keys($people, 0);
        foreach ($votes as $vote) {
            if (!isset($likes[$vote['recipeId']], $swiped[$vote['memberId']])) { continue; }
            $swiped[$vote['memberId']]++; $likes[$vote['recipeId']] += $vote['wants'] ? 1 : 0;
        }
        arsort($likes);
        $most = $likes === [] ? 0 : max($likes);
        return [
            'likes' => $likes, 'swiped' => $swiped, 'over' => $poll['counted'] || ($swiped !== [] && min($swiped) >= count($poll['cards'])),
            'leaders' => $most === 0 ? [] : array_keys($likes, $most, true),
        ];
    }

    /** @return list<string> */
    private function people(): array
    {
        return array_values(array_map(static fn (FamilyMember $member): string => $member->uuid, array_filter($this->members->all(), static fn (FamilyMember $member): bool => $member->isActive)));
    }

    /** @param array<string, mixed> $input @return array<string, mixed> */
    private function requireOpen(array $input): array
    {
        $poll = $this->open();
        if ($poll === null || ($input['pollId'] ?? '') !== $poll['id']) { throw new AppException('MEAL_POLL_OVER', 'Diese Abstimmung ist schon vorbei.', 409); }
        return $poll;
    }
}
