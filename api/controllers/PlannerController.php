<?php
declare(strict_types=1);

namespace FamilyHub\Controllers;

use FamilyHub\Core\AppException;
use FamilyHub\Core\JsonBody;
use FamilyHub\Core\Response;
use FamilyHub\Repositories\PlannerRepository;
use FamilyHub\Services\MagnetFields;
use FamilyHub\Services\PlannerMagnetService;
use FamilyHub\Services\PlannerPlaceService;
use FamilyHub\Services\PlannerWeekService;
use FamilyHub\Services\WallPresentationService;

/** Der Wochenplaner. Änderungen antworten ohne Inhalt, die Woche lädt die Seite danach neu. */
final class PlannerController
{
    public function __construct(
        private PlannerWeekService $weeks,
        private PlannerMagnetService $magnets,
        private PlannerPlaceService $places,
        private PlannerRepository $planner,
        private WallPresentationService $wall
    ) {}

    /** @param array{id: string, role: string} $actor */
    public function week(array $actor): void
    {
        Response::success($this->weeks->week($actor, (string) ($_GET['start'] ?? ''), ($_GET['surface'] ?? '') === 'wall'));
    }

    /** Eigene Anfrage, damit ein langsamer Wetterdienst nie die Woche aufhält. */
    public function weather(): void { Response::success($this->wall->weekForecast()); }

    /** @param array{id: string, name: string, color: string, role: string} $actor */
    public function pin(array $actor): void { $this->magnets->pin(JsonBody::read(), $actor); Response::noContent(); }

    /** @param array{id: string, name: string, color: string, role: string} $actor */
    public function change(string $uuid, array $actor): void { $this->magnets->change($uuid, JsonBody::read(), $actor); Response::noContent(); }

    /** @param array{id: string, name: string, color: string, role: string} $actor */
    public function move(string $uuid, array $actor): void { $this->magnets->move($uuid, JsonBody::read(), $actor); Response::noContent(); }

    /** @param array{id: string, name: string, color: string, role: string} $actor */
    public function remove(string $uuid, string $date, array $actor): void
    {
        $this->magnets->remove($uuid, $date, ($_GET['scope'] ?? '') === 'always', $actor);
        Response::noContent();
    }

    public function place(): void { $this->places->set(JsonBody::read()); Response::noContent(); }

    /** @param array{id: string} $actor */
    public function addOwn(array $actor): void
    {
        $input = JsonBody::read();
        $title = trim((string) ($input['title'] ?? ''));
        $icon = MagnetFields::icon($input['icon'] ?? null);
        $group = MagnetFields::group($input['group'] ?? null);
        if (mb_strlen($title) < 2 || mb_strlen($title) > 40 || $icon === null || $group === null) {
            throw new AppException('VALIDATION_ERROR', 'Ein eigener Magnet braucht Text, Bild und Farbe.', 422);
        }
        $this->planner->addMagnet($group, $icon, $title, $actor['id']);
        Response::noContent();
    }

    public function removeOwn(string $uuid): void
    {
        if (!$this->planner->archiveMagnet($uuid)) { throw new AppException('NOT_FOUND', 'Diesen Magneten gibt es nicht mehr.', 404); }
        Response::noContent();
    }
}
