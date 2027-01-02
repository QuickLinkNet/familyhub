<?php
declare(strict_types=1);

namespace FamilyHub\Core;

use DateTimeImmutable;
use DateTimeZone;
use PDO;

/** Datum und Woche in der Zeitzone des Haushalts. Tests geben einen festen Zeitpunkt vor. */
final class HouseholdClock
{
    private ?DateTimeZone $zone = null;

    public function __construct(private PDO $database, private ?DateTimeImmutable $fixed = null) {}

    public function today(): string
    {
        return ($this->fixed ?? new DateTimeImmutable('now'))->setTimezone($this->zone())->format('Y-m-d');
    }

    public function zone(): DateTimeZone
    {
        if ($this->zone === null) {
            $timezone = $this->database->query('SELECT timezone FROM households ORDER BY id LIMIT 1')->fetchColumn();
            $this->zone = new DateTimeZone(is_string($timezone) && $timezone !== '' ? $timezone : 'Europe/Berlin');
        }
        return $this->zone;
    }

    /** Montag der Woche, in der das Datum liegt. */
    public static function monday(string $date): string
    {
        $day = new DateTimeImmutable($date . ' 00:00:00', new DateTimeZone('UTC'));
        return $day->modify('-' . ((int) $day->format('N') - 1) . ' days')->format('Y-m-d');
    }

    public static function addDays(string $date, int $days): string
    {
        return (new DateTimeImmutable($date . ' 00:00:00', new DateTimeZone('UTC')))->modify(sprintf('%+d days', $days))->format('Y-m-d');
    }

    /** Tage von einem Datum zum anderen, rückwärts negativ. */
    public static function daysBetween(string $from, string $to): int
    {
        $zone = new DateTimeZone('UTC');
        return (int) (new DateTimeImmutable($from, $zone))->diff(new DateTimeImmutable($to, $zone))->format('%r%a');
    }

    /** 1 = Montag … 7 = Sonntag. */
    public static function weekday(string $date): int
    {
        return (int) (new DateTimeImmutable($date . ' 00:00:00', new DateTimeZone('UTC')))->format('N');
    }

    public static function isDate(string $value): bool
    {
        $date = DateTimeImmutable::createFromFormat('!Y-m-d', $value);
        return $date !== false && $date->format('Y-m-d') === $value;
    }
}
