<?php
declare(strict_types=1);

namespace FamilyHub\Services;

/** Findet das Rezept in den strukturierten Daten (schema.org, JSON-LD), die Rezeptseiten für Suchmaschinen mitliefern. */
final class RecipePageReader
{
    private const MAX_TITLE = 100;
    private const MAX_DESCRIPTION = 500;
    private const MAX_INGREDIENTS = 50;

    public function __construct(private IngredientParser $ingredients, private RecipeStepReader $steps, private RecipeLook $look) {}

    /** @return array<string, mixed>|null */
    public function read(string $html): ?array
    {
        if (!mb_check_encoding($html, 'UTF-8')) { $html = mb_convert_encoding($html, 'UTF-8', 'Windows-1252'); }
        $recipe = $this->find($html);
        $title = $recipe === null ? '' : self::text($recipe['name'] ?? $recipe['headline'] ?? '');
        if ($recipe === null || mb_strlen($title) < 2) { return null; }
        $lines = $recipe['recipeIngredient'] ?? $recipe['ingredients'] ?? [];
        $parsed = array_map(fn (mixed $line): ?array => $this->ingredients->parse(self::text($line)), is_array($lines) ? array_values($lines) : (preg_split('/\R/u', (string) $lines) ?: []));
        $steps = $this->steps->read($recipe['recipeInstructions'] ?? []);
        $ingredients = array_slice(array_values(array_filter($parsed)), 0, self::MAX_INGREDIENTS);
        if ($ingredients === [] && $steps === []) { return null; }
        $category = self::text($recipe['recipeCategory'] ?? '');
        return [
            'title' => self::shorten($title, self::MAX_TITLE), 'description' => self::shorten(self::text($recipe['description'] ?? ''), self::MAX_DESCRIPTION),
            'prepMinutes' => $this->minutes($recipe), 'servings' => $this->servings($recipe['recipeYield'] ?? $recipe['yield'] ?? null),
            'ingredients' => $ingredients, 'instructions' => $steps, 'image' => $this->image($recipe['image'] ?? null) ?? $this->shareImage($html),
        ] + $this->look->for($title, $category);
    }

    /** Reiner Text: Zeichencodes aufgelöst, keine Tags, einfache Leerzeichen. */
    public static function text(mixed $value): string
    {
        if (is_array($value)) { $value = implode(' ', array_filter(array_map([self::class, 'text'], isset($value['@value']) ? [$value['@value']] : array_filter($value, 'is_scalar')))); }
        if (!is_scalar($value)) { return ''; }
        $text = html_entity_decode(html_entity_decode((string) $value, ENT_QUOTES | ENT_HTML5, 'UTF-8'), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $text = (string) preg_replace('#<(script|style)\b.*?</\1\s*>#is', ' ', $text);
        return trim((string) preg_replace('/[\s\x{00A0}\x{200B}]+/u', ' ', strip_tags(str_replace('<', ' <', $text))));
    }

    /** @return array<string, mixed>|null */
    private function find(string $html): ?array
    {
        preg_match_all('#<script\b[^>]*application/ld\+json[^>]*>(.*?)</script>#is', $html, $blocks);
        foreach ($blocks[1] ?? [] as $block) {
            $data = $this->decode($block);
            $recipe = is_array($data) ? $this->search($data, 0) : null;
            if ($recipe !== null) { return $recipe; }
        }
        return null;
    }

    private function decode(string $block): mixed
    {
        $json = trim((string) preg_replace('/^\s*(?:<!--|\/\*\s*<!\[CDATA\[\s*\*\/|<!\[CDATA\[)|(?:-->|\/\*\s*\]\]>\s*\*\/|\]\]>)\s*;?\s*$/', '', trim($block)));
        // Manche Seiten schreiben Zeilenumbrüche unerlaubt mitten in Texte.
        return json_decode($json, true, 64, JSON_INVALID_UTF8_SUBSTITUTE) ?? json_decode((string) preg_replace('/[\x00-\x1F]+/', ' ', $json), true, 64, JSON_INVALID_UTF8_SUBSTITUTE);
    }

    /** @param array<mixed> $data @return array<string, mixed>|null */
    private function search(array $data, int $depth): ?array
    {
        foreach ((array) ($data['@type'] ?? []) as $type) {
            if (is_string($type) && preg_match('#(?:^|/)Recipe$#', $type) === 1) { return $data; }
        }
        if ($depth > 6) { return null; }
        foreach ($data as $value) {
            $recipe = is_array($value) ? $this->search($value, $depth + 1) : null;
            if ($recipe !== null) { return $recipe; }
        }
        return null;
    }

    /** @param array<string, mixed> $recipe */
    private function minutes(array $recipe): ?int
    {
        $total = $this->duration($recipe['totalTime'] ?? null) ?: $this->duration($recipe['prepTime'] ?? null) + $this->duration($recipe['cookTime'] ?? null);
        return $total < 1 || $total > 1440 ? null : $total;
    }

    /** „PT1H15M“ sind 75 Minuten. */
    private function duration(mixed $value): int
    {
        if (!is_string($value) || preg_match('/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:[\d.]+S)?)?$/i', trim($value), $match) !== 1) { return 0; }
        return (int) ($match[1] ?? 0) * 1440 + (int) ($match[2] ?? 0) * 60 + (int) ($match[3] ?? 0);
    }

    private function servings(mixed $yield): int
    {
        foreach (is_array($yield) ? $yield : [$yield] as $value) {
            if (is_scalar($value) && preg_match('/\d+/', (string) $value, $match) === 1 && (int) $match[0] >= 1 && (int) $match[0] <= 50) { return (int) $match[0]; }
        }
        return 4;
    }

    private function image(mixed $image): ?string
    {
        if (is_array($image)) { return $this->image($image['url'] ?? $image['contentUrl'] ?? $image[0] ?? null); }
        $url = is_string($image) ? trim($image) : '';
        if (str_starts_with($url, '//')) { $url = 'https:' . $url; }
        $url = (string) preg_replace('#^http://#i', 'https://', $url);
        return str_starts_with($url, 'https://') ? str_replace(' ', '%20', $url) : null;
    }

    /** Vorschaubild der Seite, falls das Rezept selbst keines nennt. */
    private function shareImage(string $html): ?string
    {
        if (preg_match('#<meta\b[^>]*property=["\']og:image["\'][^>]*>#i', $html, $tag) !== 1 || preg_match('#\bcontent=["\']([^"\']+)["\']#i', $tag[0], $content) !== 1) { return null; }
        return $this->image(html_entity_decode($content[1], ENT_QUOTES | ENT_HTML5, 'UTF-8'));
    }

    private static function shorten(string $text, int $length): string { return mb_strlen($text) <= $length ? $text : rtrim(mb_substr($text, 0, $length - 1)) . '…'; }
}
