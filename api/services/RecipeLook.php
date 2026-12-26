<?php
declare(strict_types=1);

namespace FamilyHub\Services;

/** Kategorie, Symbol und Farbe eines gefangenen Rezepts. Nur ein Vorschlag, im Regal änderbar. */
final class RecipeLook
{
    private const CATEGORIES = [
        'SOUP' => 'suppe|eintopf|bouillon', 'SALAD' => 'salat', 'DRINK' => 'getränk|drink|cocktail|smoothie|limonade', 'DESSERT' => 'dessert|nachtisch|nachspeise|süßspeise|eis$|pudding|tiramisu|panna cotta|mousse|crumble',
        'BAKING' => 'kuchen|torte|gebäck|backen|muffin|plätzchen|kekse|brot$|brötchen', 'BREAKFAST' => 'frühstück|brunch|müsli', 'SNACK' => 'snack|vorspeise|fingerfood|beilage|dip',
    ];
    private const ICONS = [
        '🍕' => 'pizza|flammkuchen', '🥘' => 'lasagne|auflauf|gratin|paella|pfanne', '🍝' => 'nudel|pasta|spaghetti|penne|carbonara|bolognese|spätzle', '🥞' => 'pfannkuchen|pancake|crêpe|waffel|omelett', '🌮' => 'taco|wrap|burrito|fajita|quesadilla|döner',
        '🍛' => 'curry|reis|risotto', '🍣' => 'sushi|bowl', '🧁' => 'kuchen|torte|muffin|plätzchen|keks|cupcake|brownie|tiramisu|pudding|dessert', '🥪' => 'sandwich|toast|burger|brot', '🍲' => 'suppe|eintopf|chili|gulasch', '🥗' => 'salat',
    ];
    private const COLORS = ['SOUP' => '#D4AD55', 'SALAD' => '#6F9A7E', 'DRINK' => '#6C8AB8', 'DESSERT' => '#D98A8A', 'BAKING' => '#D4AD55', 'BREAKFAST' => '#D4AD55', 'SNACK' => '#5F9A9A', 'MAIN' => '#C98B6B'];

    /** @return array{category: string, icon: string, color: string} */
    public function for(string $title, string $category = ''): array
    {
        $kind = $this->match(self::CATEGORIES, $category) ?? $this->match(self::CATEGORIES, $title) ?? 'MAIN';
        return ['category' => $kind, 'icon' => $this->match(self::ICONS, $title) ?? '🍽️', 'color' => self::COLORS[$kind]];
    }

    /** @param array<string, string> $patterns */
    private function match(array $patterns, string $text): ?string
    {
        foreach ($patterns as $result => $pattern) { if (preg_match('/' . $pattern . '/iu', $text) === 1) { return (string) $result; } }
        return null;
    }
}
