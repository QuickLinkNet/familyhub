<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use DateTimeImmutable;
use FamilyHub\Core\HouseholdClock;
use FamilyHub\Models\FamilyMember;
use FamilyHub\Models\Task;
use FamilyHub\Repositories\FamilyMemberRepository;
use FamilyHub\Repositories\HolidayRepository;
use FamilyHub\Repositories\PlannerRepository;
use FamilyHub\Repositories\TaskRepository;

/** „Unsere Woche“ (Spec 33): sammelt Termine, Aufgaben, Schule, Ferien und „Wer ist wo?“ für sieben Tage. */
final class PlannerWeekService
{
    public function __construct(
        private CalendarService $calendar,
        private TaskRepository $tasks,
        private SchoolService $school,
        private HolidayRepository $holidays,
        private FamilyMemberRepository $members,
        private PlannerRepository $planner,
        private PlannerPlaceService $places,
        private HouseholdClock $clock
    ) {}

    /** @param array{id: string, role: string} $actor @return array<string, mixed> */
    public function week(array $actor, string $date = '', bool $wall = false): array
    {
        $today = $this->clock->today();
        $start = HouseholdClock::monday(HouseholdClock::isDate($date) ? $date : $today);
        $dates = array_map(static fn (int $offset): string => HouseholdClock::addDays($start, $offset), range(0, 6));
        $zone = $this->clock->zone();
        // An der Wand liest jeder Besuch mit: Private Termine bleiben dort auch für Eltern verdeckt.
        $events = $this->calendar->events(
            (new DateTimeImmutable($dates[0], $zone))->format(DATE_ATOM),
            (new DateTimeImmutable($dates[6], $zone))->modify('+1 day')->format(DATE_ATOM),
            $wall ? null : $actor,
            $wall
        );
        $school = $this->school->board($dates[0], $dates[6]);
        [$magnets, $ribbons] = $this->sort($events, $dates);
        $magnets = array_merge($magnets, $this->tasks($dates), $this->homework($school['items'], $dates));
        usort($magnets, static fn (array $a, array $b): int => [$a['date'], $a['kind'] === 'SCHOOL', $a['time'] ?? '99:99', $a['title']] <=> [$b['date'], $b['kind'] === 'SCHOOL', $b['time'] ?? '99:99', $b['title']]);
        $active = array_values(array_filter($this->members->all(), static fn (FamilyMember $member): bool => $member->isActive));
        usort($active, static fn (FamilyMember $a, FamilyMember $b): int => ($a->role === 'CHILD') <=> ($b->role === 'CHILD'));
        return [
            'today' => $today,
            'weekStart' => $start,
            'people' => array_map(static fn (FamilyMember $member): array => ['id' => $member->uuid, 'name' => $member->name, 'color' => $member->color, 'role' => $member->role], $active),
            'magnets' => $magnets,
            'ribbons' => $ribbons,
            'places' => $this->places->week($dates, $school['lessons'], $this->covered($ribbons, 'PUBLIC', $dates), $this->covered($ribbons, 'SCHOOL_HOLIDAY', $dates)),
            'ownMagnets' => $wall ? [] : $this->planner->magnets(),
        ];
    }

    /** @param list<array<string, mixed>> $events @param list<string> $dates @return array{list<array<string, mixed>>, list<array<string, mixed>>} */
    private function sort(array $events, array $dates): array
    {
        $settings = $this->holidays->settings();
        $kinds = [$settings['public_source_uuid'] ?? '-' => 'PUBLIC', $settings['school_source_uuid'] ?? '-' => 'SCHOOL_HOLIDAY'];
        $magnets = []; $ribbons = [];
        foreach ($events as $event) {
            $day = PlannerDay::of($event, $this->clock->zone());
            if ($day->last < $dates[0] || $day->first > $dates[6]) { continue; }
            $source = (string) ($event['source'] ?? 'LOCAL');
            // Verdeckt sind fremde private Termine und, an der Wand, Überraschungen.
            $hidden = ($event['masked'] ?? false) === true || ($source === 'LOCAL' && $event['editable'] === false);
            $item = [
                'id' => $event['id'], 'ref' => $event['seriesId'] ?? $event['id'],
                'kind' => $source === 'BIRTHDAY' ? 'BIRTHDAY' : ($kinds[$event['calendar']['id']] ?? 'EVENT'),
                'date' => $day->first, 'dayPart' => $day->part, 'time' => $day->time, 'endTime' => $day->endTime,
                'title' => $event['title'], 'icon' => $event['icon'] ?? null, 'group' => $event['group'] ?? null, 'location' => $event['location'],
                'repeat' => ($event['seriesId'] ?? null) === null ? null : $event['recurrence']['frequency'],
                'surprise' => (bool) ($event['isSurprise'] ?? false), 'private' => (bool) ($event['isPrivate'] ?? false), 'done' => false,
                'hidden' => $hidden, 'editable' => $source === 'LOCAL' && !$hidden,
                'memberIds' => array_column($event['members'] ?? [], 'id'),
            ];
            if ($day->part === null) { $ribbons[] = $item + ['until' => $day->last]; } else { $magnets[] = $item; }
        }
        return [$magnets, $ribbons];
    }

