<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Config\Config;
use FamilyHub\Core\AppException;
use FamilyHub\Core\PublicUrl;
use FamilyHub\Repositories\MemoryEventRepository;
use FamilyHub\Repositories\MemoryShareRepository;

final class MemoryShareService
{
    private const PIN_PATTERN = '/^[0-9]{4,8}$/';
    private const UNLOCK_SECONDS = 1800;
    private const LOCK_SECONDS = 300;

    public function __construct(
        private MemoryShareRepository $shares,
        private MemoryEventRepository $events,
        private Config $config,
        private PublicUrl $urls
    ) {}

    /** @return list<array<string, mixed>> */
    public function list(string $eventUuid): array
    {
        $this->event($eventUuid);
        return $this->shares->forEvent($eventUuid);
    }

    /** @param array<string, mixed> $input @param array{id: string} $actor @return array<string, mixed> */
    public function create(string $eventUuid, array $input, array $actor): array
    {
        $this->event($eventUuid);
        $pin = trim((string) ($input['pin'] ?? ''));
        if ($pin !== '' && preg_match(self::PIN_PATTERN, $pin) !== 1) {
            throw new AppException('VALIDATION_ERROR', 'Die optionale PIN muss aus 4 bis 8 Ziffern bestehen.', 422);
        }
        $expiresAt = $this->expiry($input['expiresIn'] ?? '7d');
        $token = $this->token();
        $shareUuid = $this->uuid();
        $now = gmdate('c');
        $this->shares->create([
            'uuid' => $shareUuid,
            'event_uuid' => $eventUuid,
            'token_hash' => hash('sha256', $token),
            'pin_hash' => $pin === '' ? null : password_hash($pin, PASSWORD_DEFAULT),
            'expires_at' => $expiresAt,
            'created_by_member_uuid' => $actor['id'],
            'created_at' => $now,
        ]);
        $share = $this->shares->find($shareUuid) ?? throw new AppException('INTERNAL_ERROR', 'Der Freigabelink konnte nicht erstellt werden.', 500);
        return $share + ['url' => $this->urls->app('share/' . rawurlencode($token))];
    }

    public function revoke(string $eventUuid, string $shareUuid): void
    {
        $this->event($eventUuid);
        if (!$this->shares->revoke($eventUuid, $shareUuid, gmdate('c'))) {
            throw new AppException('NOT_FOUND', 'Der Freigabelink wurde nicht gefunden oder ist bereits widerrufen.', 404);
        }
    }

    /** @return array<string, mixed> */
    public function view(string $token): array
    {
        $share = $this->share($token);
        if ($share['pin_hash'] !== null && !$this->isUnlocked((string) $share['uuid'])) {
            return ['requiresPin' => true];
        }
        return $this->payload($share);
    }

    /** @param array<string, mixed> $input @return array<string, mixed> */
    public function unlock(string $token, array $input): array
    {
        $share = $this->share($token);
        $pin = trim((string) ($input['pin'] ?? ''));
        $lockedUntil = $share['locked_until'] === null ? 0 : strtotime((string) $share['locked_until']);
        if ($lockedUntil > time()) {
            throw new AppException('SHARE_PIN_RATE_LIMITED', 'Zu viele falsche PIN-Versuche. Bitte später erneut versuchen.', 429);
        }
        if ($share['pin_hash'] === null || !password_verify($pin, (string) $share['pin_hash'])) {
            $attempts = (int) $share['failed_attempts'] + 1;
            $lock = $attempts >= 5 ? gmdate('c', time() + self::LOCK_SECONDS) : null;
            $this->shares->recordFailure((string) $share['uuid'], $attempts >= 5 ? 0 : $attempts, $lock);
            throw new AppException('SHARE_PIN_INVALID', 'Die PIN ist nicht korrekt.', 401);
        }
        $this->shares->resetFailures((string) $share['uuid']);
        $_SESSION['memory_share_unlock'][(string) $share['uuid']] = time() + self::UNLOCK_SECONDS;
        return $this->payload($share);
    }

    /** @return array{path: string, mimeType: string, size: int, name: string} */
    public function mediaFile(string $token, string $mediaUuid): array
    {
        $share = $this->share($token);
        if ($share['pin_hash'] !== null && !$this->isUnlocked((string) $share['uuid'])) {
            throw new AppException('SHARE_PIN_REQUIRED', 'Für diesen Freigabelink ist eine PIN erforderlich.', 401);
        }
        $media = $this->events->findMedia($mediaUuid);
        if ($media === null || $media['eventId'] !== $share['event_uuid']) {
            throw new AppException('NOT_FOUND', 'Die Erinnerungsdatei wurde nicht gefunden.', 404);
        }
        $path = $this->config->memoryMediaPath() . DIRECTORY_SEPARATOR . (string) $share['event_uuid'] . DIRECTORY_SEPARATOR . (string) $media['storedName'];
        if (!is_file($path)) { throw new AppException('NOT_FOUND', 'Die Erinnerungsdatei wurde nicht gefunden.', 404); }
        return ['path' => $path, 'mimeType' => $media['mimeType'], 'size' => $media['size'], 'name' => $media['name']];
    }

    /** @return array<string, mixed> */
    private function payload(array $share): array
    {
        $event = $this->events->find((string) $share['event_uuid']);
        if ($event === null) { throw new AppException('NOT_FOUND', 'Das Erinnerungs-Event wurde nicht gefunden.', 404); }
        $this->shares->touch((string) $share['uuid'], gmdate('c'));
        return ['requiresPin' => false, 'event' => $event + ['media' => $this->events->media((string) $share['event_uuid'])]];
    }

    /** @return array<string, mixed> */
    private function share(string $token): array
    {
        if (preg_match('/^[A-Za-z0-9_-]{43}$/', $token) !== 1) {
            throw new AppException('SHARE_UNAVAILABLE', 'Dieser Freigabelink ist ungültig oder abgelaufen.', 410);
        }
        return $this->shares->activeByToken(hash('sha256', $token))
            ?? throw new AppException('SHARE_UNAVAILABLE', 'Dieser Freigabelink ist ungültig, abgelaufen oder wurde widerrufen.', 410);
    }

    /** @return array<string, mixed> */
    private function event(string $eventUuid): array
    {
        return $this->events->find($eventUuid) ?? throw new AppException('NOT_FOUND', 'Das Erinnerungs-Event wurde nicht gefunden.', 404);
    }

    private function isUnlocked(string $shareUuid): bool
    {
        $expiresAt = $_SESSION['memory_share_unlock'][$shareUuid] ?? 0;
        return is_int($expiresAt) && $expiresAt > time();
    }

    private function expiry(mixed $value): ?string
    {
        return match ((string) $value) {
            'never' => null,
            '1d' => gmdate('c', time() + 86400),
            '7d' => gmdate('c', time() + 604800),
            '30d' => gmdate('c', time() + 2592000),
            default => throw new AppException('VALIDATION_ERROR', 'Die Gültigkeit des Freigabelinks ist ungültig.', 422),
        };
    }

    private function token(): string { return rtrim(strtr(base64_encode(random_bytes(32)), '+/', '-_'), '='); }

    private function uuid(): string
    {
        $bytes = random_bytes(16); $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40); $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80); $hex = bin2hex($bytes);
        return sprintf('%s-%s-%s-%s-%s', substr($hex, 0, 8), substr($hex, 8, 4), substr($hex, 12, 4), substr($hex, 16, 4), substr($hex, 20));
    }
}
