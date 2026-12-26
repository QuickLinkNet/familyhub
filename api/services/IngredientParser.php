<?php
declare(strict_types=1);

namespace FamilyHub\Services;

/** Trennt „500 g Rinderhack“ in Menge und Zutat. Was sie nicht sicher erkennt, bleibt als ganze Zeile stehen. */
final class IngredientParser
{
    private const MAX_NAME = 100;
    private const MAX_QUANTITY = 30;
    private const NUMBER = '(?:\d+\s+\d+\s*/\s*\d+|\d+\s*/\s*\d+|\d+(?:[.,]\d+)*\s*[½¼¾⅓⅔⅛]?|[½¼¾⅓⅔⅛])';
    /** Schreibweise auf der Seite → Schreibweise bei uns (siehe src/features/meals/utils/quantity.ts). */
    private const UNITS = [
        'kilogramm' => 'kg', 'kg' => 'kg', 'gramm' => 'g', 'gr' => 'g', 'g' => 'g', 'milliliter' => 'ml', 'ml' => 'ml', 'cl' => 'cl', 'dl' => 'dl', 'liter' => 'l', 'l' => 'l',
        'esslöffel' => 'EL', 'el' => 'EL', 'teelöffel' => 'TL', 'tl' => 'TL', 'msp' => 'Msp.', 'messerspitze' => 'Msp.', 'messerspitzen' => 'Msp.',
        'prise' => 'Prise', 'prisen' => 'Prise', 'pr' => 'Prise', 'bund' => 'Bund', 'bd' => 'Bund', 'zehe' => 'Zehe', 'zehen' => 'Zehe', 'stück' => 'Stück', 'stücke' => 'Stück', 'stk' => 'Stück', 'st' => 'Stück',
        'packung' => 'Packung', 'packungen' => 'Packung', 'pck' => 'Packung', 'pkg' => 'Packung', 'päckchen' => 'Päckchen', 'pk' => 'Päckchen', 'pckg' => 'Packung', 'beutel' => 'Beutel', 'dose' => 'Dose', 'dosen' => 'Dose',
        'becher' => 'Becher', 'glas' => 'Glas', 'gläser' => 'Glas', 'flasche' => 'Flasche', 'scheibe' => 'Scheibe', 'scheiben' => 'Scheibe', 'tasse' => 'Tasse', 'tassen' => 'Tasse', 'würfel' => 'Würfel',
        'kugel' => 'Kugel', 'kugeln' => 'Kugel', 'handvoll' => 'Handvoll', 'spritzer' => 'Spritzer', 'schuss' => 'Schuss', 'zweig' => 'Zweig', 'zweige' => 'Zweig', 'stange' => 'Stange', 'stangen' => 'Stange', 'blatt' => 'Blatt', 'blätter' => 'Blatt', 'rolle' => 'Rolle', 'tafel' => 'Tafel',
        'bl' => 'Blatt', 'kn' => 'Knolle', 'knolle' => 'Knolle', 'knollen' => 'Knolle', 'stg' => 'Stange', 'schb' => 'Scheibe', 'spr' => 'Spritzer', 'tas' => 'Tasse',
    ];
    private const LOOSE = '/^(etwas|einige|ein wenig|nach belieben|nach bedarf|n\.\s?b\.)\s+/iu';

    /** @return array{name: string, quantity: string}|null */
    public function parse(string $line): ?array
    {
        $line = trim((string) preg_replace(['/\s+/u', '/^[\s\-–•*·]+/u'], [' ', ''], $line));
        if ($line === '') { return null; }
        $quantity = ''; $name = $line;
        if (preg_match('/^(?:ca\.\s*)?(' . str_replace('/', '\/', self::NUMBER) . '(?:\s*(?:-|–|bis)\s*' . str_replace('/', '\/', self::NUMBER) . ')?)\s*(.+)$/u', $line, $match) === 1) {
            [$unit, $rest] = $this->unit($match[2]);
            $quantity = trim($this->number($match[1]) . ' ' . $unit); $name = $rest;
        } elseif (preg_match('/^(\p{L}+)\.?\s+(\p{L}.*)$/u', $line, $match) === 1 && in_array(mb_strtolower($match[1]), ['prise', 'bund', 'handvoll', 'schuss', 'spritzer', 'msp', 'messerspitze'], true)) {
            $quantity = '1 ' . self::UNITS[mb_strtolower($match[1])]; $name = $match[2];
        } elseif (preg_match(self::LOOSE, $line, $match) === 1) {
            $quantity = trim(mb_strtolower($match[1])); $name = mb_substr($line, mb_strlen($match[0]));
        }
        $name = trim((string) preg_replace('/(?<=\p{L})\((?:n|e|en|er|s)\)/u', '', $name), ' ,;');
        if ($name === '' || mb_strlen($quantity) > self::MAX_QUANTITY) { $name = $line; $quantity = ''; }
        return ['name' => $this->shorten($name), 'quantity' => $quantity];
    }

    /** Mehrere Zeilen, zum Beispiel aus der Zwischenablage. @return list<array{name: string, quantity: string}> */
    public function parseLines(string $text): array
    {
        $lines = preg_split('/\R/u', $text) ?: [];
        $isHeading = static fn (string $line): bool => preg_match('/^(zutaten|für\b.*|.*:)$/iu', trim($line)) === 1;
        return array_values(array_filter(array_map(fn (string $line): ?array => $isHeading($line) ? null : $this->parse($line), $lines)));
    }

    /** @return array{string, string} Einheit und Rest */
    private function unit(string $text): array
    {
        if (preg_match('/^(\p{L}+)(?:\.|\(n\)|\(e\))?(?:\s+|$)(.*)$/u', $text, $match) !== 1) { return ['', $text]; }
        $unit = self::UNITS[mb_strtolower($match[1])] ?? null;
        return $unit === null || trim($match[2]) === '' ? ['', $text] : [$unit, $match[2]];
    }

    /** „0.5“ heißt bei uns „0,5“, „2 bis 3“ wird „2–3“. Tausenderpunkte wie in „1.500“ bleiben. */
    private function number(string $text): string
    {
        return (string) preg_replace(['/\s*(?:bis|-|–)\s*/u', '/(\d)\.(?=\d{1,2}(?!\d))/'], ['–', '$1,'], trim($text));
    }

    /** Zu lange Zeilen verlieren zuerst den Zusatz in Klammern oder nach dem Komma. */
    private function shorten(string $name): string
    {
        if (mb_strlen($name) <= self::MAX_NAME) { return $name; }
        $short = trim((string) preg_replace('/\s*\([^)]*\)/u', '', $name));
        if (mb_strlen($short) > self::MAX_NAME) { $short = trim(explode(',', $short)[0]); }
        return mb_strlen($short) > self::MAX_NAME ? rtrim(mb_substr($short, 0, self::MAX_NAME - 1)) . '…' : $short;
    }
}
