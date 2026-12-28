<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\Base64Url;
use FamilyHub\Core\DeviceCookie;
use FamilyHub\Repositories\DeviceTokenRepository;

/**
 * „Angemeldet bleiben“: Läuft die Sitzung ab, öffnet der Schlüssel des Geräts still eine neue.
 * Der Schlüssel wechselt nicht bei jeder Nutzung. Sonst würde eine im Funkloch verlorene Antwort das Handy abmelden.
 */
final class RememberedDevice
{
    public function __construct(private DeviceTokenRepository $tokens, private DeviceCookie $cookie) {}

    /** @return string CSRF-Token, das zu diesem Gerät gehört */
    public function remember(string $deviceUuid): string
    {
        $token = Base64Url::token();
        $this->tokens->save($deviceUuid, $this->hash($token), gmdate('c'), $this->expiry());
        $this->cookie->write($token);
        return $this->csrf($token);
    }

    /** @return array{device_uuid: string, member_uuid: string, is_start_key: int, csrf: string}|null */
    public function resume(): ?array
    {
        $token = $this->cookie->read();
        if ($token === null) { return null; }
        $row = $this->tokens->find($this->hash($token), gmdate('c'));
        if ($row === null) {
            $this->cookie->clear();
            return null;
        }
        $this->renew();
        return $row + ['csrf' => $this->csrf($token)];
    }

    /**
     * Der Schlüssel dieses Geräts für das Symbol auf dem Startbildschirm.
     * @return array{key: string, csrf: string}
     */
    public function startKey(string $deviceUuid): array
    {
        $token = $this->cookie->read();
        if ($token === null || ($this->tokens->find($this->hash($token), gmdate('c'))['device_uuid'] ?? null) !== $deviceUuid) {
            $this->remember($deviceUuid);
            $token = (string) $this->cookie->read();
        }
        $this->tokens->markAsStartKey($this->hash($token));
        return ['key' => $token, 'csrf' => $this->csrf($token)];
    }

    /** Wem gehört dieser Startschlüssel? Ein gewöhnlicher Geräteschlüssel gilt hier nicht. @return array{device_uuid: string, member_uuid: string, is_start_key: int}|null */
    public function startKeyOwner(string $key): ?array
    {
        $row = DeviceCookie::isToken($key) ? $this->tokens->find($this->hash($key), gmdate('c')) : null;
        return $row !== null && (bool) $row['is_start_key'] ? $row : null;
    }

    /** Legt den Startschlüssel in diesen Browser, `resume` öffnet damit die Sitzung. */
    public function adopt(string $key): void { $this->cookie->write($key); }

    public function hasStartKey(string $deviceUuid): bool { return $this->tokens->hasStartKey($deviceUuid); }

    /** Verlängert den Schlüssel wieder auf ein Jahr. */
    public function renew(): void
    {
        $token = $this->cookie->read();
        if ($token === null) { return; }
        $this->tokens->extend($this->hash($token), $this->expiry());
        $this->cookie->write($token);
    }

    /** Dieses Gerät vergessen. Ein Startschlüssel gilt weiter, nur der Browser kennt ihn nicht mehr. */
    public function forget(?string $deviceUuid = null): void
    {
        if ($deviceUuid !== null) { $this->tokens->delete($deviceUuid); }
        $this->cookie->clear();
    }

    /** Bleibt über neue Sitzungen gleich, damit eine offene App nach dem stillen Anmelden weiter speichern kann. */
    private function csrf(string $token): string { return hash_hmac('sha256', 'csrf', $token); }
    private function hash(string $token): string { return hash('sha256', $token); }
    private function expiry(): string { return gmdate('c', time() + DeviceCookie::LIFETIME); }
}
