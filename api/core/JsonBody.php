<?php
declare(strict_types=1);

namespace FamilyHub\Core;

final class JsonBody
{
    /** Liest den Request als JSON-Objekt. @return array<string, mixed> */
    public static function read(): array
    {
        try { $input = json_decode((string) file_get_contents('php://input'), true, 64, JSON_THROW_ON_ERROR); }
        catch (\JsonException) { throw new AppException('VALIDATION_ERROR', 'Es wurde ein gültiger JSON-Request erwartet.', 400); }
        if (!is_array($input) || ($input !== [] && ArrayShape::isList($input))) { throw new AppException('VALIDATION_ERROR', 'Es wurde ein JSON-Objekt erwartet.', 400); }
        return $input;
    }
}
