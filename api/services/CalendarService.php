<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use DateTimeImmutable;
use DateTimeZone;
use FamilyHub\Core\AppException;
use FamilyHub\Core\HouseholdClock;
use FamilyHub\Models\Calendar;
use FamilyHub\Models\CalendarEvent;
use FamilyHub\Repositories\CalendarRepository;
use FamilyHub\Repositories\CalendarSourceRepository;
use FamilyHub\Repositories\FamilyMemberRepository;

final class CalendarService
{
    private const ALLOWED_REMINDER_OFFSETS = [0, 15, 30, 60, 120, 1440];

    public function __construct(
        private CalendarRepository $repository,
        private CalendarSourceRepository $sourceRepository,
        private CalendarSourceService $sourceService,
        private GoogleCalendarService $googleService,
        private FamilyMemberRepository $familyRepository,
        private CalendarRecurrenceExpander $recurrenceExpander,
        private BirthdayEventFactory $birthdayFactory,
        private ?HolidayService $holidayService = null
    ) {}

    /** @return list<array<string, mixed>> */
    public function calendars(): array
    {
        return array_merge(
            array_map(static fn (Calendar $calendar): array => $calendar->toArray(), $this->repository->allCalendars()),
            $this->sourceRepository->activeCalendars(),
            $this->googleService->calendars()
        );
    }

    /** Am Wandbildschirm (`$wall`) bleiben Überraschungen eingepackt, egal wer dort angemeldet ist. @return list<array<string, mixed>> */
    public function events(string $from, string $to, ?array $actor = null, bool $wall = false): array
    {
        $fromDate = $this->dateTime($from, 'Der Beginn des Zeitraums ist ungültig.');
        $toDate = $this->dateTime($to, 'Das Ende des Zeitraums ist ungültig.');
        if ($toDate <= $fromDate || $toDate->getTimestamp() - $fromDate->getTimestamp() > 370 * 86400) {
            throw new AppException('VALIDATION_ERROR', 'Der Kalenderzeitraum muss positiv und höchstens 370 Tage lang sein.', 422);
        }
        $this->sourceService->synchronizeStale();
        $this->googleService->synchronizeStale();
        $this->holidayService?->synchronizeStale();
        $fromUtc = $this->utc($fromDate);
        $toUtc = $this->utc($toDate);
        $localEvents = [];
        foreach ($this->repository->eventsBetween($fromUtc, $toUtc) as $event) {
            array_push($localEvents, ...$this->recurrenceExpander->expand($event, $fromDate, $toDate));
        }
        $events = array_merge(
            $localEvents,
            $this->birthdayFactory->between($this->familyRepository->all(), $fromDate, $toDate),
            $this->sourceRepository->eventsBetween($fromUtc, $toUtc),
            $this->googleService->eventsBetween($fromUtc, $toUtc)
        );
        usort($events, static fn (array $a, array $b): int => [$a['startsAt'], $a['endsAt'], $a['title']] <=> [$b['startsAt'], $b['endsAt'], $b['title']]);
        return array_map(static fn (array $event): array => CalendarPrivacy::present($event, $actor, $wall), $events);
    }

    /**
     * @param array<string, mixed> $input @param array{id: string, name: string, color: string, role: string} $actor
     * @param array{event: string, date: string}|null $instead Der neue Termin ersetzt diesen einen Tag einer Serie.
     */
    public function create(array $input, array $actor, ?array $instead = null): array
    {
        $calendarId = trim((string) ($input['calendarId'] ?? ''));
        $calendar = $this->repository->findCalendar($calendarId);
        if ($calendar === null) {
            return $this->googleService->createEvent($input);
        }
        $now = gmdate('c');
        return $this->repository->createEvent($this->validate($input) + [
            'uuid' => $this->uuid(),
            'created_by_member_uuid' => $actor['id'],
            'created_at' => $now,
            'updated_at' => $now,
        ], $this->memberIds($input, null, $calendar, $actor['id']), $instead)->toArray();
    }

