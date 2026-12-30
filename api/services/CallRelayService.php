<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\SecretCipher;
use FamilyHub\Repositories\CallRelayRepository;

/** Mit Vermittler klappen Anrufe auch unterwegs. Ohne ihn finden sich die Geräte nur im selben Netz. */
final class CallRelayService
{
    /** So lange darf ein Gespräch höchstens dauern. */
    private const CALL_SECONDS = 6 * 3600;

    public function __construct(private CallRelayRepository $relay, private SecretCipher $cipher, private CallRelayClient $client) {}

    /** Zugang für einen Anruf. Streikt der Vermittler, geht es ohne ihn weiter. @return list<array{urls: list<string>, username?: string, credential?: string}> */
    public function servers(): array
    {
        $access = $this->relay->read();
        if ($access === null) { return []; }
        try {
            $servers = $this->client->servers($access['keyId'], $this->cipher->decrypt($access['token']), self::CALL_SECONDS);
            if ($access['refusedAt'] !== null) { $this->relay->markRefused(false); }
            return $servers;
        } catch (AppException $problem) {
            if ($problem->errorCode() === 'CALL_RELAY_REJECTED' && $access['refusedAt'] === null) { $this->relay->markRefused(true); }
            return [];
        }
    }

    /** @return array{connected: bool, refusedAt: string|null} */
    public function status(): array
    {
        $access = $this->relay->read();
        return ['connected' => $access !== null, 'refusedAt' => $access['refusedAt'] ?? null];
    }

    /** Prüft den Schlüssel erst bei Cloudflare, bevor er verschlüsselt gespeichert wird. @param array<string, mixed> $input @return array{connected: bool, refusedAt: string|null} */
    public function connect(array $input): array
    {
        $keyId = trim((string) ($input['keyId'] ?? ''));
        $token = preg_replace('/\s+|^Bearer\s+/i', '', (string) ($input['token'] ?? '')) ?? '';
        if (preg_match('/^[A-Za-z0-9_-]{16,80}$/', $keyId) !== 1) { throw new AppException('VALIDATION_ERROR', 'Die Schlüssel-ID sieht nicht richtig aus.', 422); }
        if (preg_match('/^[A-Za-z0-9._-]{20,500}$/', $token) !== 1) { throw new AppException('VALIDATION_ERROR', 'Das Geheimnis sieht nicht richtig aus.', 422); }
        $this->client->servers($keyId, $token, 60);
        $this->relay->save($keyId, $this->cipher->encrypt($token));
        return $this->status();
    }

    public function disconnect(): void { $this->relay->clear(); }
}
