<?php
declare(strict_types=1);

namespace FamilyHub\Core;

/** Schlüssel in der eigenen Adresse eines Kindes: kurz genug zum Abtippen, mit fast 80 Bit zu lang zum Erraten. */
final class ChildKey
{
    /** Ohne Zeichen, die man verwechselt: i, l, o, 0 und 1. */
    private const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789';

    /** Vier Gruppen, etwa „abcd-efgh-jkmn-pqrs“. */
    public static function create(): string
    {
        $key = '';
        for ($index = 0; $index < 16; $index++) { $key .= self::LETTERS[random_int(0, strlen(self::LETTERS) - 1)]; }
        return implode('-', str_split($key, 4));
    }

    /** Der Geräteschlüssel, der zu dieser Adresse gehört. Groß geschrieben oder ohne Striche gilt sie genauso. */
    public static function deviceToken(string $key): ?string
    {
        $plain = str_replace('-', '', strtolower(trim($key)));
        if (preg_match('/^[' . self::LETTERS . ']{16}$/', $plain) !== 1) { return null; }
        return Base64Url::encode(hash('sha256', 'child-address|' . $plain, true));
    }
}
