<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\SecretCipher;
use FamilyHub\Repositories\CallRelayRepository;

/** Mit Vermittler klappen Anrufe auch unterwegs. Ohne ihn finden sich die Geräte nur im selben Netz. */
final class CallRelayService
{
    public function __construct(private CallRelayRepository $relay, private SecretCipher $cipher, private CallRelayClient $client, private CallRelayBudget $budget) {}

    /** Zugang für einen Anruf. Streikt der Vermittler oder ist die Freimenge aufgebraucht, geht es ohne ihn weiter. @return list<array{urls: list<string>, username?: string, credential?: string}> */
    public function servers(string $callId): array
    {
        $access = $this->relay->read();
        if ($access === null) { return []; }
        $this->settle();
        $booking = $this->budget->reserve($callId);
        if ($booking === null) { return []; }
        try {
            $servers = $this->client->servers($access['keyId'], $this->cipher->decrypt($access['token']), CallRelayBudget::CALL_SECONDS);
            $username = array_column($servers, 'username')[0] ?? null;
            if ($username !== null) { $this->budget->issued($booking, $username); }
            // Falls inzwischen schon aufgelegt wurde.
            $this->settle();
            if ($access['refusedAt'] !== null) { $this->relay->markRefused(false); }
            return $servers;
        } catch (AppException $problem) {
            // Bei einer Störung kann der Zugang trotzdem entstanden sein. Dann bleibt er gebucht.
            if ($problem->errorCode() === 'CALL_RELAY_REJECTED') { $this->budget->cancel($booking); }
            if ($problem->errorCode() === 'CALL_RELAY_REJECTED' && $access['refusedAt'] === null) { $this->relay->markRefused(true); }
            return [];
        }
    }

    /** Nach dem Auflegen: Widerrufene Zugänge können nichts mehr verbrauchen. */
    public function settle(): void
    {
        $access = $this->relay->read();
        if ($access === null) { return; }
        $this->budget->settle(fn (string $username): bool => $this->client->revoke($access['keyId'], $this->cipher->decrypt($access['token']), $username));
    }

    /** @return array{connected: bool, refusedAt: string|null, usage: array{gigabytes: float, limit: int, isUsedUp: bool}} */
    public function status(): array
    {
        $access = $this->relay->read();
        return ['connected' => $access !== null, 'refusedAt' => $access['refusedAt'] ?? null, 'usage' => $this->budget->status()];
    }

    /** Prüft den Schlüssel erst bei Cloudflare, bevor er verschlüsselt gespeichert wird. @param array<string, mixed> $input @return array{connected: bool, refusedAt: string|null, usage: array{gigabytes: float, limit: int, isUsedUp: bool}} */
    public function connect(array $input): array
    {
        $keyId = trim((string) ($input['keyId'] ?? ''));
        $token = preg_replace('/\s+|^Bearer\s+/i', '', (string) ($input['token'] ?? '')) ?? '';
        if (preg_match('/^[A-Za-z0-9_-]{16,80}$/', $keyId) !== 1) { throw new AppException('VALIDATION_ERROR', 'Die Schlüssel-ID sieht nicht richtig aus.', 422); }
        if (preg_match('/^[A-Za-z0-9._-]{20,500}$/', $token) !== 1) { throw new AppException('VALIDATION_ERROR', 'Das Geheimnis sieht nicht richtig aus.', 422); }
        $this->client->servers($keyId, $token, 60);
        $this->settle();
        $this->budget->letGo();
        $this->relay->save($keyId, $this->cipher->encrypt($token));
        return $this->status();
    }

    public function disconnect(): void
    {
        $this->settle();
        $this->budget->letGo();
        $this->relay->clear();
    }
}
