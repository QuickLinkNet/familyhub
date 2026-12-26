<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Repositories\FamilyMemberRepository;

/** „Was essen wir?“ meldet sich bei allen, die noch nicht fertig gewischt haben. Auch bei den Kindern. */
final class MealPollReminders
{
    public function __construct(private MealPollService $polls, private FamilyMemberRepository $members) {}

    /** @param array{id: string} $actor @return list<array<string, mixed>> */
    public function pending(array $actor): array
    {
        $poll = $this->polls->open();
        if ($poll === null || $poll['winnerId'] !== null || $poll['startedBy'] === $actor['id'] || $this->polls->isFinished($poll, $actor['id'])) { return []; }
        $starter = $this->members->find($poll['startedBy']);
        return [[
            'type' => 'MEAL_POLL', 'id' => $poll['id'], 'title' => '🍽️ Was essen wir?', 'message' => 'Wisch mit und such aus', 'createdAt' => $poll['createdAt'], 'href' => '/meals/vote', 'label' => 'Mitwischen',
            'member' => $starter === null ? null : ['id' => $starter->uuid, 'name' => $starter->name, 'color' => $starter->color],
        ]];
    }
}
