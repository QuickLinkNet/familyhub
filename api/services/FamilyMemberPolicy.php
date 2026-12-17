<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Models\FamilyMember;

/** Wer welches Profil verwalten darf. `$actor` ist immer der angemeldete Benutzer aus `AuthService`. */
final class FamilyMemberPolicy
{
    /** @param array{id: string, role: string} $actor */
    public static function assertMayManage(array $actor, string $targetRole): void
    {
        if ($targetRole === 'ADMIN' && $actor['role'] !== 'ADMIN') {
            throw new AppException('ADMIN_REQUIRED', 'Das darf nur ein Admin.', 403);
        }
    }

    /**
     * Ein Haushalt ohne aktiven Admin wäre nicht mehr verwaltbar, deshalb darf dort ein Elternteil die Rolle vergeben.
     *
     * @param array{id: string, role: string} $actor
     */
    public static function assertMayAssign(array $actor, string $role, int $activeAdmins): void
    {
        if ($activeAdmins > 0) {
            self::assertMayManage($actor, $role);
        }
    }

    /** @param array{id: string, role: string} $actor */
    public static function assertNotPausingSelf(array $actor, string $memberId, bool $staysActive): void
    {
        if (!$staysActive && $actor['id'] === $memberId) {
            throw new AppException('SELF_PAUSE_FORBIDDEN', 'Du kannst dein eigenes Profil nicht pausieren.', 409);
        }
    }

    /** @param array{id: string, role: string} $actor */
    public static function assertNotDeletingSelf(array $actor, string $memberId): void
    {
        if ($actor['id'] === $memberId) {
            throw new AppException('SELF_DELETE_FORBIDDEN', 'Das aktuell angemeldete Profil kann nicht gelöscht werden.', 409);
        }
    }

    public static function assertAdminRemains(FamilyMember $existing, bool $staysActiveAdmin, int $activeAdmins): void
    {
        if ($existing->role === 'ADMIN' && $existing->isActive && !$staysActiveAdmin && $activeAdmins <= 1) {
            throw new AppException('LAST_ADMIN_REQUIRED', 'Mindestens ein Admin muss bleiben.', 409);
        }
    }
}
