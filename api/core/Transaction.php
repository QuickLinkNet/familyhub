<?php
declare(strict_types=1);

namespace FamilyHub\Core;

use PDO;

final class Transaction
{
    /**
     * Prüfen und Schreiben ohne Lücke: `IMMEDIATE` sperrt andere Schreiber schon vor dem ersten Lesen.
     *
     * @template T
     * @param callable(): T $work
     * @return T
     */
    public static function immediate(PDO $database, callable $work): mixed
    {
        $database->exec('BEGIN IMMEDIATE');
        try {
            $result = $work();
            $database->exec('COMMIT');
            return $result;
        } catch (\Throwable $error) {
            try { $database->exec('ROLLBACK'); } catch (\Throwable) {}
            throw $error;
        }
    }
}
