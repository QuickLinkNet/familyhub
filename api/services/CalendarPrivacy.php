<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;

/**
 * Datenschutz für private Termine.
 *
 * Entscheidung: Details eines privaten Termins (Titel, Beschreibung, Ort,
 * Erinnerungen) sieht ausschließlich die Person, die ihn angelegt hat.
 * Auch Eltern und Admins erhalten nur eine maskierte Fassung mit Zeitraum,
 * Kalender, beteiligten Profilen und dem Namen der anlegenden Person.
 * Termine ohne FamilyHub-Urheber (z. B. private Google-Termine) bleiben für
 * alle maskiert; ihre Details stehen nur im Ursprungskalender.
 */
final class CalendarPrivacy
{
    public const MASKED_TITLE = 'Privater Termin';

    /** @param array<string, mixed> $event @param array<string, mixed>|null $actor */
    public static function canSeeDetails(array $event, ?array $actor): bool
    {
        if (!(bool) ($event['isPrivate'] ?? false)) { return true; }
        $creatorId = is_array($event['createdBy'] ?? null) ? (string) ($event['createdBy']['id'] ?? '') : '';
        $actorId = (string) ($actor['id'] ?? '');
        return $creatorId !== '' && $actorId !== '' && hash_equals($creatorId, $actorId);
    }

    /** @param array<string, mixed> $event @param array<string, mixed>|null $actor @return array<string, mixed> */
    public static function present(array $event, ?array $actor): array
    {
        return self::canSeeDetails($event, $actor) ? $event : self::mask($event);
    }

    /** @param array<string, mixed> $event @return array<string, mixed> */
    public static function mask(array $event): array
    {
        return array_replace($event, [
            'title' => self::MASKED_TITLE,
            'description' => null,
            'location' => null,
            'reminders' => null,
            'editable' => false,
            'masked' => true,
        ]);
    }

    /** @param array<string, mixed> $event @param array<string, mixed> $actor */
    public static function assertCanModify(array $event, array $actor): void
    {
        if (!self::canSeeDetails($event, $actor)) {
            throw new AppException('FORBIDDEN', 'Private Termine kann nur die Person ändern, die sie angelegt hat.', 403);
        }
    }
}
