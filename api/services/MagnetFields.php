<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;

/** Prüft Bild, Farbgruppe und Tagesabschnitt eines Magneten. Termine, Aufgaben und eigene Magnete teilen sich die Regeln. */
final class MagnetFields
{
    public const DAY_PARTS = ['MORNING', 'AFTERNOON', 'EVENING'];
    private const GROUPS = ['termine', 'sport', 'freizeit', 'familie', 'aufgaben', 'feste', 'besonders', 'alltag'];

    /** Ein Emoji, auch ein zusammengesetztes. Buchstaben und Steuerzeichen sind keins. */
    public static function icon(mixed $value): ?string
    {
        $icon = trim((string) ($value ?? ''));
        if ($icon === '') { return null; }
        if (mb_strlen($icon) > 12 || preg_match('/[\p{L}\p{Cc}<>&]/u', str_replace("\u{200D}", '', $icon)) === 1) {
            throw new AppException('VALIDATION_ERROR', 'Bitte wähle ein Bild für den Magneten.', 422);
        }
        return $icon;
    }

    public static function group(mixed $value): ?string
    {
        return self::oneOf($value, self::GROUPS, 'Diese Farbgruppe gibt es nicht.');
    }

    public static function dayPart(mixed $value): ?string
    {
        return self::oneOf($value, self::DAY_PARTS, 'Der Tagesabschnitt ist ungültig.');
    }

    /** @param list<string> $allowed */
    private static function oneOf(mixed $value, array $allowed, string $message): ?string
    {
        if ($value === null || $value === '') { return null; }
        if (!in_array($value, $allowed, true)) { throw new AppException('VALIDATION_ERROR', $message, 422); }
        return $value;
    }
}
