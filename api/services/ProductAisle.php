<?php
declare(strict_types=1);

namespace FamilyHub\Services;

/** Findet zu den Kategorien der Produktdatenbank den Bereich im Laden. Das erste passende Regal gewinnt. */
final class ProductAisle
{
    private const AISLES = [
        'FROZEN' => 'frozen|ice-creams', 'DRINKS' => 'beverages-and-beverages-preparations$|^en:beverages$|waters|juices|sodas|beers|wines|coffees-drinks|soft-drinks', 'BAKERY' => 'breads|^en:toasts|rolls$|croissants',
        'DAIRY' => 'dairies|milks|cheeses|yogurts|butters$|eggs|creams$|margarines|plant-based-milk|tofu', 'MEAT' => 'meats|sausages|hams|fishes|seafood|poultry',
        'PRODUCE' => '^en:fresh-|^en:fruits$|^en:vegetables$|^en:potatoes$|salads$',
    ];
    /** Trockenes, Eingelegtes und Aufstriche stehen im Vorratsregal, auch wenn Obst, Fisch oder Milch drin ist. */
    private const SHELF_STABLE = 'canned|dried|spreads|jams|sauces|snacks|pastas|cereals|condiments|soups|chocolates|coffees$|teas$|preserves';
    private const TYPES = ['beauty' => 'HYGIENE', 'product' => 'HOUSEHOLD', 'petfood' => 'OTHER'];

    /** @param list<string> $tags */
    public static function for(array $tags, string $type): string
    {
        if (isset(self::TYPES[$type])) { return self::TYPES[$type]; }
        $has = static fn (string $pattern): bool => array_filter($tags, static fn (string $tag): bool => preg_match('/' . $pattern . '/', $tag) === 1) !== [];
        if ($has(self::AISLES['FROZEN'])) { return 'FROZEN'; }
        if ($has(self::SHELF_STABLE)) { return 'PANTRY'; }
        foreach (self::AISLES as $aisle => $pattern) { if ($has($pattern)) { return $aisle; } }
        return 'PANTRY';
    }
}
