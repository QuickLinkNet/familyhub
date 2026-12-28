<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\Base64Url;
use FamilyHub\Core\Uuid;
use FamilyHub\Repositories\PasskeyRepository;

/** Fingerabdruck an der Haustür: Das Handy behält den geheimen Schlüssel, der Server kennt nur den öffentlichen. */
final class PasskeyService
{
    private const CHALLENGE_SECONDS = 300;
    private const TIMEOUT_MS = 60_000;

    public function __construct(private PasskeyRepository $passkeys, private PasskeyVerifier $verifier, private AuthService $auth) {}

    /** @param array{id: string} $actor @return list<array<string, mixed>> */
    public function list(array $actor): array
    {
        return array_map(static fn (array $row): array => [
            'id' => $row['credential_id'],
            'createdAt' => $row['created_at'],
            'lastUsedAt' => $row['last_used_at'],
        ], $this->passkeys->forMember($actor['id']));
    }

    /** Optionen für `navigator.credentials.create`. @param array{id: string, name: string} $actor @return array<string, mixed> */
    public function registrationOptions(array $actor): array
    {
        return [
            'challenge' => $this->challenge('register'),
            'rp' => ['id' => $this->verifier->relyingParty(), 'name' => 'FamilyHub'],
            'user' => ['id' => Base64Url::encode($actor['id']), 'name' => $actor['name'], 'displayName' => $actor['name']],
            'pubKeyCredParams' => [['type' => 'public-key', 'alg' => PasskeyVerifier::ALGORITHM]],
            'authenticatorSelection' => ['authenticatorAttachment' => 'platform', 'residentKey' => 'required', 'requireResidentKey' => true, 'userVerification' => 'required'],
            'attestation' => 'none',
            'timeout' => self::TIMEOUT_MS,
        ];
    }

    /** @param array{id: string} $actor @param array<string, mixed> $input @return array{id: string} */
    public function register(array $actor, array $input): array
    {
        $key = $this->verifier->registration($input, $this->takeChallenge('register'));
        $created = $this->passkeys->create([
            'uuid' => Uuid::v4(),
            'member_uuid' => $actor['id'],
            'device_uuid' => $this->auth->currentDevice(),
            'credential_id' => $key['credentialId'],
            'public_key' => $key['publicKey'],
            'sign_count' => $key['signCount'],
            'created_at' => gmdate('c'),
        ]);
        if (!$created) { throw new AppException('PASSKEY_EXISTS', 'Dieser Fingerabdruck ist schon eingerichtet.', 409); }
        return ['id' => $key['credentialId']];
    }

    /** Optionen für `navigator.credentials.get`. @return array<string, mixed> */
    public function loginOptions(): array
    {
        return [
            'challenge' => $this->challenge('login'),
            'rpId' => $this->verifier->relyingParty(),
            'userVerification' => 'required',
            'timeout' => self::TIMEOUT_MS,
        ];
    }

    /** @param array<string, mixed> $input @return array<string, mixed> die neue Sitzung */
    public function login(array $input): array
    {
        $challenge = $this->takeChallenge('login');
        $id = $input['id'] ?? null;
        $passkey = is_string($id) && $id !== '' ? $this->passkeys->find($id) : null;
        if ($passkey === null) {
            throw new AppException('PASSKEY_UNKNOWN', 'Dieser Fingerabdruck ist hier nicht mehr eingerichtet. Nimm bitte dein Passwort.', 401);
        }
        $count = $this->verifier->assertion($input, $challenge, (string) $passkey['public_key'], (int) $passkey['sign_count']);
        $this->passkeys->used((string) $passkey['uuid'], $count, gmdate('c'));
        return $this->auth->signIn((string) $passkey['member_uuid'], ['deviceLabel' => $input['deviceLabel'] ?? '', 'passkeyId' => $id], true);
    }

    /** @param array{id: string} $actor */
    public function delete(array $actor, string $credentialId): void
    {
        $this->passkeys->delete($credentialId, $actor['id']);
    }

    private function challenge(string $purpose): string
    {
        $value = Base64Url::token();
        $_SESSION['passkey_challenge'] = ['value' => $value, 'purpose' => $purpose, 'expires' => time() + self::CHALLENGE_SECONDS];
        return $value;
    }

    /** Jede Aufgabe gilt nur einmal. */
    private function takeChallenge(string $purpose): string
    {
        $challenge = $_SESSION['passkey_challenge'] ?? null;
        unset($_SESSION['passkey_challenge']);
        if (!is_array($challenge) || $challenge['purpose'] !== $purpose || $challenge['expires'] < time()) {
            throw new AppException('PASSKEY_EXPIRED', 'Das hat zu lange gedauert. Versuch es noch einmal.', 409);
        }
        return (string) $challenge['value'];
    }
}
