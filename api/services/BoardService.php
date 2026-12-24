<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\HouseholdClock;
use FamilyHub\Repositories\BoardCardRepository;
use FamilyHub\Repositories\BoardMarkRepository;
use FamilyHub\Repositories\RewardRepository;

/**
 * Die Tafel (Spec 23 §12): Wochenraster aus Karten und Magneten.
 * Ein Magnet bringt Sterne. Abzug oder „verpasst“ gibt es nicht, ein leeres Feld bleibt einfach leer.
 */
final class BoardService
{
    public function __construct(
        private BoardCardRepository $cards,
        private BoardMarkRepository $marks,
        private MagnetService $magnets,
        private RewardRepository $rewards,
        private HouseholdClock $clock
    ) {}

    /** @param array{id: string, role: string} $actor @return array<string, mixed> */
    public function week(array $actor, string $date = '', bool $wall = false): array
    {
        $today = $this->clock->today();
        $current = HouseholdClock::monday($today);
        $from = HouseholdClock::isDate($date) ? min(HouseholdClock::monday($date), $current) : $current;
        $to = HouseholdClock::addDays($from, 6);
        $isCurrent = $from === $current;
        $cards = BoardPrivacy::cards($isCurrent ? $this->cards->onBoard() : $this->cards->markedBetween($from, $to), $actor, $wall);
        return [
            'today' => $today,
            'weekStart' => $from,
            'isCurrentWeek' => $isCurrent,
            'kids' => $this->magnets->kids(),
            'cards' => $cards,
            'marks' => BoardPrivacy::marks($this->marks->between($from, $to), $cards, $actor),
            'ownCards' => BoardPrivacy::isAdult($actor) && !$wall ? $this->cards->own() : [],
        ];
    }

    /** @param array<string, mixed> $input @param array{id: string, role: string} $actor @return array{points: int} */
    public function setMark(array $input, array $actor): array
    {
        [$cardId, $memberId, $date] = [(string) ($input['cardId'] ?? ''), (string) ($input['memberId'] ?? ''), (string) ($input['date'] ?? '')];
        $card = $this->markableCard($cardId, $memberId, $date, $actor);
        $member = array_column($card['members'], null, 'memberId')[$memberId] ?? null;
        if (!$card['onBoard'] || $member === null) {
            throw new AppException('NOT_ON_BOARD', 'Diese Karte hängt hier nicht an der Tafel.', 409);
        }
        if ($card['kind'] === 'TASK' && !in_array(HouseholdClock::weekday($date), $member['weekdays'], true)) {
            throw new AppException('NOT_SCHEDULED', 'An diesem Tag ist die Karte nicht dran.', 409);
        }
        $this->marks->set($cardId, $memberId, $date, $card['stars'], $card['isPrivate'] ? BoardPrivacy::NEUTRAL_REASON : $card['title'], $actor['id']);
        return ['points' => $this->rewards->balance($memberId)];
    }

    /** @param array{id: string, role: string} $actor @return array{points: int} */
    public function removeMark(string $cardId, string $memberId, string $date, array $actor): array
    {
        $this->markableCard($cardId, $memberId, $date, $actor);
        if ($this->marks->remove($cardId, $memberId, $date) === BoardMarkRepository::SPENT) {
            throw new AppException('STARS_SPENT', 'Diese Sterne sind schon eingelöst. Der Magnet bleibt.', 409);
        }
        return ['points' => $this->rewards->balance($memberId)];
    }

    /**
     * Kinder setzen nur eigene Magnete und nur für heute. Eltern setzen alle, auch für vergangene Tage dieser Woche.
     * @param array{id: string, role: string} $actor @return array<string, mixed>
     */
    private function markableCard(string $cardId, string $memberId, string $date, array $actor): array
    {
        $today = $this->clock->today();
        $adult = BoardPrivacy::isAdult($actor);
        if (!$adult && $memberId !== $actor['id']) {
            throw new AppException('FORBIDDEN', 'Du kannst nur deine eigenen Magnete setzen.', 403);
        }
        if (!HouseholdClock::isDate($date) || $date > $today || $date < ($adult ? HouseholdClock::monday($today) : $today)) {
            throw new AppException('DAY_CLOSED', $adult ? 'Magnete gehen nur in dieser Woche und nicht im Voraus.' : 'Du kannst nur für heute Magnete setzen.', 409);
        }
        $card = $this->cards->find($cardId) ?? throw new AppException('NOT_FOUND', 'Diese Karte gibt es nicht mehr.', 404);
        if (!$adult && $card['kind'] === 'RULE') {
            throw new AppException('FORBIDDEN', 'Diesen Magneten setzen deine Eltern.', 403);
        }
        return $card;
    }
}
