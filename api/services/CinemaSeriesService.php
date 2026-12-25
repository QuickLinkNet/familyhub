<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Repositories\CinemaSeriesRepository;
use FamilyHub\Repositories\CinemaTitleRepository;

/** Staffel und Folge: wo ihr seid und was als Nächstes kommt. */
final class CinemaSeriesService
{
    private const SEASON_DAYS = 7;

    public function __construct(private CinemaSeriesRepository $series, private CinemaTitleRepository $titles, private CinemaTitleService $titleService, private CinemaSettingsService $settings, private TmdbClient $client) {}

    /** `episode` ist die nächste Folge, `null` heißt: alles gesehen, was es gibt. @param array<string, mixed> $input */
    public function progress(string $titleId, array $input): void
    {
        $title = $this->titleService->require($titleId);
        if ($title['kind'] !== 'series') { throw $this->invalid('Folgen gibt es nur bei Serien.'); }
        $season = $input['season'] ?? null; $episode = $input['episode'] ?? null; $together = $input['together'] ?? true;
        if (!is_int($season) || $season < 1 || $season > 200 || !is_bool($together)) { throw $this->invalid('Die Staffel ist ungültig.'); }
        $length = array_column($title['facts']['seasons'] ?? [], 'episodes', 'number')[$season] ?? 2000;
        if ($episode !== null && (!is_int($episode) || $episode < 1 || $episode > $length)) { throw $this->invalid('Diese Folge gibt es in der Staffel nicht.'); }
        $this->series->saveProgress($titleId, $season, $episode, $together);
        if ($title['status'] !== 'watching') { $this->titles->setStatus($titleId, 'watching'); }
        $this->episodes($title, $season);
    }

    /** Folgen einer Staffel, aus dem Speicher oder frisch. Ohne Filmdatenbank bleibt die Liste leer. @param array<string, mixed> $title @return list<array<string, mixed>> */
    public function episodes(array $title, int $season): array
    {
        $known = $this->series->season($title['id'], $season);
        $fresh = $known !== null && $known['syncedAt'] >= gmdate('c', time() - self::SEASON_DAYS * 86_400);
        if ($fresh || $title['sourceId'] === null || !$this->settings->isConnected()) { return $known['episodes'] ?? []; }
        try {
            $episodes = CinemaFacts::episodes($this->client->get($this->settings->token(), 'tv/' . $title['sourceId'] . '/season/' . $season));
            $this->series->saveSeason($title['id'], $season, $episodes);
            return $episodes;
        } catch (AppException) {
            return $known['episodes'] ?? [];
        }
    }

    private function invalid(string $message): AppException { return new AppException('VALIDATION_ERROR', $message, 422); }
}
