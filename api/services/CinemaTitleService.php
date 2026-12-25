<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\Uuid;
use FamilyHub\Repositories\CinemaOpinionRepository;
use FamilyHub\Repositories\CinemaTitleRepository;

/** Suchen, eintragen, aktuell halten und wieder entfernen. */
final class CinemaTitleService
{
    private const KINDS = ['movie', 'series'];
    private const APPENDS = ['movie' => 'videos,credits,release_dates,watch/providers', 'series' => 'videos,credits,content_ratings,watch/providers'];
    private const REFRESH_DAYS = 7;
    private const REFRESH_LIMIT = 3;

    public function __construct(private CinemaTitleRepository $titles, private CinemaOpinionRepository $opinions, private CinemaSettingsService $settings, private TmdbClient $client) {}

    /** Filme und Serien gemischt, dazu ob sie schon auf der Liste stehen. @return list<array<string, mixed>> */
    public function search(string $query): array
    {
        $query = trim($query);
        if (mb_strlen($query) < 2 || mb_strlen($query) > 100) { return []; }
        $found = $this->client->get($this->settings->token(), 'search/multi', ['query' => $query, 'region' => 'DE', 'include_adult' => 'false']);
        $rows = array_slice(array_values(array_filter(array_map([CinemaFacts::class, 'suggestion'], array_filter($found['results'] ?? [], 'is_array')))), 0, 8);
        return array_map(fn (array $row): array => $row + ['titleId' => $this->titles->findBySource($row['kind'], $row['sourceId'])['id'] ?? null], $rows);
    }

    /** Alles zu einem Vorschlag, bevor er auf der Liste steht. @return array<string, mixed> */
    public function preview(string $kind, string $sourceId): array
    {
        $this->assertKind($kind);
        $data = $this->load($kind, $this->sourceId($sourceId));
        return ['kind' => $kind, 'sourceId' => (int) $data['id'], 'title' => $this->name($kind, $data), 'facts' => CinemaFacts::details($kind, $data)];
    }

    /** @param array<string, mixed> $input @param array{id: string} $actor @return string Kennung des Titels */
    public function add(array $input, array $actor): string
    {
        $kind = (string) ($input['kind'] ?? '');
        $this->assertKind($kind);
        $urgency = self::urgency($input['urgency'] ?? null);
        $sourceId = isset($input['sourceId']) ? $this->sourceId((string) $input['sourceId']) : null;
        $known = $sourceId === null ? null : $this->titles->findBySource($kind, $sourceId);
        $name = ''; $facts = [];
        if ($known === null && $sourceId !== null) {
            $data = $this->load($kind, $sourceId);
            $name = $this->name($kind, $data); $facts = CinemaFacts::details($kind, $data);
        }
        if ($sourceId === null) {
            // Ohne Filmdatenbank geht es auch: Titel und Art genügen.
            $name = trim((string) ($input['title'] ?? ''));
            if (mb_strlen($name) < 1 || mb_strlen($name) > 120) { throw $this->invalid('Bitte gib einen Titel mit höchstens 120 Zeichen ein.'); }
            $known = $this->titles->findByName($kind, $name);
        }
        $uuid = $known['id'] ?? Uuid::v4();
        if ($known === null) { $this->titles->insert($uuid, $kind, $sourceId, $name, $facts, $actor['id']); }
        // Schon gesehen und wieder Lust darauf: zurück auf die Merkliste.
        elseif ($known['status'] === 'seen') { $this->titles->setStatus($uuid, 'wish'); }
        $this->opinions->setWish($uuid, $actor['id'], $urgency);
        return $uuid;
    }

    /** @return array<string, mixed> */
    public function require(string $uuid): array
    {
        return $this->titles->find($uuid) ?? throw new AppException('NOT_FOUND', 'Dieser Titel steht nicht mehr im Heimkino.', 404);
    }

    public function remove(string $uuid): void
    {
        if (!$this->titles->delete($uuid)) { throw new AppException('NOT_FOUND', 'Dieser Titel ist schon entfernt.', 404); }
    }

    /** Frischt wenige alte Einträge auf. So bleibt „Läuft bei“ aktuell und nichts liegt länger als erlaubt. @return int Anzahl */
    public function refresh(): int
    {
        if (!$this->settings->isConnected()) { return 0; }
        $updated = 0;
        foreach ($this->titles->stale(gmdate('c', time() - self::REFRESH_DAYS * 86_400), self::REFRESH_LIMIT) as $title) {
            try {
                $this->titles->saveFacts($title['id'], CinemaFacts::details($title['kind'], $this->load($title['kind'], $title['sourceId'])));
                $updated++;
            } catch (AppException $error) {
                if ($error->errorCode() !== 'CINEMA_SOURCE_MISSING') { break; }
                $this->titles->touchSync($title['id']);
            }
        }
        return $updated;
    }

    public static function urgency(mixed $value): int
    {
        if (!is_int($value) || $value < 1 || $value > 5) { throw new AppException('VALIDATION_ERROR', 'Die Dringlichkeit geht von 1 bis 5.', 422); }
        return $value;
    }

    /** @return array<string, mixed> */
    private function load(string $kind, int $sourceId): array
    {
        $path = ($kind === 'movie' ? 'movie/' : 'tv/') . $sourceId;
        return $this->client->get($this->settings->token(), $path, ['append_to_response' => self::APPENDS[$kind], 'include_video_language' => 'de,en']);
    }

    /** @param array<string, mixed> $data */
    private function name(string $kind, array $data): string
    {
        $name = trim((string) ($data[$kind === 'movie' ? 'title' : 'name'] ?? ''));
        return $name === '' ? 'Ohne Titel' : mb_substr($name, 0, 200);
    }

    private function sourceId(string $value): int
    {
        if (preg_match('/^[1-9]\d{0,9}$/', $value) !== 1) { throw $this->invalid('Der Titel ist unbekannt.'); }
        return (int) $value;
    }

    private function assertKind(string $kind): void
    {
        if (!in_array($kind, self::KINDS, true)) { throw $this->invalid('Bitte wähle Film oder Serie.'); }
    }

    private function invalid(string $message): AppException { return new AppException('VALIDATION_ERROR', $message, 422); }
}