    /** Aufgaben aus dem Kasten. Eine wiederkehrende steht auch an den nächsten Tagen, an denen sie dran ist. @param list<string> $dates @return list<array<string, mixed>> */
    private function tasks(array $dates): array
    {
        $magnets = [];
        foreach ($this->tasks->onPlanner($dates[0], $dates[6]) as $task) {
            foreach ($dates as $date) {
                $due = $date === $task->dueDate;
                $later = $task->status === 'OPEN' && $date > $task->dueDate && in_array(HouseholdClock::weekday($date), $task->repeatDays, true);
                if ($due || $later) { $magnets[] = $this->task($task, $date); }
            }
        }
        return $magnets;
    }

    /** @return array<string, mixed> */
    private function task(Task $task, string $date): array
    {
        return $this->extra('TASK', $task->uuid, $date, $task->title, (string) $task->dayPart, $task->assignedMemberId === null ? [] : [$task->assignedMemberId], [
            'icon' => $task->icon, 'group' => 'aufgaben', 'repeat' => $task->repeatDays === [] ? null : 'WEEKLY',
            'done' => $task->status !== 'OPEN', 'editable' => $task->status === 'OPEN',
        ]);
    }

    /** Offene Hausaufgaben und Tests, je Kind und Tag ein Magnet. @param list<array<string, mixed>> $items @param list<string> $dates @return list<array<string, mixed>> */
    private function homework(array $items, array $dates): array
    {
        $groups = [];
        foreach ($items as $item) {
            if ($item['completedAt'] !== null || !in_array($item['dueDate'], $dates, true)) { continue; }
            $groups[$item['dueDate'] . '|' . $item['member']['id'] . '|' . $item['itemType']][] = $item;
        }
        $magnets = [];
        foreach ($groups as $key => $group) {
            $test = $group[0]['itemType'] === 'TEST';
            $subjects = implode(', ', array_unique(array_column($group, 'subject')));
            $magnets[] = $this->extra('SCHOOL', 'school:' . $key, $group[0]['dueDate'], ($test ? 'Test ' : 'Hausaufgabe ') . $subjects, 'MORNING', [$group[0]['member']['id']], ['icon' => $test ? '📝' : '✏️', 'group' => 'alltag']);
        }
        return $magnets;
    }

    /** @param list<string> $memberIds @param array<string, mixed> $more @return array<string, mixed> */
    private function extra(string $kind, string $ref, string $date, string $title, string $part, array $memberIds, array $more): array
    {
        return array_replace([
            'id' => $ref . '::' . $date, 'ref' => $ref, 'kind' => $kind, 'date' => $date, 'dayPart' => $part, 'time' => null, 'endTime' => null,
            'title' => $title, 'icon' => null, 'group' => null, 'location' => null, 'repeat' => null,
            'surprise' => false, 'private' => false, 'hidden' => false, 'done' => false, 'editable' => false, 'memberIds' => $memberIds,
        ], $more);
    }

    /** @param list<array<string, mixed>> $ribbons @param list<string> $dates @return list<string> */
    private function covered(array $ribbons, string $kind, array $dates): array
    {
        $spans = array_filter($ribbons, static fn (array $ribbon): bool => $ribbon['kind'] === $kind);
        return array_values(array_filter($dates, static function (string $date) use ($spans): bool {
            foreach ($spans as $span) { if ($date >= $span['date'] && $date <= $span['until']) { return true; } }
            return false;
        }));
    }
}
