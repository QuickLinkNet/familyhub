<?php
declare(strict_types=1);

namespace FamilyHub\Services;

/** Übersetzt Antworten von TMDB in die Angaben, die das Heimkino zeigt. Kein Netz, keine Datenbank. */
final class CinemaFacts
{
    private const REGION = 'DE';
    private const OFFER_KINDS = ['flatrate' => 'subscription', 'free' => 'free', 'ads' => 'free', 'rent' => 'rent', 'buy' => 'buy'];

    /** @param array<string, mixed> $row Zeile aus `search/multi` @return array<string, mixed>|null */
    public static function suggestion(array $row): ?array
    {
        $kind = ['movie' => 'movie', 'tv' => 'series'][$row['media_type'] ?? ''] ?? null;
        $title = self::text($row['title'] ?? $row['name'] ?? null);
        if ($kind === null || $title === null || !is_int($row['id'] ?? null)) { return null; }
        return [
            'kind' => $kind, 'sourceId' => $row['id'], 'title' => $title,
            'year' => self::year($row['release_date'] ?? $row['first_air_date'] ?? null),
            'overview' => self::text($row['overview'] ?? null), 'poster' => self::file($row['poster_path'] ?? null),
        ];
    }

    /** @param array<string, mixed> $data @return array<string, mixed> */
    public static function details(string $kind, array $data): array
    {
        $movie = $kind === 'movie';
        $next = $data['next_episode_to_air'] ?? null;
        return [
            'year' => self::year($data[$movie ? 'release_date' : 'first_air_date'] ?? null),
            'runtime' => self::positive($movie ? ($data['runtime'] ?? null) : ($data['episode_run_time'][0] ?? $data['last_episode_to_air']['runtime'] ?? null)),
            'genres' => array_values(array_filter(array_map(static fn (mixed $genre): ?string => self::text($genre['name'] ?? null), self::rows($data['genres'] ?? null)))),
            'overview' => self::text($data['overview'] ?? null),
            'poster' => self::file($data['poster_path'] ?? null),
            'backdrop' => self::file($data['backdrop_path'] ?? null),
            'ageRating' => $movie ? self::movieRating($data) : self::seriesRating($data),
            'trailer' => self::trailer(self::rows($data['videos']['results'] ?? null)),
            'cast' => self::cast(self::rows($data['credits']['cast'] ?? null)),
            'offers' => self::offers($data['watch/providers']['results'][self::REGION] ?? null),
            'seasons' => $movie ? [] : self::seasons(self::rows($data['seasons'] ?? null)),
            'nextEpisode' => !is_array($next) || self::text($next['air_date'] ?? null) === null ? null : [
                'season' => (int) ($next['season_number'] ?? 0), 'episode' => (int) ($next['episode_number'] ?? 0), 'date' => (string) $next['air_date'],
            ],
        ];
    }

    /** @param array<string, mixed> $data @return list<array{number: int, name: string, runtime: int|null, date: string|null}> */
    public static function episodes(array $data): array
    {
        return array_map(static fn (array $row): array => [
            'number' => (int) ($row['episode_number'] ?? 0), 'name' => self::text($row['name'] ?? null) ?? '',
            'runtime' => self::positive($row['runtime'] ?? null), 'date' => self::text($row['air_date'] ?? null),
        ], self::rows($data['episodes'] ?? null));
    }

    /** Bekannte Anbieter zuerst. @param array<string, mixed> $data @return list<array{id: int, name: string, logo: string|null}> */
    public static function providers(array $data, int $limit): array
    {
        $rows = self::rows($data['results'] ?? null);
        $order = static fn (array $row): int => (int) ($row['display_priorities'][self::REGION] ?? $row['display_priority'] ?? 999);
        usort($rows, static fn (array $left, array $right): int => $order($left) <=> $order($right));
        return array_map([self::class, 'provider'], array_slice($rows, 0, $limit));
    }

