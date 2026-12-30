<?php
declare(strict_types=1);

namespace FamilyHub\Services;

/** Kunststücke beim Golf. Das Gerät erkennt sie am Flug (model/feats.ts), der Server kennt Namen und Münzen und lässt nur Mögliches zu. */
final class GolfFeats
{
    /** [Name, Münzen]. Das Hole-in-one bezahlt schon die Bahn selbst. */
    public const FEATS = [
        'ace' => ['Volltreffer', 50],
        'back' => ['Zurück ins Loch', 40],
        'chip' => ['Direkt eingelocht', 30],
        'monster' => ['Riesenputt', 25],
        'bank' => ['Über Bande', 15],
        'sand' => ['Sandkünstler', 15],
        'close' => ['Haarscharf', 10],
        'putt' => ['Langer Putt', 10],
    ];
    /** Damit fällt der Ball ins Loch, das geht je Bahn nur einmal. */
    private const LAST = ['ace', 'back', 'chip', 'monster', 'putt'];
    /** Vom Abschlag, vom Fairway oder zurückgerollt: ohne Putter eingelocht. */
    private const DIRECT = ['ace', 'back', 'chip'];

    /** Geprüfte Zahl je Kunststück, `null` bei Unsinn. Ältere Geräte melden keine. @return array<string, int>|null */
    public static function read(mixed $feats, int $strokes, bool $holed): ?array
    {
        if (!is_array($feats)) { return null; }
        foreach ($feats as $id => $count) { if (!isset(self::FEATS[$id]) || !is_int($count) || $count < 1) { return null; } }
        $last = self::sum($feats, self::LAST);
        $possible = array_sum($feats) <= $strokes && $last <= ($holed ? 1 : 0) && (!isset($feats['ace']) || $strokes === 1);
        return $possible ? $feats : null;
    }

    /** Was davon in die Erfolge zählt. @param array<string, int> $feats @return array{feats: int, direct: int} */
    public static function counts(array $feats): array
    {
        return ['feats' => (int) array_sum($feats), 'direct' => self::sum($feats, self::DIRECT)];
    }

    /** @param array<string, int> $feats @return list<array{text: string, coins: int}> */
    public static function rewards(array $feats): array
    {
        unset($feats['ace']);
        return array_map(static fn (string $id): array => ['text' => self::FEATS[$id][0], 'coins' => self::FEATS[$id][1] * $feats[$id]], array_keys($feats));
    }

    /** @param array<string, int> $feats @param list<string> $ids */
    private static function sum(array $feats, array $ids): int { return (int) array_sum(array_intersect_key($feats, array_flip($ids))); }
}
