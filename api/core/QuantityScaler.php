<?php
declare(strict_types=1);

namespace FamilyHub\Core;

/**
 * Rechnet Mengen aus Rezepten um: „500 g“, „1/2 TL“, „1 1/2 Tassen“, „3–4 Stück“.
 * Gegenstück im Frontend: src/features/meals/utils/quantity.ts, beide prüft api/tests/fixtures/quantities.json.
 */
final class QuantityScaler
{
    private const NUMBER = '\d+\s+\d+\s*\/\s*\d+|\d+\s*\/\s*\d+|\d+(?:[.,]\d+)*';
    private const FRACTIONS = ['½' => '1/2', '¼' => '1/4', '¾' => '3/4', '⅓' => '1/3', '⅔' => '2/3'];

    public static function scale(?string $quantity, float $factor): ?string
    {
        if ($quantity === null || abs($factor - 1.0) < 0.0001) { return $quantity; }
        $text = trim((string) preg_replace_callback('/[½¼¾⅓⅔]/u', static fn (array $match): string => ' ' . self::FRACTIONS[$match[0]], $quantity));
        if (preg_match('/^(' . self::NUMBER . ')(?:(\s*[–-]\s*)(' . self::NUMBER . '))?(.*)$/u', $text, $matches) !== 1) { return $quantity; }
        $first = self::value($matches[1]);
        $second = $matches[3] === '' ? null : self::value($matches[3]);
        if ($first === null || ($matches[3] !== '' && $second === null)) { return $quantity; }
        return self::format($first * $factor) . ($second === null ? '' : $matches[2] . self::format($second * $factor)) . $matches[4];
    }

    private static function value(string $number): ?float
    {
        if (preg_match('/^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/', $number, $parts) === 1) {
            return (int) $parts[3] === 0 ? null : (float) $parts[1] + (int) $parts[2] / (int) $parts[3];
        }
        // „1.500“ ist eintausendfünfhundert, „0.125“ ein Achtel.
        if (preg_match('/^[1-9]\d{0,2}(?:\.\d{3})+$/', $number) === 1) { return (float) str_replace('.', '', $number); }
        $decimal = str_replace(',', '.', $number);
        return substr_count($decimal, '.') > 1 ? null : (float) $decimal;
    }

    private static function format(float $value): string
    {
        return rtrim(rtrim(number_format(round($value, 2), 2, ',', ''), '0'), ',');
    }
}
