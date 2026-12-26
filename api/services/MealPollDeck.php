<?php
declare(strict_types=1);

namespace FamilyHub\Services;

/** Der Stapel zum Wischen: zuerst Neues, dann lange nicht Gekochtes. Was gerade erst dran war, bleibt weg. */
final class MealPollDeck
{
    public const CARDS = 12;
    private const REST_DAYS = 14;
    private const NOT_FOR_DINNER = ['BREAKFAST', 'BAKING', 'DESSERT', 'DRINK'];
    private const FOR_BREAKFAST = ['BREAKFAST', 'BAKING', 'SNACK', 'OTHER'];

    /** @param list<array<string, mixed>> $recipes @param array<string, string> $lastPlanned @return list<string> */
    public static function build(array $recipes, array $lastPlanned, string $mealType, string $today): array
    {
        $rested = date('Y-m-d', (int) strtotime($today . ' -' . self::REST_DAYS . ' days'));
        $fits = array_filter($recipes, static function (array $recipe) use ($lastPlanned, $mealType, $rested): bool {
            $suits = $mealType === 'BREAKFAST' ? in_array($recipe['category'], self::FOR_BREAKFAST, true) : !in_array($recipe['category'], self::NOT_FOR_DINNER, true);
            return $suits && ($lastPlanned[$recipe['id']] ?? '') < $rested;
        });
        usort($fits, static fn (array $left, array $right): int => [$lastPlanned[$left['id']] ?? '', $right['createdAt']] <=> [$lastPlanned[$right['id']] ?? '', $left['createdAt']]);
        return array_slice(array_column($fits, 'id'), 0, self::CARDS);
    }
}
