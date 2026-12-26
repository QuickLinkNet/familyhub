<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use DateTimeImmutable;
use FamilyHub\Core\AppException;
use FamilyHub\Core\QuantityScaler;
use FamilyHub\Core\Uuid;
use FamilyHub\Repositories\MealRepository;
use FamilyHub\Repositories\ShoppingRepository;

final class MealService
{
    private const TYPES = ['BREAKFAST', 'LUNCH', 'DINNER'];
    private const SHOPPING_CATEGORIES = ['PRODUCE', 'BAKERY', 'DAIRY', 'MEAT', 'PANTRY', 'FROZEN', 'DRINKS', 'HOUSEHOLD', 'HYGIENE', 'OTHER'];
    private const RECIPE_CATEGORIES = ['BREAKFAST', 'MAIN', 'SOUP', 'SALAD', 'BAKING', 'SNACK', 'DESSERT', 'DRINK', 'OTHER'];
    private const ICONS = ['🍽️', '🍝', '🍕', '🥗', '🍲', '🌮', '🥞', '🍛', '🥪', '🥘', '🍣', '🧁'];

    public function __construct(private MealRepository $meals, private ShoppingRepository $shopping) {}

    /** @return array<string, mixed> */
    public function planner(string $from, string $to): array
    {
        if (!$this->validDate($from) || !$this->validDate($to) || $from > $to || (new DateTimeImmutable($from))->diff(new DateTimeImmutable($to))->days > 31) {
            throw new AppException('VALIDATION_ERROR', 'Der Planungszeitraum ist ungültig.', 422);
        }
        return $this->meals->planner($from, $to);
    }

    /** @param array<string, mixed> $input @param array{id: string} $actor */
    public function createRecipe(array $input, array $actor, ?string $sourceUrl = null): array
    {
        $recipeUuid = Uuid::v4(); $now = gmdate('c');
        [$recipe, $ingredients] = $this->recipeData($input, $recipeUuid, $now);
        $this->meals->createRecipe($recipe + [
            'uuid' => $recipeUuid, 'source_url' => $sourceUrl, 'created_by_member_uuid' => $actor['id'], 'created_at' => $now,
        ], $ingredients);
        return $this->currentWeek() + ['recipeId' => $recipeUuid];
    }

    /** @param array<string, mixed> $input */
    public function updateRecipe(string $uuid, array $input): array
    {
        if ($this->meals->findRecipe($uuid) === null) { throw new AppException('NOT_FOUND', 'Das Lieblingsgericht wurde nicht gefunden.', 404); }
        $now = gmdate('c');
        [$recipe, $ingredients] = $this->recipeData($input, $uuid, $now);
        if (!$this->meals->updateRecipe($uuid, $recipe, $ingredients)) {
            throw new AppException('NOT_FOUND', 'Das Lieblingsgericht wurde nicht gefunden.', 404);
        }
        return $this->currentWeek();
    }

    public function deleteRecipe(string $uuid): void
    {
        if (!$this->meals->deleteRecipe($uuid)) { throw new AppException('NOT_FOUND', 'Das Lieblingsgericht wurde nicht gefunden.', 404); }
    }

    /** @param array<string, mixed> $input @param array{id: string} $actor */
    public function plan(array $input, array $actor): array
    {
        $date = (string) ($input['date'] ?? ''); $type = strtoupper((string) ($input['mealType'] ?? 'DINNER'));
        $recipeUuid = ($input['recipeId'] ?? '') === '' ? null : (string) $input['recipeId'];
        $title = trim((string) ($input['title'] ?? '')); $note = trim((string) ($input['note'] ?? ''));
        if ($recipeUuid !== null) {
            $recipe = $this->meals->findRecipe($recipeUuid) ?? throw new AppException('VALIDATION_ERROR', 'Das Lieblingsgericht wurde nicht gefunden.', 422);
            $title = (string) $recipe['title'];
        }
        if (!$this->validDate($date) || !in_array($type, self::TYPES, true) || mb_strlen($title) < 2 || mb_strlen($title) > 100 || mb_strlen($note) > 300) {
            throw new AppException('VALIDATION_ERROR', 'Datum, Mahlzeit oder Gericht ist ungültig.', 422);
        }
        $now = gmdate('c');
        $this->meals->upsertEntry([
            'uuid' => Uuid::v4(), 'planned_date' => $date, 'meal_type' => $type,
            'recipe_uuid' => $recipeUuid, 'title' => $title, 'note' => $note === '' ? null : $note,
            'created_by_member_uuid' => $actor['id'], 'created_at' => $now, 'updated_at' => $now,
        ]);
        $start = (new DateTimeImmutable($date))->modify('monday this week');
        return $this->meals->planner($start->format('Y-m-d'), $start->modify('+6 days')->format('Y-m-d'));
    }

    public function deleteEntry(string $uuid): void
    {
        if (!$this->meals->deleteEntry($uuid)) { throw new AppException('NOT_FOUND', 'Der Planeintrag wurde nicht gefunden.', 404); }
    }

