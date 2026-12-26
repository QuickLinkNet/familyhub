<?php
declare(strict_types=1);

namespace FamilyHub\Services;

/** Macht aus den vielen Schreibweisen der Zubereitung (Text, Schritte, Abschnitte) eine schlichte Liste von Schritten. */
final class RecipeStepReader
{
    public const MAX_STEPS = 30;
    public const MAX_LENGTH = 500;

    /** @return list<string> */
    public function read(mixed $instructions): array
    {
        $steps = [];
        foreach ($this->collect($instructions, 0) as $text) { array_push($steps, ...$this->split($text)); }
        return $this->fit($steps);
    }

    /** @return list<string> */
    private function collect(mixed $value, int $depth): array
    {
        if (is_string($value)) {
            $lines = preg_split('/\R+|<br\s*\/?>|<\/(?:p|li)>/iu', html_entity_decode($value, ENT_QUOTES | ENT_HTML5, 'UTF-8')) ?: [];
            return array_values(array_filter(array_map([RecipePageReader::class, 'text'], $lines), static fn (string $line): bool => mb_strlen($line) > 2));
        }
        if (!is_array($value) || $depth > 4) { return []; }
        if (isset($value['itemListElement'])) { return $this->collect($value['itemListElement'], $depth + 1); }
        if (isset($value['text']) || isset($value['name'])) { return $this->collect($value['text'] ?? $value['name'], $depth + 1); }
        $texts = [];
        foreach ($value as $key => $entry) { if (is_int($key)) { array_push($texts, ...$this->collect($entry, $depth + 1)); } }
        return $texts;
    }

    /** Lange Absätze am Satzende teilen. @return list<string> */
    private function split(string $text): array
    {
        $text = trim((string) preg_replace('/^(?:Schritt\s*)?\d+[.):]\s*/iu', '', $text));
        if (mb_strlen($text) <= self::MAX_LENGTH) { return $text === '' ? [] : [$text]; }
        $parts = ['']; $last = 0;
        foreach (preg_split('/(?<=[.!?])\s+(?=\p{Lu})/u', $text) ?: [$text] as $sentence) {
            foreach (mb_str_split($sentence, self::MAX_LENGTH) as $piece) {
                if ($parts[$last] !== '' && mb_strlen($parts[$last]) + mb_strlen($piece) + 1 > self::MAX_LENGTH) { $parts[++$last] = ''; }
                $parts[$last] = trim($parts[$last] . ' ' . $piece);
            }
        }
        return $parts;
    }

    /** Zu viele kurze Schritte rücken zusammen, damit nichts verloren geht. @param list<string> $steps @return list<string> */
    private function fit(array $steps): array
    {
        while (count($steps) > self::MAX_STEPS) {
            $best = null; $shortest = self::MAX_LENGTH;
            for ($index = 0; $index < count($steps) - 1; $index++) {
                $length = mb_strlen($steps[$index]) + mb_strlen($steps[$index + 1]) + 1;
                if ($length < $shortest) { $shortest = $length; $best = $index; }
            }
            if ($best === null) { return array_slice($steps, 0, self::MAX_STEPS); }
            array_splice($steps, $best, 2, [$steps[$best] . ' ' . $steps[$best + 1]]);
        }
        return $steps;
    }
}
