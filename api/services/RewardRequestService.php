<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Repositories\RewardRepository;
use FamilyHub\Repositories\RewardRequestRepository;

/**
 * Kinder lösen Wünsche nicht selbst ein, sondern fragen an (Spec 22 §12 E2).
 * Erst wenn ein Elternteil oder Admin genehmigt, werden die Sterne gebucht.
 */
final class RewardRequestService
{
    private const ADULT_ROLES = ['ADMIN', 'PARENT'];

    public function __construct(
        private RewardRepository $rewards,
        private RewardRequestRepository $requests,
        private RewardService $dashboard
    ) {}

    /** @param array{id: string, role: string} $actor @return array<string, mixed> */
    public function create(string $rewardUuid, array $actor): array
    {
        if ($actor['role'] !== 'CHILD') {
            throw new AppException('FORBIDDEN', 'Nur Kinder fragen Wünsche an; Erwachsene lösen direkt ein.', 403);
        }
        $reward = $this->rewards->find($rewardUuid) ?? throw new AppException('NOT_FOUND', 'Den Wunsch gibt es nicht mehr im Regal.', 404);
        if ($this->requests->hasPending($actor['id'], $rewardUuid)) {
            throw new AppException('ALREADY_REQUESTED', 'Diesen Wunsch hast du schon angefragt.', 409);
        }
        $available = $this->rewards->balance($actor['id']) - $this->requests->reservedPoints($actor['id']);
        if ($available < (int) $reward['cost_points']) {
            throw new AppException('INSUFFICIENT_POINTS', 'Für diesen Wunsch fehlen noch Sterne.', 409);
        }
        $now = gmdate('c');
        try {
            $this->requests->create(['uuid' => $this->uuid(), 'reward_uuid' => $rewardUuid, 'member_uuid' => $actor['id'], 'created_at' => $now, 'updated_at' => $now]);
        } catch (\PDOException) {
            throw new AppException('ALREADY_REQUESTED', 'Diesen Wunsch hast du schon angefragt.', 409);
        }
        return $this->dashboard->dashboard($actor);
    }

    /** @param array{id: string, role: string} $actor @return array<string, mixed> */
    public function withdraw(string $uuid, array $actor): array
    {
        $request = $this->requireRequest($uuid);
        if ($request['member']['id'] !== $actor['id']) {
            throw new AppException('FORBIDDEN', 'Du kannst nur eigene Anfragen zurückziehen.', 403);
        }
        $this->closeOrFail($uuid, 'WITHDRAWN', $actor['id'], null);
        return $this->dashboard->dashboard($actor);
    }

    /** @param array<string, mixed> $input @param array{id: string, role: string} $actor @return array<string, mixed> */
    public function decline(string $uuid, array $input, array $actor): array
    {
        $this->requireAdult($actor);
        $this->requireRequest($uuid);
        $reason = trim((string) ($input['reason'] ?? ''));
        if (mb_strlen($reason) > 160) {
            throw new AppException('VALIDATION_ERROR', 'Die Begründung darf höchstens 160 Zeichen lang sein.', 422);
        }
        $this->closeOrFail($uuid, 'DECLINED', $actor['id'], $reason === '' ? null : $reason);
        return $this->dashboard->dashboard($actor);
    }

    /** @param array{id: string, role: string} $actor @return array<string, mixed> */
    public function approve(string $uuid, array $actor): array
    {
        $this->requireAdult($actor);
        $request = $this->requireRequest($uuid);
        $reward = $this->rewards->find((string) $request['reward']['id']);
        if ($reward === null) {
            throw new AppException('REWARD_GONE', 'Diesen Wunsch gibt es nicht mehr im Regal. Lehne die Anfrage bitte ab.', 409);
        }
        $cost = (int) $reward['cost_points'];
        $result = $this->requests->approve($uuid, [
            'uuid' => $this->uuid(), 'member_uuid' => $request['member']['id'], 'reward_uuid' => $reward['uuid'],
            'entry_type' => 'REDEEMED', 'points_delta' => -$cost, 'reason' => 'Eingelöst: ' . $reward['title'],
            'created_by_member_uuid' => $actor['id'], 'created_at' => gmdate('c'),
        ], $cost);
        if ($result === RewardRequestRepository::NOT_PENDING) {
            throw new AppException('REQUEST_CLOSED', 'Diese Anfrage ist schon erledigt.', 409);
        }
        if ($result === RewardRequestRepository::INSUFFICIENT) {
            $balance = $this->rewards->balance((string) $request['member']['id']);
            throw new AppException('INSUFFICIENT_POINTS', sprintf('%s hat nur noch %d %s – für „%s“ braucht es %d.', $request['member']['name'], $balance, $balance === 1 ? 'Stern' : 'Sterne', $reward['title'], $cost), 409);
        }
        return $this->dashboard->dashboard($actor);
    }

    /** @param array{id: string, role: string} $actor */
    private function requireAdult(array $actor): void
    {
        if (!in_array($actor['role'], self::ADULT_ROLES, true)) {
            throw new AppException('FORBIDDEN', 'Nur Eltern können Wunschanfragen entscheiden.', 403);
        }
    }

    /** @return array<string, mixed> */
    private function requireRequest(string $uuid): array
    {
        return $this->requests->find($uuid) ?? throw new AppException('NOT_FOUND', 'Die Anfrage wurde nicht gefunden.', 404);
    }

    private function closeOrFail(string $uuid, string $status, string $actorId, ?string $reason): void
    {
        if (!$this->requests->close($uuid, $status, $actorId, $reason)) {
            throw new AppException('REQUEST_CLOSED', 'Diese Anfrage ist schon erledigt.', 409);
        }
    }

    private function uuid(): string
    {
        $bytes = random_bytes(16);
        $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40);
        $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80);
        $hex = bin2hex($bytes);
        return sprintf('%s-%s-%s-%s-%s', substr($hex, 0, 8), substr($hex, 8, 4), substr($hex, 12, 4), substr($hex, 16, 4), substr($hex, 20));
    }
}