    /** Deutsch vor Englisch, Trailer vor Teaser. @param list<array<string, mixed>> $videos @return array{key: string, language: string}|null */
    private static function trailer(array $videos): ?array
    {
        $best = null; $bestRank = 0;
        foreach ($videos as $video) {
            $key = (string) ($video['key'] ?? '');
            if (($video['site'] ?? '') !== 'YouTube' || preg_match('/^[A-Za-z0-9_-]{6,20}$/', $key) !== 1) { continue; }
            $language = (string) ($video['iso_639_1'] ?? '');
            $rank = (['Trailer' => 10, 'Teaser' => 4][$video['type'] ?? ''] ?? 0);
            if ($rank === 0) { continue; }
            $rank += ($language === 'de' ? 20 : 0) + (($video['official'] ?? false) === true ? 1 : 0);
            if ($rank > $bestRank) { $best = ['key' => $key, 'language' => $language]; $bestRank = $rank; }
        }
        return $best;
    }

    /** @param list<array<string, mixed>> $rows @return list<array{name: string, role: string|null}> */
    private static function cast(array $rows): array
    {
        $cast = [];
        foreach (array_slice($rows, 0, 5) as $row) {
            $name = self::text($row['name'] ?? null);
            if ($name !== null) { $cast[] = ['name' => $name, 'role' => self::text($row['character'] ?? null)]; }
        }
        return $cast;
    }

    /** Jeder Anbieter einmal, mit dem günstigsten Weg. @return list<array{id: int, name: string, logo: string|null, kind: string}> */
    private static function offers(mixed $region): array
    {
        $offers = [];
        foreach (self::OFFER_KINDS as $source => $kind) {
            foreach (self::rows(is_array($region) ? ($region[$source] ?? null) : null) as $row) {
                $provider = self::provider($row);
                if ($provider['name'] !== '' && !isset($offers[$provider['id']])) { $offers[$provider['id']] = $provider + ['kind' => $kind]; }
            }
        }
        return array_slice(array_values($offers), 0, 12);
    }

    /** @param array<string, mixed> $row @return array{id: int, name: string, logo: string|null} */
    private static function provider(array $row): array
    {
        return ['id' => (int) ($row['provider_id'] ?? 0), 'name' => self::text($row['provider_name'] ?? null) ?? '', 'logo' => self::file($row['logo_path'] ?? null)];
    }

    /** Ohne Specials (Staffel 0). @param list<array<string, mixed>> $rows @return list<array{number: int, episodes: int, date: string|null}> */
    private static function seasons(array $rows): array
    {
        $seasons = [];
        foreach ($rows as $row) {
            $number = (int) ($row['season_number'] ?? 0); $episodes = (int) ($row['episode_count'] ?? 0);
            if ($number > 0 && $episodes > 0) { $seasons[] = ['number' => $number, 'episodes' => $episodes, 'date' => self::text($row['air_date'] ?? null)]; }
        }
        return $seasons;
    }

    /** @param array<string, mixed> $data */
    private static function movieRating(array $data): ?string
    {
        foreach (self::rows($data['release_dates']['results'] ?? null) as $country) {
            if (($country['iso_3166_1'] ?? '') !== self::REGION) { continue; }
            foreach (self::rows($country['release_dates'] ?? null) as $release) {
                $rating = self::text($release['certification'] ?? null);
                if ($rating !== null) { return $rating; }
            }
        }
        return null;
    }

    /** @param array<string, mixed> $data */
    private static function seriesRating(array $data): ?string
    {
        foreach (self::rows($data['content_ratings']['results'] ?? null) as $country) {
            if (($country['iso_3166_1'] ?? '') === self::REGION) { return self::text($country['rating'] ?? null); }
        }
        return null;
    }

    /** @return list<array<string, mixed>> */
    private static function rows(mixed $value): array { return is_array($value) ? array_values(array_filter($value, 'is_array')) : []; }

    private static function text(mixed $value): ?string { return is_string($value) && trim($value) !== '' ? trim($value) : null; }

    private static function positive(mixed $value): ?int { return is_int($value) && $value > 0 ? $value : null; }

    private static function year(mixed $date): ?int { return is_string($date) && preg_match('/^(\d{4})-/', $date, $match) === 1 ? (int) $match[1] : null; }

    /** Nur der Dateiname, nie ein Pfad. */
    private static function file(mixed $path): ?string { return is_string($path) && preg_match('#^/([A-Za-z0-9_-]{4,80}\.(?:jpg|png))$#', $path, $match) === 1 ? $match[1] : null; }
}
