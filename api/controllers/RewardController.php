<?php
declare(strict_types=1);

namespace FamilyHub\Controllers;

use FamilyHub\Core\AppException;
use FamilyHub\Core\Response;
use FamilyHub\Services\RewardRequestService;
use FamilyHub\Services\RewardService;

final class RewardController
{
    public function __construct(private RewardService $service, private RewardRequestService $requests) {}

    /** @param array{id: string, name: string, color: string, role: string} $actor */
    public function index(array $actor): void { Response::success($this->service->dashboard($actor)); }

    /** @param array{id: string, name: string, color: string, role: string} $actor */
    public function create(array $actor): void { Response::success($this->service->create($this->input(), $actor), 201); }

    /** @param array{id: string, name: string, color: string, role: string} $actor */
    public function redeem(string $uuid, array $actor): void
    {
        // Ältere Clients rufen auch für Kinder „redeem“ auf: Daraus wird eine Anfrage an die Eltern.
        if ($actor['role'] === 'CHILD') { $this->request($uuid, $actor); return; }
        Response::success($this->service->redeem($uuid, $this->input(true), $actor));
    }

    /** @param array{id: string, name: string, color: string, role: string} $actor */
    public function request(string $rewardUuid, array $actor): void { Response::success($this->requests->create($rewardUuid, $actor), 201); }

    /** @param array{id: string, name: string, color: string, role: string} $actor */
    public function withdrawRequest(string $uuid, array $actor): void { Response::success($this->requests->withdraw($uuid, $actor)); }

    /** @param array{id: string, name: string, color: string, role: string} $actor */
    public function approveRequest(string $uuid, array $actor): void { Response::success($this->requests->approve($uuid, $actor)); }

    /** @param array{id: string, name: string, color: string, role: string} $actor */
    public function declineRequest(string $uuid, array $actor): void { Response::success($this->requests->decline($uuid, $this->input(true), $actor)); }

    /** @param array{id: string, name: string, color: string, role: string} $actor */
    public function bonus(array $actor): void { Response::success($this->service->bonus($this->input(), $actor), 201); }

    public function delete(string $uuid): void { $this->service->delete($uuid); Response::noContent(); }

    /** @return array<string, mixed> */
    private function input(bool $allowEmpty = false): array
    {
        $raw = file_get_contents('php://input');
        try { $input = json_decode($raw === false || $raw === '' ? '{}' : $raw, true, 512, JSON_THROW_ON_ERROR); }
        catch (\JsonException) { throw new AppException('VALIDATION_ERROR', 'Es wurde ein gültiger JSON-Request erwartet.', 400); }
        if (!is_array($input) || \FamilyHub\Core\ArrayShape::isList($input) || (!$allowEmpty && $input === [])) {
            throw new AppException('VALIDATION_ERROR', 'Es wurde ein JSON-Objekt erwartet.', 400);
        }
        return $input;
    }
}
