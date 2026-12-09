<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Config\Config;
use FamilyHub\Core\AppException;
use FamilyHub\Core\PublicUrl;
use FamilyHub\Core\SecretCipher;
use FamilyHub\Repositories\MemoryAlbumShareRepository;
use FamilyHub\Repositories\MemoryEventRepository;

final class MemoryAlbumShareService
{
    private const PIN_PATTERN = '/^[0-9]{4,8}$/';
    private const UNLOCK_SECONDS = 1800;
    private const LOCK_SECONDS = 300;
    private const SCOPE_ALL = 'ALL';
    private const SCOPE_SELECTED = 'SELECTED';

    public function __construct(
        private MemoryAlbumShareRepository $shares,
        private MemoryEventRepository $events,
        private Config $config,
        private PublicUrl $urls,
        private SecretCipher $cipher
    ) {}

    /** @return list<array<string, mixed>> */
    public function list(): array
    {
        return array_map(function (array $share): array {
            $ciphertext = $this->shares->tokenCiphertext((string) $share['id']);
            if ($ciphertext !== null) {
                try { $share['url'] = $this->url($this->cipher->decrypt($ciphertext)); }
                catch (AppException) { $share['url'] = null; }
            } else { $share['url'] = null; }
            return $share;
        }, $this->shares->all());
    }

    /** @param array<string, mixed> $input @param array{id: string} $actor @return array<string, mixed> */
    public function create(array $input, array $actor): array
    {
        $selection = $this->selection($input);
        $pin = $this->pin($input['pin'] ?? null);
        $token = $this->token();
        $uuid = $this->uuid();
        $this->shares->create([
            'uuid' => $uuid,
            'token_hash' => hash('sha256', $token),
            'token_ciphertext' => $this->cipher->encrypt($token),
            'pin_hash' => $pin === null ? null : password_hash($pin, PASSWORD_DEFAULT),
            'expires_at' => $this->expiry($input['expiresIn'] ?? '7d'),
            'scope' => $selection['scope'],
            'created_by_member_uuid' => $actor['id'],
            'created_at' => gmdate('c'),
        ]);
        if ($selection['scope'] === self::SCOPE_SELECTED) { $this->shares->replaceEvents($uuid, $selection['eventIds']); }
        $share = $this->shares->find($uuid) ?? throw new AppException('INTERNAL_ERROR', 'Der Familienalbum-Link konnte nicht erstellt werden.', 500);
        return $share + ['url' => $this->url($token)];
    }

    /** @param array<string, mixed> $input @return array<string, mixed> */
    public function update(string $uuid, array $input): array
    {
        $current = $this->shares->find($uuid);
        if ($current === null || $current['revokedAt'] !== null) { throw new AppException('NOT_FOUND', 'Der Familienalbum-Link wurde nicht gefunden oder ist bereits widerrufen.', 404); }
        $selection = $this->selection($input, $current);
        $pinHash = $this->updatedPinHash($uuid, $input, $current['hasPin']);
        $expiresAt = array_key_exists('expiresIn', $input) ? $this->expiry($input['expiresIn']) : $current['expiresAt'];
        $this->shares->update($uuid, ['pin_hash' => $pinHash, 'expires_at' => $expiresAt, 'scope' => $selection['scope']]);
        $this->shares->replaceEvents($uuid, $selection['scope'] === self::SCOPE_SELECTED ? $selection['eventIds'] : []);
        $share = $this->shares->find($uuid) ?? throw new AppException('INTERNAL_ERROR', 'Die Freigabe konnte nicht aktualisiert werden.', 500);
        $ciphertext = $this->shares->tokenCiphertext($uuid);
        if ($ciphertext !== null) { $share['url'] = $this->url($this->cipher->decrypt($ciphertext)); }
        else { $share['url'] = null; }
        return $share;
    }

    public function revoke(string $uuid): void
    {
        if (!$this->shares->revoke($uuid, gmdate('c'))) {
            throw new AppException('NOT_FOUND', 'Der Familienalbum-Link wurde nicht gefunden oder ist bereits widerrufen.', 404);
        }
    }

