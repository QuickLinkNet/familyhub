<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Repositories\CinemaOpinionRepository;
use FamilyHub\Repositories\CinemaSeriesRepository;
use FamilyHub\Repositories\CinemaTitleRepository;

/** Setzt zusammen, was das Heimkino zeigt. Verdeckte Noten verlassen den Server nicht. */
final class CinemaService
{
    public function __construct(
        private CinemaTitleRepository $titles,
        private CinemaOpinionRepository $opinions,
        private CinemaSeriesRepository $series,
        private CinemaSettingsService $settings,
        private CinemaTitleService $titleService,
        private CinemaSeriesService $seriesService
    ) {}

    /** @param array{id: string, role: string} $actor @return array<string, mixed> */
    public function overview(array $actor): array
    {
        $members = $this->settings->members($actor); $adults = $this->settings->adults();
        return [
            'members' => $members,
            'connected' => $this->settings->isConnected(),
            'canSetUp' => $actor['role'] === 'ADMIN',
            // Nur bei mehr als zwei Erwachsenen gibt es etwas auszuwählen.
            'candidates' => count($adults) > 2 ? $adults : [],
            'subscriptions' => $this->settings->subscriptions(),
            'titles' => $members === [] ? [] : $this->present($this->titles->all(), $actor, $members),
        ];
    }

    /** @param array{id: string, role: string} $actor @return array<string, mixed> */
    public function detail(string $titleId, array $actor): array
    {
        $members = $this->settings->requireMembers($actor);
        $title = $this->titleService->require($titleId);
        $shown = $this->present([$title], $actor, $members)[0];
        $facts = $title['facts'];
        return $shown + [
            'cast' => $facts['cast'] ?? [], 'offers' => $facts['offers'] ?? [], 'seasons' => $facts['seasons'] ?? [],
            'comments' => $this->opinions->comments($titleId),
            'episodes' => $title['kind'] === 'series' ? $this->seriesService->episodes($title, $shown['progress']['season'] ?? 1) : [],
        ];
    }

    /** @param list<array<string, mixed>> $titles @param array{id: string} $actor @param list<array{id: string}> $members @return list<array<string, mixed>> */
    private function present(array $titles, array $actor, array $members): array
    {
        $ids = array_column($members, 'id'); $subscriptions = $this->settings->subscriptions();
        $wishes = $this->opinions->wishes(); $ratings = $this->opinions->ratings(); $progress = $this->series->progress(); $comments = $this->opinions->commentCounts();
        $own = static fn (array $entries): array => array_values(array_filter($entries, static fn (array $entry): bool => in_array($entry['memberId'], $ids, true)));
        return array_map(function (array $title) use ($own, $wishes, $ratings, $progress, $comments, $actor, $members, $subscriptions): array {
            $facts = $title['facts'];
            $scores = $own($ratings[$title['id']] ?? []);
            $revealed = CinemaOpinionService::isRevealed($scores, $members);
            $mine = array_column($scores, null, 'memberId')[$actor['id']] ?? null;
            return [
                'id' => $title['id'], 'kind' => $title['kind'], 'title' => $title['title'], 'status' => $title['status'],
                'year' => $facts['year'] ?? null, 'runtime' => $facts['runtime'] ?? null, 'genres' => $facts['genres'] ?? [], 'overview' => $facts['overview'] ?? null,
                'poster' => $facts['poster'] ?? null, 'backdrop' => $facts['backdrop'] ?? null, 'trailer' => $facts['trailer'] ?? null, 'ageRating' => $facts['ageRating'] ?? null,
                'seasonCount' => count($facts['seasons'] ?? []), 'nextEpisode' => $facts['nextEpisode'] ?? null,
                'included' => self::included($facts['offers'] ?? [], $subscriptions),
                'addedBy' => $title['addedBy'], 'addedAt' => $title['addedAt'], 'seenAt' => $title['seenAt'],
                'wishes' => $own($wishes[$title['id']] ?? []),
                'ratings' => array_map(static fn (array $rating): array => [
                    'memberId' => $rating['memberId'],
                    'score' => $revealed || $rating['memberId'] === $actor['id'] ? $rating['score'] : null,
                    'sentence' => $revealed || $rating['memberId'] === $actor['id'] ? $rating['sentence'] : null,
                ], $scores),
                'isRevealed' => $revealed,
                // Allein im Heimkino gibt es nichts aufzudecken.
                'isUncovered' => $revealed && (count($members) === 1 || ($mine['uncovered'] ?? false)),
                'progress' => isset($progress[$title['id']]) ? $this->position($title, $progress[$title['id']]) : null,
                'commentCount' => $comments[$title['id']] ?? 0,
            ];
        }, $titles);
    }

    /** Wo es ohne Aufpreis läuft. @param list<array<string, mixed>> $offers @param list<int> $subscriptions @return list<string> */
    private static function included(array $offers, array $subscriptions): array
    {
        return array_column(array_values(array_filter($offers, static fn (array $offer): bool => self::isIncluded($offer, $subscriptions))), 'name');
    }

    /** Ohne hinterlegte Abos zählt jedes Abo. @param array<string, mixed> $offer @param list<int> $subscriptions */
    public static function isIncluded(array $offer, array $subscriptions): bool
    {
        return $offer['kind'] === 'free' || ($offer['kind'] === 'subscription' && ($subscriptions === [] || in_array($offer['id'], $subscriptions, true)));
    }

    /** @param array<string, mixed> $title @param array<string, mixed> $progress @return array<string, mixed> */
    private function position(array $title, array $progress): array
    {
        $episodes = $this->series->season($title['id'], $progress['season'])['episodes'] ?? [];
        $current = array_column($episodes, null, 'number')[$progress['episode']] ?? null;
        return $progress + [
            'seasonEpisodes' => array_column($title['facts']['seasons'] ?? [], 'episodes', 'number')[$progress['season']] ?? count($episodes),
            'episodeName' => $current['name'] ?? null, 'episodeRuntime' => $current['runtime'] ?? null,
        ];
    }
}
