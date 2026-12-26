<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\PublicUrl;
use FamilyHub\Core\SecretCipher;

/** Gemeinsame Regeln für Album- und Familienlinks: PIN, Gültigkeit, Schlüssel und Adresse. */
final class ShareLinkRules
{
    private const PIN_PATTERN = '/^[0-9]{4,8}$/';
    private const DAYS = ['1d' => 1, '7d' => 7, '30d' => 30];

    public function __construct(private SecretCipher $cipher, private PublicUrl $urls) {}

    /** @param array<string, mixed> $input */
    public function pinHash(array $input): ?string
    {
        $pin = trim((string) ($input['pin'] ?? ''));
        if ($pin !== '' && preg_match(self::PIN_PATTERN, $pin) !== 1) {
            throw new AppException('VALIDATION_ERROR', 'Die optionale PIN muss aus 4 bis 8 Ziffern bestehen.', 422);
        }
        return $pin === '' ? null : password_hash($pin, PASSWORD_DEFAULT);
    }

    /** Ohne neue PIN bleibt die bisherige, `removePin` nimmt sie weg. @param array<string, mixed> $input */
    public function updatedPinHash(array $input, ?string $current): ?string
    {
        if (($input['removePin'] ?? false) === true) { return null; }
        return $this->pinHash($input) ?? $current;
    }

    /** @param array<string, mixed> $input */
    public function expiresAt(array $input): ?string
    {
        $value = (string) ($input['expiresIn'] ?? '7d');
        if ($value === 'never') { return null; }
        $days = self::DAYS[$value] ?? throw new AppException('VALIDATION_ERROR', 'Die Gültigkeit des Freigabelinks ist ungültig.', 422);
        return gmdate('c', time() + $days * 86400);
    }

    /** Ohne neue Wahl bleibt das bisherige Ende. @param array<string, mixed> $input */
    public function updatedExpiresAt(array $input, ?string $current): ?string
    {
        return array_key_exists('expiresIn', $input) ? $this->expiresAt($input) : $current;
    }

    /** Neuer Schlüssel: der Hash zum Wiederfinden, verschlüsselt zum späteren Kopieren. @return array{token: string, hash: string, ciphertext: string} */
    public function newToken(): array
    {
        $token = rtrim(strtr(base64_encode(random_bytes(32)), '+/', '-_'), '=');
        return ['token' => $token, 'hash' => hash('sha256', $token), 'ciphertext' => $this->cipher->encrypt($token)];
    }

    public function address(string $page, string $token): string { return $this->urls->app($page . '/' . rawurlencode($token)); }

    /** `null`, wenn die Adresse nie gespeichert wurde oder nicht mehr lesbar ist. */
    public function savedAddress(string $page, ?string $ciphertext): ?string
    {
        if ($ciphertext === null) { return null; }
        try { return $this->address($page, $this->cipher->decrypt($ciphertext)); }
        catch (AppException) { return null; }
    }
}