    /** @param array<string, mixed> $input @param array{id: string, role: string} $actor */
    public function update(string $uuid, array $input, array $actor): array
    {
        $existing = $this->repository->findEvent($uuid);
        if ($existing === null) {
            return $this->googleService->updateEvent($uuid, $input);
        }
        CalendarPrivacy::assertCanModify($existing->toArray(), $actor);
        $data = $this->validate($input, $existing);
        $calendar = $this->repository->findCalendar((string) $data['calendar_uuid']);
        if ($calendar === null) { throw new AppException('VALIDATION_ERROR', 'Der ausgewählte Kalender wurde nicht gefunden.', 422); }
        return $this->repository->updateEvent($uuid, $data + ['updated_at' => gmdate('c')], $this->memberIds($input, $existing, $calendar, $existing->createdByMemberId))->toArray();
    }

    /** @param array{id: string, role: string} $actor */
    public function delete(string $uuid, array $actor): void
    {
        $existing = $this->repository->findEvent($uuid);
        if ($existing === null) { $this->googleService->deleteEvent($uuid); return; }
        CalendarPrivacy::assertCanModify($existing->toArray(), $actor);
        $this->repository->softDeleteEvent($uuid);
    }

    /** Eine Serie fällt an einem Tag aus, mit `$skipped = false` findet sie wieder statt. @param array{id: string, role: string} $actor */
    public function skipDay(string $uuid, string $date, array $actor, bool $skipped = true): void
    {
        $event = $this->repository->findEvent($uuid) ?? throw new AppException('NOT_FOUND', 'Diesen Termin gibt es nicht mehr.', 404);
        CalendarPrivacy::assertCanModify($event->toArray(), $actor);
        if ($event->recurrenceFrequency === null || !HouseholdClock::isDate($date)) {
            throw new AppException('VALIDATION_ERROR', 'Nur einzelne Tage einer Wiederholung können ausfallen.', 422);
        }
        if ($skipped) { $this->repository->skip($uuid, $date); } else { $this->repository->unskip($uuid, $date); }
    }

