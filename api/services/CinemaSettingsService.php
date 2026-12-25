<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\ArrayShape;
use FamilyHub\Core\SecretCipher;
use FamilyHub\Repositories\CinemaSettingsRepository;

/** Wem das Heimkino gehört, der Zugang zur Filmdatenbank und eure Abos. */
final class CinemaSettingsService
{
    private const PROVIDER_CHOICES = 24;

    public function __construct(private CinemaSettingsRepository $settings, private SecretCipher $cipher, private TmdbClient $client) {}

    /**
     * Die Personen des Heimkinos, die angemeldete zuerst. Gibt es nur ein oder zwei Erwachsene, sind es diese.
     * Leer heißt: Es gibt mehr Erwachsene und noch keine Auswahl.
     * @param array{id: string} $actor @return list<array{id: string, name: string, color: string}>
     */
    public function members(array $actor): array
    {
        $adults = $this->settings->adults();
        if (count($adults) > 2) {
            $chosen = $this->settings->read()['members'];
            $adults = array_values(array_filter($adults, static fn (array $adult): bool => in_array($adult['id'], $chosen, true)));
            if (count($adults) < 2) { return []; }
        }
        if (!in_array($actor['id'], array_column($adults, 'id'), true)) {
            throw new AppException('CINEMA_PRIVATE', 'Dieses Heimkino gehört zwei anderen.', 403);
        }
        usort($adults, static fn (array $left, array $right): int => ($right['id'] === $actor['id']) <=> ($left['id'] === $actor['id']));
        return $adults;
    }

    /** Wie `members`, aber nur, wenn das Heimkino schon jemandem gehört. @param array{id: string} $actor @return list<array{id: string, name: string, color: string}> */
    public function requireMembers(array $actor): array
    {
        $members = $this->members($actor);
        if ($members === []) { throw new AppException('CINEMA_MEMBERS_NEEDED', 'Bitte legt zuerst fest, wem das Heimkino gehört.', 409); }
        return $members;
    }

    /** @return list<array{id: string, name: string, color: string}> */
    public function adults(): array { return $this->settings->adults(); }

    /** @param array<string, mixed> $input */
    public function chooseMembers(array $input): void
    {
        $ids = $input['memberIds'] ?? null;
        $known = array_column($this->settings->adults(), 'id');
        if (!is_array($ids) || count(array_unique($ids)) !== 2 || array_diff($ids, $known) !== []) {
            throw new AppException('VALIDATION_ERROR', 'Bitte wähle genau zwei Erwachsene.', 422);
        }
        [$one, $two] = array_values($ids);
        $this->settings->saveMembers($one, $two);
    }

    public function isConnected(): bool { return $this->settings->read()['token'] !== null; }

    public function token(): string
    {
        $encrypted = $this->settings->read()['token'];
        if ($encrypted === null) { throw new AppException('CINEMA_SOURCE_NEEDED', 'Die Filmdatenbank ist noch nicht verbunden.', 409); }
        return $this->cipher->decrypt($encrypted);
    }

    /** Prüft den Schlüssel erst bei TMDB, bevor er verschlüsselt gespeichert wird. @param array<string, mixed> $input */
    public function connect(array $input): void
    {
        $token = preg_replace('/\s+|^Bearer\s+/i', '', (string) ($input['token'] ?? '')) ?? '';
        if (!TmdbClient::isShortKey($token) && preg_match('/^[A-Za-z0-9._-]{60,2000}$/', $token) !== 1) {
            throw new AppException('VALIDATION_ERROR', 'Das sieht nicht nach einem TMDB-Schlüssel aus.', 422);
        }
        $this->client->get($token, 'configuration');
        $this->settings->saveToken($this->cipher->encrypt($token));
    }

    public function disconnect(): void { $this->settings->saveToken(null); }

    /** @return list<int> */
    public function subscriptions(): array { return $this->settings->read()['subscriptions']; }

    /** @param array<string, mixed> $input */
    public function saveSubscriptions(array $input): void
    {
        $ids = $input['providerIds'] ?? null;
        if (!is_array($ids) || !ArrayShape::isList($ids) || count($ids) > 60 || array_filter($ids, static fn (mixed $id): bool => !is_int($id) || $id < 1) !== []) {
            throw new AppException('VALIDATION_ERROR', 'Die Auswahl der Abos ist ungültig.', 422);
        }
        $this->settings->saveSubscriptions(array_values(array_unique($ids)));
    }

    /** Anbieter zum Ankreuzen. @return list<array{id: int, name: string, logo: string|null}> */
    public function providerChoices(): array
    {
        return CinemaFacts::providers($this->client->get($this->token(), 'watch/providers/movie', ['watch_region' => 'DE']), self::PROVIDER_CHOICES);
    }
}
