<?php
declare(strict_types=1);

/** Antworten der Filmdatenbank für Tests. Alle Titel sind erfunden. */
$movie = static fn (int $id, string $title, int $runtime, array $extra = []): array => $extra + [
    'id' => $id, 'title' => $title, 'release_date' => '2025-03-01', 'runtime' => $runtime, 'overview' => 'Handlung.', 'genres' => [['name' => 'Thriller']],
    'poster_path' => '/plakat' . $id . '.jpg', 'backdrop_path' => '/szene' . $id . '.jpg',
];
return [
    'configuration' => ['images' => []],
    'search/multi' => ['results' => [
        ['media_type' => 'person', 'id' => 5, 'name' => 'Mond Mustermann'],
        ['media_type' => 'movie', 'id' => 11, 'title' => 'Die Mondfähre', 'release_date' => '2025-03-01', 'poster_path' => '/plakat11.jpg'],
        ['media_type' => 'tv', 'id' => 21, 'name' => 'Mondsüchtig', 'first_air_date' => '2023-01-01', 'poster_path' => '/../../etc/passwd'],
    ]],
    'movie/11' => $movie(11, 'Die Mondfähre', 128, [
        'videos' => ['results' => [
            ['site' => 'YouTube', 'type' => 'Trailer', 'key' => 'englisch01', 'iso_639_1' => 'en', 'official' => true],
            ['site' => 'YouTube', 'type' => 'Teaser', 'key' => 'teaser0001', 'iso_639_1' => 'de'],
            ['site' => 'YouTube', 'type' => 'Trailer', 'key' => 'deutsch001', 'iso_639_1' => 'de'],
            ['site' => 'Anderswo', 'type' => 'Trailer', 'key' => 'fremd00001', 'iso_639_1' => 'de'],
        ]],
        'credits' => ['cast' => [['name' => 'Mara Muster', 'character' => 'Kapitänin']]],
        'release_dates' => ['results' => [['iso_3166_1' => 'DE', 'release_dates' => [['certification' => ''], ['certification' => '12']]]]],
        'watch/providers' => ['results' => ['DE' => ['flatrate' => [['provider_id' => 8, 'provider_name' => 'Kinoflix', 'logo_path' => '/logo8.jpg']], 'rent' => [['provider_id' => 8, 'provider_name' => 'Kinoflix'], ['provider_id' => 3, 'provider_name' => 'Leihladen']]]]],
    ]),
    'movie/12' => $movie(12, 'Glutnacht', 95),
    'movie/13' => $movie(13, 'Der lange Weg', 190),
    'tv/21' => [
        'id' => 21, 'name' => 'Mondsüchtig', 'first_air_date' => '2023-01-01', 'episode_run_time' => [], 'last_episode_to_air' => ['runtime' => 52], 'genres' => [['name' => 'Komödie']],
        'seasons' => [['season_number' => 0, 'episode_count' => 4], ['season_number' => 1, 'episode_count' => 2, 'air_date' => '2023-01-01'], ['season_number' => 2, 'episode_count' => 3, 'air_date' => '2024-01-01']],
        'next_episode_to_air' => ['air_date' => '2027-01-14', 'season_number' => 3, 'episode_number' => 1],
    ],
    'tv/21/season/1' => ['episodes' => [['episode_number' => 1, 'name' => 'Ebbe', 'runtime' => 50, 'air_date' => '2023-01-01'], ['episode_number' => 2, 'name' => 'Flut', 'runtime' => 54]]],
    'tv/21/season/2' => ['episodes' => [['episode_number' => 1, 'name' => 'Nebel', 'runtime' => 51]]],
    'watch/providers/movie' => ['results' => [['provider_id' => 3, 'provider_name' => 'Leihladen', 'display_priorities' => ['DE' => 9]], ['provider_id' => 8, 'provider_name' => 'Kinoflix', 'display_priorities' => ['DE' => 1]]]],
];
