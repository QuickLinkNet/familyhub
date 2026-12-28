<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\Base64Url;
use FamilyHub\Core\Cbor;
use FamilyHub\Core\PublicUrl;

/** Prüft die Antworten des Handys nach WebAuthn Level 2. Nur ES256, das können Android und iPhone. */
final class PasskeyVerifier
{
    public const ALGORITHM = -7;
    private const PRESENT = 0x01;
    private const VERIFIED = 0x04;
    private const HAS_CREDENTIAL = 0x40;
    private const EC_PREFIX = '3059301306072a8648ce3d020106082a8648ce3d030107034200';

    public function __construct(private PublicUrl $urls) {}

    /** Der Name, an den das Handy den Schlüssel bindet. Auf einer nachgebauten Seite funktioniert er nicht. */
    public function relyingParty(): string
    {
        return (string) parse_url($this->urls->appBase(), PHP_URL_HOST);
    }

    /** @param array<string, mixed> $response @return array{credentialId: string, publicKey: string, signCount: int} */
    public function registration(array $response, string $challenge): array
    {
        $this->clientData($response, 'webauthn.create', $challenge);
        try {
            $attestation = Cbor::decode($this->bytes($response, 'attestationObject'));
            $auth = $this->authenticatorData(is_array($attestation) && is_string($attestation['authData'] ?? null) ? $attestation['authData'] : '');
            if (($auth['flags'] & self::HAS_CREDENTIAL) === 0 || strlen($auth['rest']) < 18) { throw $this->rejected(); }
            // 16 Byte Gerätemodell, 2 Byte Länge, Kennung, öffentlicher Schlüssel
            $length = (int) unpack('n', substr($auth['rest'], 16, 2))[1];
            $id = substr($auth['rest'], 18, $length);
            if ($length === 0 || strlen($id) !== $length) { throw $this->rejected(); }
            $key = Cbor::decode(substr($auth['rest'], 18 + $length));
        } catch (\InvalidArgumentException) {
            throw $this->rejected();
        }
        return ['credentialId' => Base64Url::encode($id), 'publicKey' => $this->pem(is_array($key) ? $key : []), 'signCount' => $auth['signCount']];
    }

    /** @param array<string, mixed> $response @return int neuer Zählerstand des Schlüssels */
    public function assertion(array $response, string $challenge, string $publicKey, int $knownCount): int
    {
        $clientData = $this->clientData($response, 'webauthn.get', $challenge);
        $authData = $this->bytes($response, 'authenticatorData');
        $auth = $this->authenticatorData($authData);
        $signed = $authData . hash('sha256', $clientData, true);
        if (openssl_verify($signed, $this->bytes($response, 'signature'), $publicKey, OPENSSL_ALGO_SHA256) !== 1) { throw $this->rejected(); }
        // Ein Zähler, der nicht steigt, deutet auf einen kopierten Schlüssel. Synchronisierte Schlüssel melden immer 0.
        if (($auth['signCount'] !== 0 || $knownCount !== 0) && $auth['signCount'] <= $knownCount) { throw $this->rejected(); }
        return $auth['signCount'];
    }

    /** @param array<string, mixed> $response */
    private function clientData(array $response, string $type, string $challenge): string
    {
        $raw = $this->bytes($response, 'clientDataJSON');
        $data = json_decode($raw, true);
        $valid = is_array($data)
            && ($data['type'] ?? null) === $type
            && is_string($data['challenge'] ?? null) && hash_equals($challenge, $data['challenge'])
            && ($data['origin'] ?? null) === $this->origin()
            && ($data['crossOrigin'] ?? false) === false;
        if (!$valid) { throw $this->rejected(); }
        return $raw;
    }

    /** @return array{flags: int, signCount: int, rest: string} */
    private function authenticatorData(string $data): array
    {
        if (strlen($data) < 37 || !hash_equals(hash('sha256', $this->relyingParty(), true), substr($data, 0, 32))) { throw $this->rejected(); }
        $flags = ord($data[32]);
        if (($flags & self::PRESENT) === 0 || ($flags & self::VERIFIED) === 0) { throw $this->rejected(); }
        return ['flags' => $flags, 'signCount' => (int) unpack('N', substr($data, 33, 4))[1], 'rest' => substr($data, 37)];
    }

    /** @param array<int|string, mixed> $key Schlüssel im COSE-Format */
    private function pem(array $key): string
    {
        [$x, $y] = [$key[-2] ?? null, $key[-3] ?? null];
        $supported = ($key[1] ?? null) === 2 && ($key[3] ?? null) === self::ALGORITHM && ($key[-1] ?? null) === 1
            && is_string($x) && strlen($x) === 32 && is_string($y) && strlen($y) === 32;
        if (!$supported) { throw $this->rejected(); }
        $pem = "-----BEGIN PUBLIC KEY-----\n" . chunk_split(base64_encode(hex2bin(self::EC_PREFIX) . "\x04" . $x . $y), 64, "\n") . "-----END PUBLIC KEY-----\n";
        if (openssl_pkey_get_public($pem) === false) { throw $this->rejected(); }
        return $pem;
    }

    private function origin(): string
    {
        $parts = parse_url($this->urls->appBase());
        return $parts['scheme'] . '://' . $parts['host'] . (isset($parts['port']) ? ':' . $parts['port'] : '');
    }

    /** @param array<string, mixed> $response */
    private function bytes(array $response, string $field): string
    {
        $value = $response[$field] ?? null;
        $decoded = is_string($value) && strlen($value) <= 16_384 ? Base64Url::decode($value) : '';
        if ($decoded === '') { throw $this->rejected(); }
        return $decoded;
    }

    private function rejected(): AppException
    {
        return new AppException('PASSKEY_REJECTED', 'Der Fingerabdruck wurde nicht erkannt. Versuch es noch einmal.', 401);
    }
}
