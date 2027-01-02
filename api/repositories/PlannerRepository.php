<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use FamilyHub\Core\Uuid;
use PDO;

/** Was der Wochenplaner zusätzlich zu Terminen und Aufgaben braucht: eigene Magnete und „Wer ist wo?“. */
final class PlannerRepository
{
    public function __construct(private PDO $database) {}

    /** @return list<array{id: string, group: string, icon: string, title: string}> */
    public function magnets(): array
    {
        return $this->database->query('SELECT uuid AS id, group_key AS "group", icon, title FROM planner_magnets WHERE archived_at IS NULL ORDER BY title COLLATE NOCASE')->fetchAll(PDO::FETCH_ASSOC);
    }

    public function addMagnet(string $group, string $icon, string $title, string $actorId): void
    {
        $this->database->prepare('INSERT INTO planner_magnets (uuid, group_key, icon, title, created_by_member_uuid, created_at) VALUES (?, ?, ?, ?, ?, ?)')
            ->execute([Uuid::v4(), $group, $icon, $title, $actorId, gmdate('c')]);
    }

    public function archiveMagnet(string $uuid): bool
    {
        $statement = $this->database->prepare('UPDATE planner_magnets SET archived_at = ? WHERE uuid = ? AND archived_at IS NULL');
        $statement->execute([gmdate('c'), $uuid]);
        return $statement->rowCount() === 1;
    }

    /** Die übliche Woche. @return array<string, array<int, string>> Profil → Wochentag → Ort */
    public function usualPlaces(): array
    {
        $places = [];
        foreach ($this->database->query('SELECT member_uuid, weekday, place FROM planner_places')->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $places[$row['member_uuid']][(int) $row['weekday']] = $row['place'];
        }
        return $places;
    }

    /** Abweichungen an einzelnen Tagen. @return array<string, array<string, string|null>> Profil → Datum → Ort, `null` heißt frei */
    public function placesBetween(string $from, string $to): array
    {
        $statement = $this->database->prepare('SELECT member_uuid, place_date, place FROM planner_place_days WHERE place_date BETWEEN ? AND ?');
        $statement->execute([$from, $to]);
        $places = [];
        foreach ($statement->fetchAll(PDO::FETCH_ASSOC) as $row) { $places[$row['member_uuid']][$row['place_date']] = $row['place']; }
        return $places;
    }

    public function setUsualPlace(string $memberId, int $weekday, ?string $place): void
    {
        if ($place === null) { $this->database->prepare('DELETE FROM planner_places WHERE member_uuid = ? AND weekday = ?')->execute([$memberId, $weekday]); return; }
        $this->database->prepare('INSERT INTO planner_places (member_uuid, weekday, place) VALUES (?, ?, ?) ON CONFLICT(member_uuid, weekday) DO UPDATE SET place = excluded.place')->execute([$memberId, $weekday, $place]);
    }

    public function setPlaceOn(string $memberId, string $date, ?string $place): void
    {
        $this->database->prepare('INSERT INTO planner_place_days (member_uuid, place_date, place) VALUES (?, ?, ?) ON CONFLICT(member_uuid, place_date) DO UPDATE SET place = excluded.place')->execute([$memberId, $date, $place]);
    }

    /** An diesem Tag gilt wieder die übliche Woche. */
    public function clearPlaceOn(string $memberId, string $date): void
    {
        $this->database->prepare('DELETE FROM planner_place_days WHERE member_uuid = ? AND place_date = ?')->execute([$memberId, $date]);
    }
}
