<?php
declare(strict_types=1);

namespace FamilyHub\Core;

/** Strichcodes auf Packungen: EAN-13, EAN-8 und UPC-A. Ein UPC-A ist ein EAN-13 mit führender Null. */
final class ProductCode
{
    /** Probe-Code aus der Anleitung (Nummernkreis für interne Zwecke). Er landet nie auf einer Liste. */
    public const TEST = '2012345000018';

    public static function normalize(mixed $value): ?string
    {
        $code = is_string($value) ? (string) preg_replace('/[\s-]+/', '', $value) : '';
        if (preg_match('/^\d{12}$/', $code) === 1) { $code = '0' . $code; }
        return preg_match('/^(?:\d{13}|\d{8})$/', $code) === 1 && self::hasValidCheckDigit($code) ? $code : null;
    }

    /** Codes ab 20 vergibt jeder Laden selbst, zum Beispiel an der Wursttheke. Nachschlagen hilft da nicht. */
    public static function isInternal(string $code): bool { return strlen($code) === 13 && ($code[0] === '2' || str_starts_with($code, '02')); }

    private static function hasValidCheckDigit(string $code): bool
    {
        $sum = 0;
        foreach (array_reverse(str_split($code)) as $index => $digit) { $sum += (int) $digit * ($index % 2 === 0 ? 1 : 3); }
        return $sum % 10 === 0;
    }
}
