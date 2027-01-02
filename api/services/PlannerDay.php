<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use DateTimeImmutable;
use DateTimeZone;
use FamilyHub\Core\HouseholdClock;

/** Wo ein Termin im Wochenplaner hängt: als Magnet an einem Tagesabschnitt oder als Band über ganze Tage. */
final class PlannerDay
{
    public function __construct(
        public string $first,
        public string $last,
        public ?string $time,
        public ?string $endTime,
        /** `null` heißt: ganzer Tag, also Band. */
        public ?string $part
    ) {}

    /** @param array<string, mixed> $event */
    public static function of(array $event, DateTimeZone $zone): self
    {
        $start = new DateTimeImmutable((string) $event['startsAt']);
        $end = new DateTimeImmutable((string) $event['endsAt']);
        if ((bool) $event['allDay']) {
            $first = self::wholeDay($start, $zone);
            return new self($first, max($first, HouseholdClock::addDays(self::wholeDay($end, $zone), -1)), null, null, $event['dayPart'] ?? null);
        }
        $from = $start->setTimezone($zone);
        $to = $end->setTimezone($zone);
        if ($end->getTimestamp() - $start->getTimestamp() >= 86400) {
            return new self($from->format('Y-m-d'), $to->modify('-1 second')->format('Y-m-d'), $from->format('H:i'), $to->format('H:i'), null);
        }
        return new self($from->format('Y-m-d'), $from->format('Y-m-d'), $from->format('H:i'), $to->format('H:i'), self::partOf((int) $from->format('G')));
    }

    public static function partOf(int $hour): string
    {
        return $hour < 12 ? 'MORNING' : ($hour < 18 ? 'AFTERNOON' : 'EVENING');
    }

    /** Eigene Termine beginnen um Mitternacht Ortszeit, Ferien und Geburtstage um Mitternacht Weltzeit. */
    private static function wholeDay(DateTimeImmutable $moment, DateTimeZone $zone): string
    {
        $utc = $moment->setTimezone(new DateTimeZone('UTC'));
        return ($utc->format('H:i') === '00:00' ? $utc : $moment->setTimezone($zone))->format('Y-m-d');
    }
}