    /** @param array<string, mixed> $input */
    private function validate(array $input, ?CalendarEvent $existing = null): array
    {
        $title = array_key_exists('title', $input) ? trim((string) $input['title']) : ($existing?->title ?? '');
        if (mb_strlen($title) < 2 || mb_strlen($title) > 140) {
            throw new AppException('VALIDATION_ERROR', 'Der Titel muss zwischen 2 und 140 Zeichen lang sein.', 422);
        }

        $calendarId = array_key_exists('calendarId', $input) ? trim((string) $input['calendarId']) : ($existing?->calendarId ?? '');
        if ($calendarId === '' || $this->repository->findCalendar($calendarId) === null) {
            throw new AppException('VALIDATION_ERROR', 'Der ausgewählte Kalender wurde nicht gefunden.', 422);
        }

        $description = array_key_exists('description', $input) ? trim((string) $input['description']) : ($existing?->description ?? null);
        $description = $description === '' ? null : $description;
        if ($description !== null && mb_strlen($description) > 2_000) {
            throw new AppException('VALIDATION_ERROR', 'Die Beschreibung darf höchstens 2000 Zeichen lang sein.', 422);
        }

        $location = array_key_exists('location', $input) ? trim((string) $input['location']) : ($existing?->location ?? null);
        $location = $location === '' ? null : $location;
        if ($location !== null && mb_strlen($location) > 160) {
            throw new AppException('VALIDATION_ERROR', 'Der Ort darf höchstens 160 Zeichen lang sein.', 422);
        }

        $startsAt = $this->dateTime((string) ($input['startsAt'] ?? $existing?->startsAt ?? ''), 'Der Terminbeginn ist ungültig.');
        $endsAt = $this->dateTime((string) ($input['endsAt'] ?? $existing?->endsAt ?? ''), 'Das Terminende ist ungültig.');
        if ($endsAt <= $startsAt) {
            throw new AppException('VALIDATION_ERROR', 'Das Terminende muss nach dem Beginn liegen.', 422);
        }
        if ($endsAt->getTimestamp() - $startsAt->getTimestamp() > 366 * 86400) {
            throw new AppException('VALIDATION_ERROR', 'Ein einzelner Termin darf höchstens 366 Tage dauern.', 422);
        }

        $allDay = array_key_exists('allDay', $input)
            ? filter_var($input['allDay'], FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE)
            : ($existing?->allDay ?? false);
        if ($allDay === null) {
            throw new AppException('VALIDATION_ERROR', 'Die Ganztags-Einstellung ist ungültig.', 422);
        }

        $isPrivate = array_key_exists('isPrivate', $input)
            ? filter_var($input['isPrivate'], FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE)
            : ($existing?->isPrivate ?? false);
        if ($isPrivate === null) {
            throw new AppException('VALIDATION_ERROR', 'Die Privat-Einstellung ist ungültig.', 422);
        }

        $frequency = array_key_exists('recurrenceFrequency', $input)
            ? strtoupper(trim((string) $input['recurrenceFrequency']))
            : ($existing?->recurrenceFrequency ?? '');
        $frequency = $frequency === '' || $frequency === 'NONE' ? null : $frequency;
        if ($frequency !== null && !in_array($frequency, ['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'], true)) {
            throw new AppException('VALIDATION_ERROR', 'Die Wiederholung ist ungültig.', 422);
        }

        $interval = array_key_exists('recurrenceInterval', $input)
            ? filter_var($input['recurrenceInterval'], FILTER_VALIDATE_INT)
            : ($existing?->recurrenceInterval ?? 1);
        if ($interval === false || $interval < 1 || $interval > 12) {
            throw new AppException('VALIDATION_ERROR', 'Das Wiederholungsintervall muss zwischen 1 und 12 liegen.', 422);
        }

        $until = array_key_exists('recurrenceUntil', $input)
            ? trim((string) ($input['recurrenceUntil'] ?? ''))
            : ($existing?->recurrenceUntil ?? null);
        $until = $frequency === null || $until === '' ? null : $until;
        if ($until !== null) {
            $untilDate = DateTimeImmutable::createFromFormat('!Y-m-d', $until);
            if ($untilDate === false || $untilDate->format('Y-m-d') !== $until || $until < $startsAt->format('Y-m-d')) {
                throw new AppException('VALIDATION_ERROR', 'Das Ende der Wiederholung ist ungültig.', 422);
            }
        }

        $weekdays = $existing?->recurrenceWeekdays ?? [];
        if (array_key_exists('recurrenceWeekdays', $input)) {
            if (!is_array($input['recurrenceWeekdays'])) {
                throw new AppException('VALIDATION_ERROR', 'Die Wochentage der Wiederholung sind ungültig.', 422);
            }
            $weekdays = [];
            foreach ($input['recurrenceWeekdays'] as $day) {
                $validatedDay = filter_var($day, FILTER_VALIDATE_INT);
                if ($validatedDay === false || $validatedDay < 1 || $validatedDay > 7) {
                    throw new AppException('VALIDATION_ERROR', 'Die Wochentage der Wiederholung sind ungültig.', 422);
                }
                $weekdays[] = $validatedDay;
            }
            $weekdays = array_values(array_unique($weekdays));
            sort($weekdays);
        }
        if ($frequency === 'WEEKLY' && $weekdays === []) {
            if (array_key_exists('recurrenceWeekdays', $input)) {
                throw new AppException('VALIDATION_ERROR', 'Wähle mindestens einen Wochentag für die Wiederholung.', 422);
            }
            $weekdays = [(int) $startsAt->format('N')];
        }
        if ($frequency !== 'WEEKLY') {
            $weekdays = [];
        }

        $reminderOffsets = $existing?->reminderOffsets ?? [120];
        if (array_key_exists('reminderOffsets', $input)) {
            if (!is_array($input['reminderOffsets']) || count($input['reminderOffsets']) > count(self::ALLOWED_REMINDER_OFFSETS)) {
                throw new AppException('VALIDATION_ERROR', 'Die Erinnerungszeiten sind ungültig.', 422);
            }
            $reminderOffsets = [];
            foreach ($input['reminderOffsets'] as $offset) {
                $validatedOffset = filter_var($offset, FILTER_VALIDATE_INT);
                if ($validatedOffset === false || !in_array($validatedOffset, self::ALLOWED_REMINDER_OFFSETS, true)) {
                    throw new AppException('VALIDATION_ERROR', 'Die Erinnerungszeiten sind ungültig.', 422);
                }
                $reminderOffsets[] = $validatedOffset;
            }
            $reminderOffsets = array_values(array_unique($reminderOffsets));
            rsort($reminderOffsets);
        }
        $boardSound = array_key_exists('boardSound', $input)
            ? filter_var($input['boardSound'], FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE)
            : ($existing?->boardSound ?? false);
        if ($boardSound === null) {
            throw new AppException('VALIDATION_ERROR', 'Die Board-Ton-Einstellung ist ungültig.', 422);
        }
        if ($reminderOffsets === []) { $boardSound = false; }

        return [
            'calendar_uuid' => $calendarId,
            'title' => $title,
            'description' => $description,
            'location' => $location,
            'starts_at' => $this->utc($startsAt),
            'ends_at' => $this->utc($endsAt),
            'all_day' => $allDay ? 1 : 0,
            'is_private' => $isPrivate ? 1 : 0,
            'recurrence_frequency' => $frequency,
            'recurrence_interval' => $frequency === null ? 1 : $interval,
            'recurrence_until' => $until,
            'recurrence_weekdays_json' => json_encode($weekdays, JSON_THROW_ON_ERROR),
            'reminder_offsets_json' => json_encode($reminderOffsets, JSON_THROW_ON_ERROR),
            'board_sound' => $boardSound ? 1 : 0,
        ] + $this->magnet($input, $existing, $title, $allDay);
    }

