<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\HouseholdClock;
use FamilyHub\Repositories\TaskRepository;

/** Magnete wie „Müll rausbringen“ sind echte Aufgaben mit Fälligkeit. Sie haben eine Person und keine Uhrzeit. */
final class PlannerTaskService
{
    public function __construct(private TaskService $tasks, private TaskRepository $repository) {}

    /** @param array{icon: string, group: string, title: string} $face @param array<string, mixed> $input */
    public function pin(array $face, string $date, array $input): void
    {
        $this->tasks->create($this->fields($face, $input) + ['dueDate' => $date, 'repeatDays' => ($input['weekly'] ?? false) === true ? [HouseholdClock::weekday($date)] : []]);
    }

    /** @param array{icon: string, group: string, title: string} $face @param array<string, mixed> $input */
    public function change(string $uuid, array $face, string $from, string $date, array $input): void
    {
        $weekly = ($input['weekly'] ?? false) === true;
        $this->tasks->update($uuid, $this->fields($face, $input) + $this->shifted($uuid, $from, $date, $weekly));
    }

    /** Eine wiederkehrende Aufgabe wechselt dabei ihren Wochentag. @param array<string, mixed> $input */
    public function move(string $uuid, string $from, string $date, array $input): void
    {
        $this->tasks->update($uuid, ['dayPart' => $input['dayPart'] ?? 'AFTERNOON'] + $this->shifted($uuid, $from, $date, null));
    }

    public function remove(string $uuid): void { $this->tasks->delete($uuid); }

    /** @param array<string, mixed> $input @return array<string, mixed> */
    private function fields(array $face, array $input): array
    {
        $members = is_array($input['memberIds'] ?? null) ? array_values($input['memberIds']) : [];
        return ['title' => $face['title'], 'icon' => $face['icon'], 'dayPart' => $input['dayPart'] ?? 'AFTERNOON', 'assignedMemberId' => $members[0] ?? null];
    }

    /** @return array{dueDate: string, repeatDays: list<int>} */
    private function shifted(string $uuid, string $from, string $date, ?bool $weekly): array
    {
        $task = $this->repository->find($uuid) ?? throw new AppException('NOT_FOUND', 'Diesen Magneten gibt es nicht mehr.', 404);
        $others = array_diff($task->repeatDays, [HouseholdClock::weekday($from)]);
        $repeats = $weekly ?? $task->repeatDays !== [];
        return [
            'dueDate' => $repeats ? HouseholdClock::addDays($task->dueDate ?? $from, HouseholdClock::daysBetween($from, $date)) : $date,
            'repeatDays' => $repeats ? array_values(array_unique(array_merge($others, [HouseholdClock::weekday($date)]))) : [],
        ];
    }
}
