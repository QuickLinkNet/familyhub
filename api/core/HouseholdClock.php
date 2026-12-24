<?php
declare(strict_types=1);

namespace FamilyHub\Core;

use DateTimeImmutable;
use DateTimeZone;
use PDO;

/** Datum und Woche in der Zeitzone des Haushalts. Tests geben einen festen Zeitpunkt vor. */
final class HouseholdClock
{
    public function __construct(private PDO $database, private ?DateTimeImmutable $fixed = null) {}

    public function today(): string
    {
        $timezone = $this->database->query('SELECT timezone FROM households ORDER BY id LIMIT 1')->fetchColumn();
        $zone = new DateTimeZone(is_string($timezone) && $timezone !== '' ? $timezone : 'Europe/Berlin');
        return ($this->fixed ?? new DateTimeImmutable('now'))->setTimezone($zone)->format('Y-m-d');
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
