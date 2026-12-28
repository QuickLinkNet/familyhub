<?php
declare(strict_types=1);

namespace FamilyHub\Controllers;

use FamilyHub\Core\AppException;
use FamilyHub\Core\Response;
use FamilyHub\Services\AuthService;
use FamilyHub\Services\FamilyMemberService;

final class FamilyMemberController
{
    public function __construct(private FamilyMemberService $service, private AuthService $auth) {}
    public function index(): void { Response::success($this->service->list()); }
    /** @param array{id: string, role: string} $actor */
    public function create(array $actor): void { Response::success($this->service->create($actor, $this->input()), 201); }
    /** @param array{id: string, role: string} $actor */
    public function update(array $actor, string $uuid): void
    {
        $input = $this->input();
        $member = $this->service->update($actor, $uuid, $input);
        if ($this->service->changesSecret($input)) { $this->auth->signOutElsewhere($uuid); }
        Response::success($member);
    }
    /** @param array{id: string, role: string} $actor */
    public function delete(array $actor, string $uuid): void { $this->service->delete($actor, $uuid); Response::noContent(); }

    /** @return array<string, mixed> */
    private function input(): array
    {
        $raw = file_get_contents('php://input');
        try {
            $input = json_decode($raw === false ? '' : $raw, true, 512, JSON_THROW_ON_ERROR);
        } catch (\JsonException $exception) {
            throw new AppException('VALIDATION_ERROR', 'Es wurde ein gültiger JSON-Request erwartet.', 400);
        }
        if (!is_array($input) || $input === [] || array_keys($input) === range(0, count($input) - 1)) {
            throw new AppException('VALIDATION_ERROR', 'Es wurde ein JSON-Objekt erwartet.', 400);
        }
        return $input;
    }
}