    /** @return array<string, mixed> */
    public function view(string $token): array
    {
        $share = $this->share($token);
        if ($this->needsPin($share)) { return ['requiresPin' => true]; }
        return $this->payload($share);
    }

    /** @param array<string, mixed> $input @return array<string, mixed> */
    public function unlock(string $token, array $input): array
    {
        $share = $this->share($token);
        $pin = trim((string) ($input['pin'] ?? ''));
        $lockedUntil = $share['locked_until'] === null ? 0 : strtotime((string) $share['locked_until']);
        if ($lockedUntil > time()) { throw new AppException('SHARE_PIN_RATE_LIMITED', 'Zu viele falsche PIN-Versuche. Bitte später erneut versuchen.', 429); }
        if ($share['pin_hash'] === null || !password_verify($pin, (string) $share['pin_hash'])) {
            $attempts = (int) $share['failed_attempts'] + 1;
            $lock = $attempts >= 5 ? gmdate('c', time() + self::LOCK_SECONDS) : null;
            $this->shares->recordFailure((string) $share['uuid'], $attempts >= 5 ? 0 : $attempts, $lock);
            throw new AppException('SHARE_PIN_INVALID', 'Die PIN ist nicht korrekt.', 401);
        }
        $this->shares->resetFailures((string) $share['uuid']);
        $_SESSION['memory_album_share_unlock'][(string) $share['uuid']] = time() + self::UNLOCK_SECONDS;
        return $this->payload($share);
    }

    /** @return array<string, mixed> */
    public function event(string $token, string $eventUuid): array
    {
        $share = $this->share($token); $this->assertUnlocked($share); $this->assertAllowed($share, $eventUuid);
        $event = $this->events->find($eventUuid) ?? throw new AppException('NOT_FOUND', 'Das Erinnerungs-Event wurde nicht gefunden.', 404);
        return $event + ['media' => $this->events->media($eventUuid)];
    }

    /** @return array{path: string, mimeType: string, size: int, name: string} */
    public function mediaFile(string $token, string $mediaUuid): array
    {
        $share = $this->share($token); $this->assertUnlocked($share);
        $media = $this->events->findMedia($mediaUuid) ?? throw new AppException('NOT_FOUND', 'Die Erinnerungsdatei wurde nicht gefunden.', 404);
        $this->assertAllowed($share, (string) $media['eventId']);
        $path = $this->config->memoryMediaPath() . DIRECTORY_SEPARATOR . (string) $media['eventId'] . DIRECTORY_SEPARATOR . (string) $media['storedName'];
        if (!is_file($path)) { throw new AppException('NOT_FOUND', 'Die Erinnerungsdatei wurde nicht gefunden.', 404); }
        return ['path' => $path, 'mimeType' => $media['mimeType'], 'size' => $media['size'], 'name' => $media['name']];
    }

    /** @return array<string, mixed> */
    private function payload(array $share): array
    {
        $this->shares->touch((string) $share['uuid'], gmdate('c'));
        $events = $this->events->events();
        if (($share['scope'] ?? self::SCOPE_ALL) === self::SCOPE_SELECTED) {
            $allowed = array_flip($this->shares->eventIds((string) $share['uuid']));
            $events = array_values(array_filter($events, static fn (array $event): bool => isset($allowed[$event['id']])));
        }
        return ['requiresPin' => false, 'events' => $events];
    }

    /** @return array<string, mixed> */
    private function share(string $token): array
    {
        if (preg_match('/^[A-Za-z0-9_-]{43}$/', $token) !== 1) { throw new AppException('SHARE_UNAVAILABLE', 'Dieser Familienalbum-Link ist ungültig oder abgelaufen.', 410); }
        return $this->shares->activeByToken(hash('sha256', $token)) ?? throw new AppException('SHARE_UNAVAILABLE', 'Dieser Familienalbum-Link ist ungültig, abgelaufen oder wurde widerrufen.', 410);
    }

