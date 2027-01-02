<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\HouseholdClock;
use FamilyHub\Repositories\FamilyMemberRepository;
use FamilyHub\Repositories\PlannerRepository;

/** „Wer ist wo?“ (Spec 33 §5): Der einzelne Tag schlägt den Stundenplan, der Stundenplan schlägt die übliche Woche. */
final class PlannerPlaceService
{
    private const PLACES = ['WORK', 'HOME', 'KITA', 'NAP', 'HOLIDAY', 'SICK'];
    /** An Feiertagen ist dort zu. */
    private const CLOSED_ON_HOLIDAYS = ['WORK', 'KITA'];

    public function __construct(private PlannerRepository $planner, private FamilyMemberRepository $members) {}

    /**
     * @param list<string> $dates Die sieben Tage der Woche
     * @param list<array<string, mixed>> $lessons
     * @param list<string> $publicHolidays @param list<string> $schoolHolidays
     * @return list<array{memberId: string, date: string, place: string, until: string|null, source: string}>
     */
    public function week(array $dates, array $lessons, array $publicHolidays, array $schoolHolidays): array
    {
        $usual = $this->planner->usualPlaces();
        $days = $this->planner->placesBetween($dates[0], $dates[6]);
        $school = $this->schoolEnds($lessons);
        $result = [];
        foreach ($this->members->all() as $member) {
            if (!$member->isActive) { continue; }
            foreach ($dates as $date) {
                $weekday = HouseholdClock::weekday($date);
                $public = in_array($date, $publicHolidays, true);
                $entry = ['memberId' => $member->uuid, 'date' => $date, 'until' => null];
                $end = $school[$member->uuid][$weekday] ?? null;
                $place = $usual[$member->uuid][$weekday] ?? null;
                if (array_key_exists($date, $days[$member->uuid] ?? [])) {
                    if ($days[$member->uuid][$date] !== null) { $result[] = $entry + ['place' => $days[$member->uuid][$date], 'source' => 'DAY']; }
                } elseif ($end !== null && !$public && !in_array($date, $schoolHolidays, true)) {
                    $result[] = array_replace($entry, ['until' => $end, 'place' => 'SCHOOL', 'source' => 'SCHOOL']);
                } elseif ($place !== null && !($public && in_array($place, self::CLOSED_ON_HOLIDAYS, true))) {
                    $result[] = $entry + ['place' => $place, 'source' => 'USUAL'];
                }
            }
        }
        return $result;
    }

    /** @param array<string, mixed> $input */
    public function set(array $input): void
    {
        $memberId = (string) ($input['memberId'] ?? '');
        $date = (string) ($input['date'] ?? '');
        $place = $input['place'] ?? null;
        $member = $this->members->find($memberId);
        if ($member === null || !$member->isActive) { throw new AppException('VALIDATION_ERROR', 'Dieses Familienprofil ist nicht verfügbar.', 422); }
        if (!HouseholdClock::isDate($date)) { throw new AppException('VALIDATION_ERROR', 'Der Tag ist ungültig.', 422); }
        if ($place !== null && !in_array($place, self::PLACES, true)) { throw new AppException('VALIDATION_ERROR', 'Diesen Ort gibt es nicht.', 422); }
        if (($input['weekly'] ?? false) === true) {
            // „Werktags Arbeit“ auf einmal: Ohne Angabe gilt nur der angetippte Wochentag.
            $weekdays = is_array($input['weekdays'] ?? null) ? array_intersect(range(1, 7), $input['weekdays']) : [HouseholdClock::weekday($date)];
            foreach ($weekdays as $weekday) {
                $this->planner->setUsualPlace($memberId, $weekday, $place);
                $this->planner->clearPlaceOn($memberId, HouseholdClock::addDays(HouseholdClock::monday($date), $weekday - 1));
            }
            return;
        }
        $this->planner->setPlaceOn($memberId, $date, $place);
    }

    /** Schulschluss je Kind und Wochentag. @param list<array<string, mixed>> $lessons @return array<string, array<int, string>> */
    private function schoolEnds(array $lessons): array
    {
        $ends = [];
        foreach ($lessons as $lesson) {
            $memberId = (string) $lesson['member']['id']; $weekday = (int) $lesson['weekday'];
            $ends[$memberId][$weekday] = max($ends[$memberId][$weekday] ?? '', substr((string) $lesson['endsAt'], 0, 5));
        }
        return $ends;
    }
}
