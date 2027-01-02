<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use DateTimeImmutable;
use FamilyHub\Core\AppException;
use FamilyHub\Core\HouseholdClock;
use FamilyHub\Models\CalendarEvent;
use FamilyHub\Repositories\CalendarRepository;

/** Magnete anheften, ändern, umhängen und abnehmen (Spec 33 §5). Gespeichert wird immer ein echter Termin oder eine echte Aufgabe. */
final class PlannerMagnetService
{
    public function __construct(
        private CalendarService $calendar,
        private CalendarRepository $events,
        private PlannerTaskService $tasks,
        private HouseholdClock $clock
    ) {}

    /** @param array<string, mixed> $input @param array{id: string, name: string, color: string, role: string} $actor */
    public function pin(array $input, array $actor): void
    {
        $date = self::date($input['date'] ?? null);
        $face = $this->face($input);
        if (($input['asTask'] ?? false) === true) { $this->tasks->pin($face, $date, $input); return; }
        $calendar = $this->events->allCalendars()[0] ?? throw new AppException('CONFLICT', 'Es gibt noch keinen Familienkalender.', 409);
        $this->calendar->create($face + $this->timing($input, $date) + [
            'calendarId' => $calendar->uuid,
            'memberIds' => $input['memberIds'] ?? [],
            'isSurprise' => ($input['surprise'] ?? false) === true,
        ] + (($input['weekly'] ?? false) === true ? self::weekly($date) : []), $actor);
    }

    /** `from` ist der Tag des angetippten Magneten, `date` der gewünschte. @param array<string, mixed> $input @param array{id: string, name: string, color: string, role: string} $actor */
    public function change(string $uuid, array $input, array $actor): void
    {
        [$from, $date] = [self::date($input['from'] ?? null), self::date($input['date'] ?? null)];
        $face = $this->face($input);
        $event = $this->events->findEvent($uuid);
        if ($event === null) { $this->tasks->change($uuid, $face, $from, $date, $input); return; }
        $changes = $face + ['memberIds' => $input['memberIds'] ?? [], 'isSurprise' => ($input['surprise'] ?? false) === true];
        $weekly = ($input['weekly'] ?? false) === true;
        if ($event->recurrenceFrequency === null) {
            $this->calendar->update($uuid, $changes + $this->timing($input, $date, $event) + ($weekly ? self::weekly($date) : []), $actor);
        } elseif ($weekly || $event->recurrenceFrequency !== 'WEEKLY') {
            $this->calendar->update($uuid, $changes + $this->shiftedSeries($event, $input, $from, $date), $actor);
        } else {
            $this->keepOnlyThisDay($event, $changes + $this->timing($input, $date, $event), $from, $actor);
        }
    }

    /** Zieht einen Magneten auf einen anderen Tag. Aus einer Serie wandert nur dieser eine Tag. @param array<string, mixed> $input @param array{id: string, name: string, color: string, role: string} $actor */
    public function move(string $uuid, array $input, array $actor): void
    {
        [$from, $date] = [self::date($input['from'] ?? null), self::date($input['date'] ?? null)];
        $event = $this->events->findEvent($uuid);
        if ($event === null) { $this->tasks->move($uuid, $from, $date, $input); return; }
        $timing = $this->timing(['time' => $event->allDay ? null : $this->local($event->startsAt)->format('H:i'), 'dayPart' => $input['dayPart'] ?? $event->dayPart], $date, $event);
        if ($event->recurrenceFrequency === null) { $this->calendar->update($uuid, $timing, $actor); return; }
        CalendarPrivacy::assertCanModify($event->toArray(), $actor);
        $this->calendar->create($timing + self::copy($event), $actor, ['event' => $uuid, 'date' => $from]);
    }

    /** „Nur diesen Tag“ oder mit `$always` diesen und alle folgenden. Vergangene Wochen bleiben stehen. @param array{id: string, name: string, color: string, role: string} $actor */
    public function remove(string $uuid, string $date, bool $always, array $actor): void
    {
        $event = $this->events->findEvent($uuid);
        if ($event === null) { $this->tasks->remove($uuid); return; }
        if ($event->recurrenceFrequency === null) { $this->calendar->delete($uuid, $actor); return; }
        $day = self::date($date);
        if (!$always) { $this->calendar->skipDay($uuid, $day, $actor); return; }
        if ($day <= $this->firstDay($event)) { $this->calendar->delete($uuid, $actor); return; }
        $this->calendar->update($uuid, ['recurrenceUntil' => HouseholdClock::addDays($day, -1)], $actor);
    }

    /** Aus „jede Woche“ wird ein einzelner Termin. Frühere Wochen behalten ihren Magneten. @param array<string, mixed> $changes @param array{id: string, name: string, color: string, role: string} $actor */
    private function keepOnlyThisDay(CalendarEvent $event, array $changes, string $from, array $actor): void
    {
        if ($from <= $this->firstDay($event)) {
            $this->calendar->update($event->uuid, $changes + ['recurrenceFrequency' => 'NONE'], $actor);
            return;
        }
        $this->calendar->update($event->uuid, ['recurrenceUntil' => HouseholdClock::addDays($from, -1)], $actor);
        $this->calendar->create($changes + self::copy($event), $actor);
    }