    /** @param array<string, mixed> $share */
    private function assertAllowed(array $share, string $eventUuid): void
    {
        if (($share['scope'] ?? self::SCOPE_ALL) === self::SCOPE_SELECTED && !in_array($eventUuid, $this->shares->eventIds((string) $share['uuid']), true)) {
            throw new AppException('NOT_FOUND', 'Dieses Erinnerungs-Event ist für den Link nicht freigegeben.', 404);
        }
    }

    /** @param array<string, mixed> $input @param array<string, mixed>|null $current @return array{scope: string, eventIds: list<string>} */
    private function selection(array $input, ?array $current = null): array
    {
        $scope = strtoupper((string) ($input['scope'] ?? ($current['scope'] ?? self::SCOPE_ALL)));
        if (!in_array($scope, [self::SCOPE_ALL, self::SCOPE_SELECTED], true)) { throw new AppException('VALIDATION_ERROR', 'Der Freigabeumfang ist ungültig.', 422); }
        if ($scope === self::SCOPE_ALL) { return ['scope' => $scope, 'eventIds' => []]; }
        $eventIds = $input['eventIds'] ?? ($current['eventIds'] ?? []);
        if (!is_array($eventIds) || $eventIds === [] || count($eventIds) > 100) { throw new AppException('VALIDATION_ERROR', 'Wähle mindestens ein und höchstens 100 Alben aus.', 422); }
        $eventIds = array_values(array_unique(array_filter(array_map('strval', $eventIds), static fn (string $id): bool => $id !== '')));
        $available = array_flip(array_map(static fn (array $event): string => (string) $event['id'], $this->events->events()));
        foreach ($eventIds as $eventId) { if (!isset($available[$eventId])) { throw new AppException('VALIDATION_ERROR', 'Ein ausgewähltes Album existiert nicht mehr.', 422); } }
        return ['scope' => $scope, 'eventIds' => $eventIds];
    }

    private function pin(mixed $value): ?string
    {
        $pin = trim((string) ($value ?? ''));
        if ($pin !== '' && preg_match(self::PIN_PATTERN, $pin) !== 1) { throw new AppException('VALIDATION_ERROR', 'Die optionale PIN muss aus 4 bis 8 Ziffern bestehen.', 422); }
        return $pin === '' ? null : $pin;
    }

    private function updatedPinHash(string $uuid, array $input, bool $hasPin): ?string
    {
        if (($input['removePin'] ?? false) === true) { return null; }
        if (!array_key_exists('pin', $input) || trim((string) $input['pin']) === '') { return $hasPin ? $this->shares->pinHash($uuid) : null; }
        $pin = $this->pin($input['pin']);
        return $pin === null ? null : password_hash($pin, PASSWORD_DEFAULT);
    }

    private function expiry(mixed $value): ?string
    {
        return match ((string) $value) {
            'never' => null, '1d' => gmdate('c', time() + 86400), '7d' => gmdate('c', time() + 604800), '30d' => gmdate('c', time() + 2592000),
            default => throw new AppException('VALIDATION_ERROR', 'Die Gültigkeit des Familienalbum-Links ist ungültig.', 422),
        };
    }

    private function needsPin(array $share): bool { return $share['pin_hash'] !== null && !$this->isUnlocked((string) $share['uuid']); }
    private function assertUnlocked(array $share): void { if ($this->needsPin($share)) { throw new AppException('SHARE_PIN_REQUIRED', 'Für diesen Familienalbum-Link ist eine PIN erforderlich.', 401); } }
    private function isUnlocked(string $uuid): bool { $expiresAt = $_SESSION['memory_album_share_unlock'][$uuid] ?? 0; return is_int($expiresAt) && $expiresAt > time(); }
    private function url(string $token): string { return $this->urls->app('album-share/' . rawurlencode($token)); }
    private function token(): string { return rtrim(strtr(base64_encode(random_bytes(32)), '+/', '-_'), '='); }
    private function uuid(): string { $bytes = random_bytes(16); $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40); $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80); $hex = bin2hex($bytes); return sprintf('%s-%s-%s-%s-%s', substr($hex, 0, 8), substr($hex, 8, 4), substr($hex, 12, 4), substr($hex, 16, 4), substr($hex, 20)); }
}