    /**
     * Bild und Tagesabschnitt für den Wochenplaner. Bekommt ein Termin im Kalender einen neuen Titel, passt das alte Bild nicht mehr.
     * @param array<string, mixed> $input @return array<string, mixed>
     */
    private function magnet(array $input, ?CalendarEvent $existing, string $title, bool $allDay): array
    {
        $known = $existing?->title === $title ? $existing : null;
        $surprise = array_key_exists('isSurprise', $input) ? $input['isSurprise'] === true : ($existing?->isSurprise ?? false);
        $dayPart = array_key_exists('dayPart', $input) ? MagnetFields::dayPart($input['dayPart']) : $existing?->dayPart;
        return [
            'icon' => array_key_exists('icon', $input) ? MagnetFields::icon($input['icon']) : $known?->icon,
            'card_group' => array_key_exists('group', $input) ? MagnetFields::group($input['group']) : $known?->cardGroup,
            // Mit Uhrzeit ergibt sich der Abschnitt von selbst.
            'day_part' => $allDay ? $dayPart : null,
            'is_surprise' => $surprise ? 1 : 0,
        ];
    }

    /** @param array<string, mixed> $input @return list<string> */
    private function memberIds(array $input, ?CalendarEvent $existing, Calendar $calendar, string $fallbackMemberId): array
    {
        if (!array_key_exists('memberIds', $input)) {
            $existingIds = $existing === null ? [] : array_values(array_map(static fn (array $member): string => $member['id'], $existing->members));
            if ($existingIds !== []) { return $existingIds; }
            return [$calendar->ownerMemberId ?? $fallbackMemberId];
        }
        if (!is_array($input['memberIds'])) { throw new AppException('VALIDATION_ERROR', 'Die Familienprofile sind ungültig.', 422); }
        $ids = array_values(array_unique(array_map(static fn (mixed $id): string => trim((string) $id), $input['memberIds'])));
        if ($ids === [] || count($ids) > 12 || in_array('', $ids, true)) {
            throw new AppException('VALIDATION_ERROR', 'Wähle zwischen einem und zwölf Familienprofilen.', 422);
        }
        foreach ($ids as $id) {
            $member = $this->familyRepository->find($id);
            if ($member === null || !$member->isActive) { throw new AppException('VALIDATION_ERROR', 'Ein ausgewähltes Familienprofil ist nicht verfügbar.', 422); }
        }
        return $ids;
    }

    private function dateTime(string $value, string $message): DateTimeImmutable
    {
        if (strlen($value) > 40 || preg_match('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,6})?)?(?:Z|[+-]\d{2}:\d{2})$/', $value) !== 1) {
            throw new AppException('VALIDATION_ERROR', $message, 422);
        }
        try {
            return new DateTimeImmutable($value);
        } catch (\Throwable) {
            throw new AppException('VALIDATION_ERROR', $message, 422);
        }
    }

    private function utc(DateTimeImmutable $date): string
    {
        return $date->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d\TH:i:s\Z');
    }

    private function uuid(): string
    {
        $bytes = random_bytes(16);
        $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40);
        $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80);
        $hex = bin2hex($bytes);
        return sprintf('%s-%s-%s-%s-%s', substr($hex, 0, 8), substr($hex, 8, 4), substr($hex, 12, 4), substr($hex, 16, 4), substr($hex, 20));
    }
}