    /** Die ganze Serie wandert mit, zum Beispiel von montags auf dienstags. @param array<string, mixed> $input @return array<string, mixed> */
    private function shiftedSeries(CalendarEvent $event, array $input, string $from, string $date): array
    {
        $days = HouseholdClock::daysBetween($from, $date);
        $first = $this->firstDay($event);
        $shifted = HouseholdClock::addDays($first, $days);
        $series = $event->recurrenceUntil === null ? [] : ['recurrenceUntil' => HouseholdClock::addDays($event->recurrenceUntil, max(0, $days))];
        if ($event->recurrenceFrequency !== 'WEEKLY') { return $this->timing($input, $shifted, $event) + $series; }
        $others = array_diff($event->recurrenceWeekdays, [HouseholdClock::weekday($from)]);
        $weekdays = array_values(array_unique(array_merge($others, [HouseholdClock::weekday($date)])));
        // Hängt die Serie an mehreren Wochentagen, darf keiner davon vor ihrem Beginn verschwinden.
        return $this->timing($input, $others === [] ? $shifted : min($first, $shifted), $event) + $series + ['recurrenceWeekdays' => $weekdays];
    }

    /**
     * Uhrzeit oder Tagesabschnitt als Beginn und Ende. Ohne beides gilt der ganze Tag.
     * Erinnert wird nur mit Uhrzeit, sonst käme der Hinweis mitten in der Nacht.
     * @param array<string, mixed> $input @return array<string, mixed>
     */
    private function timing(array $input, string $date, ?CalendarEvent $known = null): array
    {
        $time = (string) ($input['time'] ?? '');
        if ($time !== '' && preg_match('/^(?:[01]\d|2[0-3]):[0-5]\d$/', $time) !== 1) { throw new AppException('VALIDATION_ERROR', 'Die Uhrzeit ist ungültig.', 422); }
        $part = $time === '' ? MagnetFields::dayPart($input['dayPart'] ?? null) : null;
        $start = new DateTimeImmutable($date . ' ' . ($time === '' ? '00:00' : $time), $this->clock->zone());
        $seconds = $known === null ? 0 : $this->local($known->endsAt)->getTimestamp() - $this->local($known->startsAt)->getTimestamp();
        $end = $time !== ''
            ? $start->modify('+' . ($known !== null && !$known->allDay ? $seconds : 3600) . ' seconds')
            : $start->modify('+' . ($part === null && $known !== null && $known->allDay ? max(1, (int) round($seconds / 86400)) : 1) . ' days');
        $timing = ['startsAt' => $start->format(DATE_ATOM), 'endsAt' => $end->format(DATE_ATOM), 'allDay' => $time === '', 'dayPart' => $part];
        // Eigene Erinnerungen bleiben, solange der Termin seine Uhrzeit behält.
        return $known !== null && $known->allDay === ($time === '') ? $timing : $timing + ['reminderOffsets' => $time === '' ? [] : [120]];
    }

    /** @param array<string, mixed> $input @return array{icon: string, group: string, title: string} */
    private function face(array $input): array
    {
        $icon = MagnetFields::icon($input['icon'] ?? null) ?? throw new AppException('VALIDATION_ERROR', 'Bitte wähle ein Bild für den Magneten.', 422);
        $group = MagnetFields::group($input['group'] ?? null) ?? throw new AppException('VALIDATION_ERROR', 'Bitte wähle eine Farbgruppe.', 422);
        return ['icon' => $icon, 'group' => $group, 'title' => trim((string) ($input['title'] ?? ''))];
    }

    /** @return array<string, mixed> */
    private static function copy(CalendarEvent $event): array
    {
        return [
            'calendarId' => $event->calendarId, 'title' => $event->title, 'icon' => $event->icon, 'group' => $event->cardGroup,
            'description' => $event->description, 'location' => $event->location, 'isPrivate' => $event->isPrivate, 'isSurprise' => $event->isSurprise,
            'memberIds' => array_column($event->members, 'id') ?: [$event->createdByMemberId], 'reminderOffsets' => $event->reminderOffsets, 'boardSound' => $event->boardSound,
        ];
    }

    /** @return array<string, mixed> */
    private static function weekly(string $date): array
    {
        return ['recurrenceFrequency' => 'WEEKLY', 'recurrenceInterval' => 1, 'recurrenceUntil' => null, 'recurrenceWeekdays' => [HouseholdClock::weekday($date)]];
    }

    private function firstDay(CalendarEvent $event): string { return $this->local($event->startsAt)->format('Y-m-d'); }

    private function local(string $moment): DateTimeImmutable { return (new DateTimeImmutable($moment))->setTimezone($this->clock->zone()); }

    private static function date(mixed $value): string
    {
        if (!is_string($value) || !HouseholdClock::isDate($value)) { throw new AppException('VALIDATION_ERROR', 'Der Tag ist ungültig.', 422); }
        return $value;
    }
}
