<?php
declare(strict_types=1);

namespace FamilyHub\Services;

/**
 * Der Golfladen: was es gibt und was es kostet. Namen und Bilder kennt das Spiel (golfer/wardrobe.ts, model/items.ts),
 * dort müssen dieselben Kennungen stehen. Kleidung, Schwünge, Siegerposen und Tierchen sind nur fürs Auge, nichts hier
 * hängt vom Zufall ab.
 */
final class GolfCatalog
{
    public const SLOTS = ['hat', 'outfit', 'trail', 'swing', 'joy', 'pet'];
    /** Helfer für einen Schlag. */
    public const ITEMS = ['saft', 'windstille', 'zielwasser', 'klee'];
    private const ITEM_PRICES = ['saft' => 20, 'windstille' => 25, 'zielwasser' => 25, 'klee' => 20];
    /** Kennung => [Platz, Preis] */
    public const PIECES = [
        'strohhut' => ['hat', 80],
        'partyhut' => ['hat', 120],
        'hasenohren' => ['hat', 160],
        'krone' => ['hat', 400],
        'erdbeere' => ['outfit', 120],
        'ozean' => ['outfit', 120],
        'sonnenaufgang' => ['outfit', 180],
        'nachthimmel' => ['outfit', 240],
        'feuer' => ['trail', 150],
        'eis' => ['trail', 150],
        'bluete' => ['trail', 200],
        'sternenstaub' => ['trail', 250],
        'laessig' => ['swing', 150],
        'donner' => ['swing', 250],
        'wirbel' => ['swing', 350],
        'verbeugung' => ['joy', 100],
        'flieger' => ['joy', 150],
        'disco' => ['joy', 200],
        'gitarre' => ['joy', 300],
        'krabbe' => ['pet', 200],
        'fuchs' => ['pet', 250],
        'pinguin' => ['pet', 300],
        'drache' => ['pet', 500],
    ];
    /** Zum Start liegt schon etwas im Beutel, damit alle gleich losprobieren können. */
    public const GIFT_COINS = 100;
    public const GIFT_ITEMS = ['saft' => 2, 'windstille' => 2, 'zielwasser' => 2, 'klee' => 2];

    /** @return list<array{id: string, price: int}> */
    public static function shop(): array
    {
        $shop = [];
        foreach (self::ITEM_PRICES as $id => $price) { $shop[] = ['id' => $id, 'price' => $price]; }
        foreach (self::PIECES as $id => [, $price]) { $shop[] = ['id' => $id, 'price' => $price]; }
        return $shop;
    }

    public static function price(string $id): ?int { return self::ITEM_PRICES[$id] ?? self::PIECES[$id][1] ?? null; }

    /** Nur Kleidung, die es gibt, und nur an ihrem Platz. @return array<string, string> */
    public static function wear(mixed $input): array
    {
        $wear = [];
        foreach (self::SLOTS as $slot) {
            $id = is_array($input) ? $input[$slot] ?? null : null;
            if (is_string($id) && (self::PIECES[$id][0] ?? null) === $slot) { $wear[$slot] = $id; }
        }
        return $wear;
    }
}
