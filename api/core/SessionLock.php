<?php
declare(strict_types=1);

namespace FamilyHub\Core;

final class SessionLock
{
    /**
     * Für Geräte, die ständig nachfragen: gibt die Sitzung nach der Anmeldeprüfung frei, damit sie nichts anderes aufhält.
     *
     * @template T
     * @param T $actor
     * @return T
     */
    public static function release(mixed $actor): mixed
    {
        if (session_status() === PHP_SESSION_ACTIVE) { session_write_close(); }
        return $actor;
    }
}
