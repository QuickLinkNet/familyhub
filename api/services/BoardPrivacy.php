<?php
declare(strict_types=1);

namespace FamilyHub\Services;

/**
 * Datenschutz an der Tafel (Spec 23 §12.4).
 *
 * Vertrauliche Karten wie „Töpfchen benutzen“ sehen nur Eltern und das betroffene Kind.
 * Auf dem Wandbildschirm erscheinen sie nie, auch nicht für Eltern: Dort liest jeder Besuch mit.
 */
final class BoardPrivacy
{
    /** Im Sternenbuch lesen alle mit. Dort steht für vertrauliche Karten nur das. */
    public const NEUTRAL_REASON = 'Magnet auf der Tafel';

    private const PRIVATE_KEYS = ['nacht-durchschlafen', 'allein-zur-toilette', 'toepfchen-benutzen', 'bett-bleibt-trocken'];

    /** Diese Katalogkarten sind immer vertraulich, egal was der Client schickt. */
    public static function isAlwaysPrivate(?string $cardKey): bool
    {
        return $cardKey !== null && in_array($cardKey, self::PRIVATE_KEYS, true);
    }

    /**
     * @param list<array<string, mixed>> $cards
     * @param array{id: string, role: string} $actor
     * @return list<array<string, mixed>>
     */
    public static function cards(array $cards, array $actor, bool $wall): array
    {
        $visible = [];
        foreach ($cards as $card) {
            if ($card['isPrivate']) {
                if ($wall) { continue; }
                if (!self::isAdult($actor)) {
                    $card['members'] = array_values(array_filter($card['members'], static fn (array $member): bool => $member['memberId'] === $actor['id']));
                    if ($card['members'] === []) { continue; }
                }
            }
            $visible[] = $card;
        }
        return $visible;
    }

    /**
     * Magnete folgen ihrer Karte; bei vertraulichen Karten sieht ein Kind nur die eigenen.
     * @param list<array{cardId: string, memberId: string, date: string}> $marks
     * @param list<array<string, mixed>> $visibleCards
     * @param array{id: string, role: string} $actor
     * @return list<array{cardId: string, memberId: string, date: string}>
     */
    public static function marks(array $marks, array $visibleCards, array $actor): array
    {
        $private = [];
        foreach ($visibleCards as $card) { $private[$card['id']] = $card['isPrivate']; }
        return array_values(array_filter($marks, static fn (array $mark): bool => isset($private[$mark['cardId']])
            && (!$private[$mark['cardId']] || self::isAdult($actor) || $mark['memberId'] === $actor['id'])));
    }

    /** @param array{role: string} $actor */
    public static function isAdult(array $actor): bool { return in_array($actor['role'], ['ADMIN', 'PARENT'], true); }
}
