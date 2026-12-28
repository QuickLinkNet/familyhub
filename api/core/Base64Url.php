<?php
declare(strict_types=1);

namespace FamilyHub\Core;

/** Base64 ohne Zeichen, die in Adressen und Cookies stören. */
final class Base64Url
{
    public static function encode(string $value): string
    {
        return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
    }

    /** Leerer Text, wenn die Eingabe kein Base64 ist. */
    public static function decode(string $value): string
    {
        $decoded = base64_decode(strtr($value, '-_', '+/'), true);
        return $decoded === false ? '' : $decoded;
    }

    /** 43 Zeichen, 256 Bit Zufall. */
    public static function token(): string
    {
        return self::encode(random_bytes(32));
    }
}
