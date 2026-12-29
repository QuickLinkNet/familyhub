<?php
declare(strict_types=1);

namespace FamilyHub\Services;

/**
 * Die Golfbahnen, soweit der Server sie kennen muss. Die Zeilen kommen aus src/features/games/golf/model/holes/ und
 * werden von scripts/golf-server.test.ts verglichen (scripts/golfServerLines.mjs schreibt sie).
 */
final class GolfHoles
{
    public const MODES = ['stroke', 'near'];
    /** Danach wird der Ball aufgehoben (LIMIT in model/legs.ts). */
    public const LIMIT = 10;
    /** So viele Meter zählen Wasser, Wald und alles, was weiter weg liegt (OUT in model/stroke.ts). */
    public const OUT = 40;
    /** `area`: Rechteck der Bahn, x von/bis, z von/bis. `near`: feste Plätze für „Nah ran“. */
    public const HOLES = [
        'riesenmuehle' => ['number' => 1, 'name' => 'Riesenmühle', 'par' => 3, 'pin' => [11, -134], 'area' => [-190, 190, -276, 104], 'near' => [[26, -76], [12, -40], [0, 0]]],
        'ballonkueste' => ['number' => 2, 'name' => 'Ballonküste', 'par' => 5, 'pin' => [66, -354], 'area' => [-280, 240, -445, 75], 'near' => [[32, -302], [0, -276], [-64, -226]]],
        'muehlenbucht' => ['number' => 3, 'name' => 'Mühlenbucht', 'par' => 4, 'pin' => [25, -190], 'area' => [-220, 220, -340, 100], 'near' => [[-18, -160], [-46, -128], [0, 0]]],
    ];

    /** Eine einzelne Bahn oder alle, jeweils in ihrer Reihenfolge. */
    public static function playable(mixed $holes): bool
    {
        return is_array($holes) && ($holes === array_keys(self::HOLES) || (count($holes) === 1 && is_string($holes[0] ?? null) && isset(self::HOLES[$holes[0]])));
    }

    /**
     * Abschnitte einer Runde wie `legsOf` in model/legs.ts.
     *
     * @param list<string> $holes @return list<array{hole: string, x: int|float, z: int|float, limit: int}>
     */
    public static function legs(string $mode, array $holes): array
    {
        $leg = static fn (string $hole, array $spot, int $limit): array => ['hole' => $hole, 'x' => $spot[0], 'z' => $spot[1], 'limit' => $limit];
        if ($mode === 'stroke') { return array_map(static fn (string $hole): array => $leg($hole, [0, 0], self::LIMIT), $holes); }
        if (count($holes) === 1) { return array_map(static fn (array $spot): array => $leg($holes[0], $spot, 1), self::HOLES[$holes[0]]['near']); }
        return array_map(static fn (string $hole): array => $leg($hole, self::HOLES[$hole]['near'][0], 1), $holes);
    }

    /** @param list<string> $holes */
    public static function text(string $mode, array $holes): string
    {
        $text = 'Alle drei Bahnen';
        if (count($holes) === 1) { ['number' => $number, 'name' => $name] = self::HOLES[$holes[0]]; $text = "Bahn {$number}, {$name}"; }
        return $mode === 'near' ? "Nah ran: {$text}" : $text;
    }
}
