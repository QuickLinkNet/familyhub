<?php
declare(strict_types=1);

namespace FamilyHub\Core;

/** Der Schlüssel eines Geräts im Browser. JavaScript kann ihn nicht lesen, fremde Seiten können ihn nicht mitschicken. */
final class DeviceCookie
{
    public const LIFETIME = 31536000;
    private const NAME = 'familyhub_device';

    public function read(): ?string
    {
        $value = $_COOKIE[self::NAME] ?? null;
        return is_string($value) && self::isToken($value) ? $value : null;
    }

    public static function isToken(string $value): bool
    {
        return preg_match('/^[A-Za-z0-9_-]{43}$/', $value) === 1;
    }

    public function write(string $token): void
    {
        $_COOKIE[self::NAME] = $token;
        $this->send($token, time() + self::LIFETIME);
    }

    public function clear(): void
    {
        if (!isset($_COOKIE[self::NAME])) { return; }
        unset($_COOKIE[self::NAME]);
        $this->send('', time() - 42000);
    }

    private function send(string $value, int $expires): void
    {
        if (PHP_SAPI === 'cli') { return; }
        setcookie(self::NAME, $value, [
            'expires' => $expires,
            'path' => '/',
            'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
    }
}
