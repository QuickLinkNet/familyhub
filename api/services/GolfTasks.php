<?php
declare(strict_types=1);

namespace FamilyHub\Services;

/**
 * Tagesaufgaben und Erfolge beim Golf. Beides zählt nur mit, was beim Spielen ohnehin passiert. Wer einen Tag nicht
 * spielt, verliert nichts: es gibt keine Serien.
 */
final class GolfTasks
{
    /** Diese Werte merken sich das Beste, alle anderen zählen zusammen. */
    private const BEST = ['long', 'putt', 'combo'];
    /** Je Tag eine Aufgabe aus jeder Gruppe. [Kennung, Wert, Ziel, Text] */
    private const DAILY = [
        [
            ['holes', 'holes', 3, 'Spiel drei Bahnen zu Ende'],
            ['perfect', 'perfect', 3, 'Triff dreimal perfekt'],
            ['boosts', 'boosts', 2, 'Schlag zweimal mit Turbo oder Spezialschlag'],
            ['combo', 'combo', 2, 'Triff zweimal hintereinander perfekt'],
        ],
        [
            ['par', 'par', 1, 'Schaff eine Bahn mit Par oder besser'],
            ['close', 'close', 1, 'Komm bei „Nah ran“ unter 10 Meter an die Fahne'],
            ['putt', 'putt', 4, 'Versenk einen Putt aus 4 Metern'],
            ['long', 'long', 180, 'Schlag einen Ball 180 Meter weit'],
            ['feats', 'feats', 1, 'Schaff ein Kunststück'],
        ],
        [
            ['riesenmuehle', 'riesenmuehle', 1, 'Schaff die Riesenmühle'],
            ['ballonkueste', 'ballonkueste', 1, 'Schaff die Ballonküste'],
            ['muehlenbucht', 'muehlenbucht', 1, 'Schaff die Mühlenbucht'],
        ],
    ];
    public const DAILY_COINS = 25;
    /** Einmalig. [Kennung, Name, Wert, Ziel, Text, Münzen] */
    private const EARNED = [
        ['first', 'Erste Bahn', 'holes', 1, 'Spiel eine Bahn zu Ende', 20],
        ['island', 'Inselrunde', 'island', 3, 'Schaff alle drei Bahnen', 60],
        ['birdie', 'Unter Par', 'birdie', 1, 'Schaff eine Bahn unter Par', 50],
        ['ace', 'Hole-in-one', 'ace', 1, 'Triff vom Abschlag direkt ins Loch', 100],
        ['spot', 'Punktlandung', 'spot', 1, 'Komm bei „Nah ran“ unter 2 Meter', 50],
        ['putt', 'Ruhige Hand', 'putt', 10, 'Versenk einen Putt aus 10 Metern', 40],
        ['long', 'Weitschlag', 'long', 240, 'Schlag einen Ball 240 Meter weit', 40],
        ['knock', 'Abgeprallt', 'knocks', 1, 'Triff ein bewegtes Hindernis', 20],
        ['gold', 'Goldhand', 'perfect', 50, 'Triff 50-mal perfekt', 60],
        ['combo', 'Goldener Lauf', 'combo', 3, 'Triff dreimal hintereinander perfekt', 60],
        ['ice', 'Eiskalt', 'ice', 1, 'Rutsch mit dem Eisschuss übers Wasser', 40],
        ['turbo', 'Turbo-Fan', 'boosts', 25, 'Schlag 25-mal mit Turbo oder Spezialschlag', 40],
        ['feats', 'Kunstschütze', 'feats', 10, 'Schaff zehn Kunststücke', 60],
        ['direct', 'Aus der Ferne', 'direct', 1, 'Loch ohne Putter ein', 80],
        ['bare', 'Eigener Kopf', 'bare', 3, 'Schaff drei Bahnen ohne Zielhilfe', 60],
        ['master', 'Meisterlich', 'master', 1, 'Bleib ohne Zielhilfe unter Par', 80],
        ['family', 'Familienrunde', 'together', 5, 'Spiel fünf Runden mit anderen', 60],
        ['regular', 'Stammgast', 'holes', 50, 'Spiel 50 Bahnen zu Ende', 80],
    ];

    /** Die drei Aufgaben für diesen Tag, für alle in der Familie dieselben. @return list<array{0: string, 1: string, 2: int, 3: string}> */
    private static function of(string $day): array
    {
        $number = intdiv((int) strtotime($day . ' 00:00:00 UTC'), 86_400);
        return array_map(static fn (array $group): array => $group[$number % count($group)], self::DAILY);
    }

    /** @param array<string, int> $counts @param array<string, int> $more @return array<string, int> */
    public static function add(array $counts, array $more): array
    {
        foreach ($more as $key => $value) {
            $old = $counts[$key] ?? 0;
            $counts[$key] = in_array($key, self::BEST, true) ? max($old, $value) : $old + $value;
        }
        return $counts;
    }

    /** @param array<string, int> $today @param list<string> $done @return list<array{id: string, text: string, have: int, goal: int, coins: int, done: bool}> */
    public static function daily(string $day, array $today, array $done): array
    {
        return array_map(static fn (array $task): array => [
            'id' => $task[0], 'text' => $task[3], 'have' => min($task[2], $today[$task[1]] ?? 0), 'goal' => $task[2],
            'coins' => self::DAILY_COINS, 'done' => in_array($task[0], $done, true),
        ], self::of($day));
    }

    /** @param array<string, int> $stats @param list<string> $done @return list<array{id: string, name: string, text: string, have: int, goal: int, coins: int, done: bool}> */
    public static function earned(array $stats, array $done): array
    {
        $stats['island'] = count(array_filter(array_keys(GolfHoles::HOLES), static fn (string $hole): bool => ($stats[$hole] ?? 0) > 0));
        return array_map(static fn (array $entry): array => [
            'id' => $entry[0], 'name' => $entry[1], 'text' => $entry[4], 'have' => min($entry[3], $stats[$entry[2]] ?? 0), 'goal' => $entry[3],
            'coins' => $entry[5], 'done' => in_array($entry[0], $done, true),
        ], self::EARNED);
    }
}
