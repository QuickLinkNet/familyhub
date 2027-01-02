<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use DateTimeImmutable;
use DateTimeZone;
use FamilyHub\Repositories\RewardRequestRepository;
use FamilyHub\Repositories\TaskRepository;

final class ReminderService
{
    public function __construct(
        private CalendarService $calendar,
        private TaskService $tasks,
        private RoutineService $routines,
        private SchoolService $school,
        private TaskRepository $taskRepository,
        private ReminderPlanner $planner,
        private ?RewardRequestRepository $rewardRequests = null,
        private ?CinemaReminders $cinema = null,
        private ?MealPollReminders $mealPoll = null
    ) {}

    /** @param array{id: string, name: string, color: string, role: string} $actor @return array<string, mixed> */
    public function overview(array $actor, bool $wall = false): array
    {
        $timezone = $this->timezone();
        $now = new DateTimeImmutable('now', $timezone);
        $today = $now->format('Y-m-d');

        return $this->planner->build(
            $actor,
            $this->calendar->events($this->iso($now->modify('-6 hours')), $this->iso($now->modify('+36 hours')), $actor, $wall),
            $this->tasks->list(),
            $this->routines->overview(),
            $this->school->board($today, $now->modify('+3 days')->format('Y-m-d')),
            $now,
            in_array($actor['role'], ['ADMIN', 'PARENT'], true) ? ($this->rewardRequests?->pending() ?? []) : [],
            array_merge($this->mealPoll?->pending($actor) ?? [], $this->cinema?->pending($actor) ?? [])
        );
    }

    private function timezone(): DateTimeZone
    {
        try { return new DateTimeZone($this->taskRepository->householdTimezone()); }
        catch (\Throwable) { return new DateTimeZone('Europe/Berlin'); }
    }

    private function iso(DateTimeImmutable $date): string
    {
        return $date->format('Y-m-d\TH:i:sP');
    }
}