    /** Ohne `ingredientIds` kommen alle Zutaten auf die Liste. @param array<string, mixed> $input @param array{id: string} $actor @return array<string, mixed> */
    public function addToShopping(string $recipeUuid, array $input, array $actor): array
    {
        $recipe = $this->meals->findRecipe($recipeUuid) ?? throw new AppException('NOT_FOUND', 'Das Lieblingsgericht wurde nicht gefunden.', 404);
        $listUuid = (string) ($input['listId'] ?? '');
        $servings = filter_var($input['servings'] ?? $recipe['servings'], FILTER_VALIDATE_INT);
        if ($this->shopping->findList($listUuid) === null) { throw new AppException('VALIDATION_ERROR', 'Die Einkaufsliste wurde nicht gefunden.', 422); }
        if ($servings === false || $servings < 1 || $servings > 50) { throw new AppException('VALIDATION_ERROR', 'Die gewünschte Portionszahl ist ungültig.', 422); }
        if ($recipe['ingredients'] === []) { throw new AppException('CONFLICT', 'Dieses Gericht hat noch keine Zutaten.', 409); }
        $wanted = $input['ingredientIds'] ?? null;
        $ingredients = is_array($wanted) ? array_filter($recipe['ingredients'], static fn (array $ingredient): bool => in_array($ingredient['id'], $wanted, true)) : $recipe['ingredients'];
        if ($ingredients === []) { throw new AppException('VALIDATION_ERROR', 'Bitte mindestens eine Zutat anhaken.', 422); }
        $factor = $servings / max(1, (int) $recipe['servings']);
        $now = gmdate('c'); $items = [];
        foreach ($ingredients as $ingredient) {
            $items[] = [
                'uuid' => Uuid::v4(), 'list_uuid' => $listUuid, 'name' => $ingredient['name'],
                'quantity' => QuantityScaler::scale($ingredient['quantity'], $factor), 'category' => $ingredient['category'],
                'note' => 'Für ' . $recipe['title'] . ' · ' . $servings . ' Portionen', 'is_urgent' => 0,
                'added_by_member_uuid' => $actor['id'], 'created_at' => $now, 'updated_at' => $now,
            ];
        }
        $this->shopping->createItems($items);
        return ['addedCount' => count($items), 'recipeTitle' => $recipe['title'], 'listId' => $listUuid, 'servings' => $servings];
    }

    /** @param array<string, mixed> $input @return array{0: array<string, mixed>, 1: list<array<string, mixed>>} */
    private function recipeData(array $input, string $recipeUuid, string $now): array
    {
        $title = trim((string) ($input['title'] ?? '')); $description = trim((string) ($input['description'] ?? ''));
        $icon = (string) ($input['icon'] ?? '🍽️'); $color = strtoupper((string) ($input['color'] ?? '#D6855F'));
        $minutes = ($input['prepMinutes'] ?? '') === '' || ($input['prepMinutes'] ?? null) === null ? null : filter_var($input['prepMinutes'], FILTER_VALIDATE_INT);
        $servings = filter_var($input['servings'] ?? 4, FILTER_VALIDATE_INT);
        $category = strtoupper((string) ($input['category'] ?? 'OTHER'));
        $rawIngredients = $input['ingredients'] ?? []; $rawInstructions = $input['instructions'] ?? [];
        if (mb_strlen($title) < 2 || mb_strlen($title) > 100 || mb_strlen($description) > 500
            || !in_array($icon, self::ICONS, true) || preg_match('/^#[0-9A-F]{6}$/', $color) !== 1
            || ($minutes !== null && ($minutes === false || $minutes < 1 || $minutes > 1440))
            || $servings === false || $servings < 1 || $servings > 50 || !in_array($category, self::RECIPE_CATEGORIES, true)
            || !is_array($rawIngredients) || count($rawIngredients) > 50 || !is_array($rawInstructions) || count($rawInstructions) > 30) {
            throw new AppException('VALIDATION_ERROR', 'Rezept, Portionszahl oder Darstellung ist ungültig.', 422);
        }
        $ingredients = [];
        foreach (array_values($rawIngredients) as $index => $ingredient) {
            if (!is_array($ingredient)) { throw new AppException('VALIDATION_ERROR', 'Eine Zutat ist ungültig.', 422); }
            $name = trim((string) ($ingredient['name'] ?? '')); $quantity = trim((string) ($ingredient['quantity'] ?? ''));
            $shoppingCategory = strtoupper((string) ($ingredient['category'] ?? 'OTHER'));
            if (mb_strlen($name) < 1 || mb_strlen($name) > 100 || mb_strlen($quantity) > 30 || !in_array($shoppingCategory, self::SHOPPING_CATEGORIES, true)) {
                throw new AppException('VALIDATION_ERROR', 'Name, Menge oder Bereich einer Zutat ist ungültig.', 422);
            }
            $ingredients[] = [
                'uuid' => Uuid::v4(), 'recipe_uuid' => $recipeUuid, 'name' => $name,
                'quantity' => $quantity === '' ? null : $quantity, 'category' => $shoppingCategory,
                'sort_order' => $index, 'created_at' => $now,
            ];
        }
        $instructions = [];
        foreach ($rawInstructions as $instruction) {
            $text = trim((string) $instruction);
            if ($text === '') { continue; }
            if (mb_strlen($text) > 500) { throw new AppException('VALIDATION_ERROR', 'Ein Zubereitungsschritt ist zu lang.', 422); }
            $instructions[] = $text;
        }
        return [[
            'title' => $title, 'description' => $description === '' ? null : $description,
            'icon' => $icon, 'color' => $color, 'prep_minutes' => $minutes, 'servings' => $servings,
            'category' => $category, 'instructions_json' => json_encode($instructions, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE),
            'updated_at' => $now,
        ], $ingredients];
    }

    /** @return array<string, mixed> */
    private function currentWeek(): array
    {
        return $this->meals->planner((new DateTimeImmutable('monday this week'))->format('Y-m-d'), (new DateTimeImmutable('sunday this week'))->format('Y-m-d'));
    }

    private function validDate(string $date): bool
    {
        $parsed = DateTimeImmutable::createFromFormat('!Y-m-d', $date);
        return $parsed !== false && $parsed->format('Y-m-d') === $date;
    }
}
