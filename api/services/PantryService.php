<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Repositories\PantryRepository;

/** „Habt ihr meist da“: Salz, Öl, Mehl, Butter und Gewürze. Was die Familie anders sieht, merkt sie sich hier. */
final class PantryService
{
    private const STAPLES = '/^(?:\p{L}*(?:salz|öl|mehl)|(?:paprika|knoblauch|zwiebel|curry|chili|ingwer)pulver|butter|pfeffer|cayennepfeffer|zimt|muskat|muskatnuss|oregano|thymian|rosmarin|majoran|kreuzkümmel|kümmel|kurkuma|curry|chiliflocken|lorbeer|lorbeerblatt|nelken|gewürze?|wasser)$/u';

    public function __construct(private PantryRepository $pantry) {}

    /** @param list<array<string, mixed>> $ingredients @return list<array<string, mixed>> */
    public function mark(array $ingredients): array
    {
        $known = $this->pantry->all();
        return array_map(static function (array $ingredient) use ($known): array {
            $key = self::key((string) $ingredient['name']);
            return $ingredient + ['atHome' => $known[$key] ?? self::isStaple($key)];
        }, $ingredients);
    }

    /** Merkt sich nur, was von der bisherigen Einschätzung abweicht. @param array<mixed> $choices */
    public function remember(array $choices): void
    {
        $known = $this->pantry->all();
        foreach (array_slice($choices, 0, 50) as $choice) {
            $key = is_array($choice) && is_string($choice['name'] ?? null) ? self::key($choice['name']) : '';
            if ($key === '' || mb_strlen($key) > 100 || !is_bool($choice['atHome'] ?? null)) { continue; }
            if ($choice['atHome'] !== ($known[$key] ?? self::isStaple($key))) { $this->pantry->set($key, $choice['atHome']); }
        }
    }

    /** „Butter, zum Braten (weich)“ und „Butter“ sind dasselbe. */
    public static function key(string $name): string
    {
        $key = mb_strtolower((string) preg_replace('/\s*\([^)]*\)/u', '', $name));
        $key = (string) preg_split('/,|\s(?:für|zum|zur|oder|nach|in|mit|aus|bzw\.|à)\s/u', $key)[0];
        return trim((string) preg_replace(['/\btype?\s*\d+|\d+/u', '/\s+/u'], [' ', ' '], $key));
    }

    private static function isStaple(string $key): bool
    {
        $words = preg_split('/[^\p{L}]+/u', $key, -1, PREG_SPLIT_NO_EMPTY) ?: [];
        if ($words === []) { return false; }
        foreach ([$words[0], $words[count($words) - 1]] as $word) {
            if (preg_match(self::STAPLES, $word) === 1) { return true; }
        }
        return false;
    }
}
