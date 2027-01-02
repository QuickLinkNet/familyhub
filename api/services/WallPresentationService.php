<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\PhotoStore;
use FamilyHub\Repositories\WallPresentationRepository;

final class WallPresentationService
{
    private const MAX_PHOTOS = 8;

    public function __construct(
        private WallPresentationRepository $repository,
        private WeatherService $weather,
        private PhotoStore $store
    ) {}

    /** @return array<string, mixed> */
    public function presentation(): array
    {
        $settings = $this->settings();
        $weather = null;
        if ($settings['weatherEnabled'] && $settings['weatherLatitude'] !== null && $settings['weatherLongitude'] !== null) {
            $weather = $this->weather->current($settings['weatherLatitude'], $settings['weatherLongitude']);
        }
        return $settings + ['photos' => $this->photos(), 'weather' => $weather];
    }

    /** Wetter für den Wochenplaner: bis zu sechs vergangene Tage und sieben voraus. Ohne Ort leer. @return list<array<string, int|string>> */
    public function weekForecast(): array
    {
        $settings = $this->settings();
        if (!$settings['weatherEnabled'] || $settings['weatherLatitude'] === null || $settings['weatherLongitude'] === null) { return []; }
        return $this->weather->week($settings['weatherLatitude'], $settings['weatherLongitude']);
    }

    /** @return array<string, mixed> */
    public function administration(): array
    {
        return $this->settings() + ['photos' => $this->photos()];
    }

    /** @param array<string, mixed> $input @return array<string, mixed> */
    public function update(array $input): array
    {
        $greeting = trim((string) ($input['greeting'] ?? ''));
        $enabled = filter_var($input['weatherEnabled'] ?? false, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
        $locationQuery = trim((string) ($input['weatherLocation'] ?? ''));
        if (mb_strlen($greeting) < 2 || mb_strlen($greeting) > 80 || $enabled === null || mb_strlen($locationQuery) > 100) {
            throw new AppException('VALIDATION_ERROR', 'Gruß, Wetteroption oder Ort ist ungültig.', 422);
        }
        $location = null;
        if ($enabled) {
            if (mb_strlen($locationQuery) < 2) { throw new AppException('VALIDATION_ERROR', 'Bitte einen Wetterort angeben.', 422); }
            $location = $this->weather->resolveLocation($locationQuery);
        }
        $this->repository->saveSettings([
            'greeting' => $greeting,
            'weather_enabled' => $enabled ? 1 : 0,
            'weather_location' => $location['name'] ?? null,
            'weather_latitude' => $location['latitude'] ?? null,
            'weather_longitude' => $location['longitude'] ?? null,
            'updated_at' => gmdate('c'),
        ]);
        return $this->administration();
    }

    /** @param array<string, mixed> $file @param array{id: string} $actor @return array<string, mixed> */
    public function upload(array $file, array $actor): array
    {
        if (count($this->repository->photos()) >= self::MAX_PHOTOS) {
            throw new AppException('PHOTO_LIMIT_REACHED', 'Im Wandmodus können höchstens acht Fotos gespeichert werden.', 409);
        }
        $photo = $this->store->add($file);
        $this->repository->addPhoto([
            'uuid' => $photo['uuid'],
            'stored_name' => $photo['storedName'],
            'original_name' => mb_substr(basename((string) ($file['name'] ?? 'Familienfoto')), 0, 180),
            'mime_type' => $photo['mimeType'],
            'created_by_member_uuid' => $actor['id'],
            'created_at' => gmdate('c'),
        ]);
        return $this->administration();
    }

    /** @return array{path: string, mimeType: string} */
    public function photo(string $uuid): array
    {
        $photo = $this->repository->findPhoto($uuid) ?? throw new AppException('NOT_FOUND', 'Das Wandfoto wurde nicht gefunden.', 404);
        $path = $this->store->find((string) $photo['stored_name']) ?? throw new AppException('NOT_FOUND', 'Die Fotodatei wurde nicht gefunden.', 404);
        return ['path' => $path, 'mimeType' => (string) $photo['mime_type']];
    }

    public function delete(string $uuid): void
    {
        $photo = $this->repository->deletePhoto($uuid) ?? throw new AppException('NOT_FOUND', 'Das Wandfoto wurde nicht gefunden.', 404);
        $this->store->remove((string) $photo['stored_name']);
    }

    /** @return array<string, mixed> */
    private function settings(): array
    {
        $settings = $this->repository->settings();
        return [
            'greeting' => (string) ($settings['greeting'] ?? 'Schön, dass ihr da seid'),
            'weatherEnabled' => (bool) ($settings['weather_enabled'] ?? false),
            'weatherLocation' => $settings['weather_location'] ?? null,
            'weatherLatitude' => isset($settings['weather_latitude']) ? (float) $settings['weather_latitude'] : null,
            'weatherLongitude' => isset($settings['weather_longitude']) ? (float) $settings['weather_longitude'] : null,
        ];
    }

    /** @return list<array<string, mixed>> */
    private function photos(): array
    {
        return array_map(static fn (array $photo): array => [
            'id' => $photo['uuid'], 'name' => $photo['original_name'], 'createdAt' => $photo['created_at'],
        ], $this->repository->photos());
    }
}
