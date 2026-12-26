<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\PhotoStore;
use FamilyHub\Repositories\MealRepository;

/** Rezept-Magnet: holt ein Rezept von einer Seite in die Vorschau und legt es erst auf Wunsch ins Regal. */
final class RecipeCatchService
{
    private const PAGE_BYTES = 3_145_728;
    private const TEXT_LENGTH = 6_000;
    private const PREVIEW_SECONDS = 86_400;

    public function __construct(
        private MealRepository $recipes,
        private MealService $meals,
        private RecipePhotoService $photos,
        private PhotoStore $previews,
        private PublicWebFetcher $web,
        private RecipePageReader $reader,
        private IngredientParser $ingredients,
        private PantryService $pantry
    ) {}

    /** @param array<string, mixed> $input @return array<string, mixed> */
    public function preview(array $input): array
    {
        $text = is_string($input['text'] ?? null) ? trim($input['text']) : '';
        if ($text !== '') { return $this->fromText($text); }
        $url = self::sourceUrl(is_string($input['url'] ?? null) ? $input['url'] : '');
        $existing = $this->recipes->findRecipeIdBySource($url);
        if ($existing !== null) { return ['existingRecipeId' => $existing]; }
        $page = $this->web->get($url, 'text/html,application/xhtml+xml', self::PAGE_BYTES);
        if ($page['status'] !== 200) { throw new AppException('RECIPE_SITE_CLOSED', 'Diese Seite lässt uns nicht rein. Kopiere die Zutaten und füge sie hier ein.', 422); }
        $recipe = $this->reader->read($page['body']);
        if ($recipe === null) { throw new AppException('RECIPE_NOT_FOUND', 'Auf dieser Seite finden wir kein Rezept. Kopiere die Zutaten und füge sie hier ein.', 422); }
        $image = $recipe['image']; unset($recipe['image']);
        $recipe['ingredients'] = $this->pantry->mark($recipe['ingredients']);
        return ['recipe' => $recipe + ['sourceUrl' => $url, 'photoToken' => $image === null ? null : $this->previewPhoto($image)]];
    }

    /** @param array<string, mixed> $input @param array{id: string} $actor @return array<string, mixed> */
    public function keep(array $input, array $actor): array
    {
        $url = is_string($input['sourceUrl'] ?? null) && $input['sourceUrl'] !== '' ? self::sourceUrl($input['sourceUrl']) : null;
        $existing = $url === null ? null : $this->recipes->findRecipeIdBySource($url);
        if ($existing !== null) { return ['recipe' => $this->recipes->findRecipe($existing)]; }
        $recipeId = (string) $this->meals->createRecipe($input, $actor, $url)['recipeId'];
        if (is_array($input['pantry'] ?? null)) { $this->pantry->remember($input['pantry']); }
        $this->keepPhoto($recipeId, is_string($input['photoToken'] ?? null) ? $input['photoToken'] : '');
        return ['recipe' => $this->recipes->findRecipe($recipeId)];
    }

    /** @return array{path: string, mimeType: string} */
    public function photo(string $token): array
    {
        $path = preg_match('/^[a-f0-9-]{36}\.(jpg|png|webp)$/', $token, $match) === 1 ? $this->previews->find($token) : null;
        if ($path === null) { throw new AppException('NOT_FOUND', 'Dieses Foto ist nicht mehr da.', 404); }
        return ['path' => $path, 'mimeType' => (string) array_search($match[1], PhotoStore::MIME_EXTENSIONS, true)];
    }

    /** Ohne Sprungmarke und Werbe-Anhängsel, damit derselbe Link immer gleich aussieht. */
    public static function sourceUrl(string $text): string
    {
        $url = preg_match('#https?://\S+#i', $text, $match) === 1 ? $match[0] : trim($text);
        if (!str_contains($url, '://') && str_contains($url, '.')) { $url = 'https://' . $url; }
        $url = (string) preg_replace(['/^http:/i', '/#.*$/'], ['https:', ''], $url);
        [$base, $query] = array_pad(explode('?', $url, 2), 2, '');
        $kept = array_filter(explode('&', $query), static fn (string $part): bool => $part !== '' && preg_match('/^(?:utm_|fbclid|gclid|igsh|mc_)/i', $part) !== 1);
        return $base . ($kept === [] ? '' : '?' . implode('&', $kept));
    }

    /** @return array<string, mixed> */
    private function fromText(string $text): array
    {
        if (mb_strlen($text) > self::TEXT_LENGTH) { throw new AppException('VALIDATION_ERROR', 'Das ist zu viel Text. Bitte nur die Zutaten einfügen.', 422); }
        $ingredients = array_slice($this->ingredients->parseLines($text), 0, 50);
        if ($ingredients === []) { throw new AppException('RECIPE_NOT_FOUND', 'In diesem Text stecken keine Zutaten. Bitte eine Zutat pro Zeile einfügen.', 422); }
        return ['recipe' => [
            'title' => '', 'description' => '', 'prepMinutes' => null, 'servings' => 4, 'ingredients' => $this->pantry->mark($ingredients), 'instructions' => [],
            'category' => 'MAIN', 'icon' => '🍽️', 'color' => '#C98B6B', 'sourceUrl' => null, 'photoToken' => null,
        ]];
    }

    /** Ein fehlendes Foto hält kein Rezept auf. */
    private function previewPhoto(string $url): ?string
    {
        $this->previews->prune(self::PREVIEW_SECONDS);
        try {
            $image = $this->web->get($url, 'image/webp,image/jpeg,image/png', PhotoStore::MAX_FILE_SIZE);
            return $image['status'] === 200 ? $this->previews->addContent($image['body'])['storedName'] : null;
        } catch (AppException) { return null; }
    }

    private function keepPhoto(string $recipeId, string $token): void
    {
        if ($token === '') { return; }
        try {
            $content = file_get_contents($this->photo($token)['path']);
            if ($content !== false) { $this->photos->adopt($recipeId, $content); $this->previews->remove($token); }
        } catch (AppException) { /* Das Rezept ist gespeichert, ein Foto lässt sich jederzeit nachreichen. */ }
    }
}
