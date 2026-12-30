<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\ChildKey;
use FamilyHub\Core\PublicUrl;
use FamilyHub\Core\SecretCipher;
use FamilyHub\Core\Uuid;
use FamilyHub\Repositories\AuthRepository;
use FamilyHub\Repositories\ChildAddressRepository;

/**
 * Die eigene Adresse eines Kindes. Eltern tragen sie in der Kindersicherung des Tablets ein, danach öffnet jeder Aufruf
 * sein Profil. Dahinter steht ein Eintrag der Geräteliste: Wer ihn dort abmeldet, schaltet auch die Adresse ab.
 */
final class ChildAddressService
{
    public function __construct(private ChildAddressRepository $addresses, private AuthRepository $auth, private RememberedDevice $remembered, private SecretCipher $cipher, private PublicUrl $urls) {}

    /** @param array{id: string, role: string} $actor @return array{url: string|null, usedAt: string|null} */
    public function read(array $actor, string $memberId): array
    {
        $this->requireChild($actor, $memberId);
        $address = $this->addresses->find($memberId, gmdate('c'));
        if ($address === null) { return ['url' => null, 'usedAt' => null]; }
        return [
            'url' => $this->urls->app('kind/' . $this->cipher->decrypt($address['key'])),
            'usedAt' => $address['lastSeenAt'] === $address['createdAt'] ? null : $address['lastSeenAt'],
        ];
    }

    /** Legt eine neue Adresse an, die bisherige gilt ab sofort nicht mehr. @param array{id: string, role: string} $actor @return array{url: string|null, usedAt: string|null} */
    public function create(array $actor, string $memberId): array
    {
        $key = ChildKey::create();
        $encrypted = $this->cipher->encrypt($key);
        $this->remove($actor, $memberId);
        $deviceId = Uuid::v4();
        $now = gmdate('c');
        $this->auth->registerDevice([
            'uuid' => $deviceId,
            'member_uuid' => $memberId,
            'session_hash' => hash('sha256', $deviceId),
            'label' => 'Eigene Adresse',
            'user_agent' => '',
            'created_at' => $now,
            'last_seen_at' => $now,
        ]);
        $this->remembered->issueStartKey($deviceId, (string) ChildKey::deviceToken($key));
        $this->addresses->save($memberId, $deviceId, $encrypted);
        return $this->read($actor, $memberId);
    }

    /** @param array{id: string, role: string} $actor */
    public function remove(array $actor, string $memberId): void
    {
        $this->requireChild($actor, $memberId);
        $address = $this->addresses->find($memberId, gmdate('c'));
        if ($address !== null) { $this->auth->revokeDevice($address['deviceId'], gmdate('c')); }
        $this->addresses->delete($memberId);
    }

    /** @param array{id: string, role: string} $actor */
    private function requireChild(array $actor, string $memberId): void
    {
        $credential = $this->auth->credential($memberId);
        if ($credential === null) { throw new AppException('MEMBER_NOT_FOUND', 'Das ausgewählte Familienprofil ist nicht aktiv.', 404); }
        FamilyMemberPolicy::assertMayManage($actor, (string) $credential['role']);
        if ($credential['role'] !== 'CHILD') { throw new AppException('CHILD_REQUIRED', 'Eine eigene Adresse gibt es nur für Kinder.', 422); }
    }
}
