<?php
declare(strict_types=1);

namespace FamilyHub\Controllers;

use FamilyHub\Core\AppException;
use FamilyHub\Core\Response;
use FamilyHub\Services\CalendarService;

final class CalendarController
{
    public function __construct(private CalendarService $service) {}

    public function calendars(): void { Response::success($this->service->calendars()); }

    /** @param array{id: string, name: string, color: string, role: string} $actor */
    public function events(array $actor): void
    {
        Response::success($this->service->events((string) ($_GET['from'] ?? ''), (string) ($_GET['to'] ?? ''), $actor, ($_GET['surface'] ?? '') === 'wall'));
    }

    /** @param array{id: string, name: string, color: string, role: string} $actor */
    public function create(array $actor): void { Response::success($this->service->create($this->input(), $actor), 201); }

    /** @param array{id: string, name: string, color: string, role: string} $actor */
    public function update(string $uuid, array $actor): void { Response::success($this->service->update($uuid, $this->input(), $actor)); }

    /** @param array{id: string, name: string, color: string, role: string} $actor */
    public function delete(string $uuid, array $actor): void
    {
        $this->service->delete($uuid, $actor);
        Response::noContent();
    }

    /** „Nur diesen Tag“: Die Serie fällt an einem Datum aus. @param array{id: string, role: string} $actor */
    public function skipDay(string $uuid, string $date, array $actor, bool $skipped): void
    {
        $this->service->skipDay($uuid, $date, $actor, $skipped);
        Response::noContent();
    }

    /** @return array<string, mixed> */
    private function input(): array
    {
        $raw = file_get_contents('php://input');
        try {
            $input = json_decode($raw === false ? '' : $raw, true, 512, JSON_THROW_ON_ERROR);
        } catch (\JsonException) {
            throw new AppException('VALIDATION_ERROR', 'Es wurde ein gültiger JSON-Request erwartet.', 400);
        }
        if (!is_array($input) || $input === [] || \FamilyHub\Core\ArrayShape::isList($input)) {
            throw new AppException('VALIDATION_ERROR', 'Es wurde ein JSON-Objekt erwartet.', 400);
        }
        return $input;
    }
}
