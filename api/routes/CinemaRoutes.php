<?php
declare(strict_types=1);

namespace FamilyHub\Routes;

use FamilyHub\Config\Config;
use FamilyHub\Controllers\CinemaController;
use FamilyHub\Core\Router;
use FamilyHub\Core\SecretCipher;
use FamilyHub\Repositories\CinemaNightRepository;
use FamilyHub\Repositories\CinemaOpinionRepository;
use FamilyHub\Repositories\CinemaSeriesRepository;
use FamilyHub\Repositories\CinemaSettingsRepository;
use FamilyHub\Repositories\CinemaTitleRepository;
use FamilyHub\Services\AuthService;
use FamilyHub\Services\CinemaImageService;
use FamilyHub\Services\CinemaNightService;
use FamilyHub\Services\CinemaOpinionService;
use FamilyHub\Services\CinemaReminders;
use FamilyHub\Services\CinemaSeriesService;
use FamilyHub\Services\CinemaService;
use FamilyHub\Services\CinemaSettingsService;
use FamilyHub\Services\CinemaTitleService;
use FamilyHub\Services\TmdbClient;
use PDO;

/** Das Heimkino. Jede Adresse verlangt eine erwachsene Person, Kinder bekommen überall 403. */
final class CinemaRoutes
{
    public static function reminders(PDO $database, SecretCipher $cipher): CinemaReminders
    {
        return new CinemaReminders(new CinemaTitleRepository($database), new CinemaOpinionRepository($database), new CinemaNightRepository($database), self::settings($database, $cipher, new TmdbClient()));
    }

    public static function register(Router $router, AuthService $auth, PDO $database, Config $config, SecretCipher $cipher): void
    {
        $cinema = self::controller($database, $config, $cipher);
        $read = static fn (callable $action): callable => static function (string ...$ids) use ($auth, $action): void { $action(...[...$ids, $auth->requireAdult()]); };
        $write = static fn (callable $action): callable => static function (string ...$ids) use ($auth, $action): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf(); $action(...[...$ids, $actor]);
        };
        $admin = static fn (callable $action): callable => static function () use ($auth, $action): void { $auth->requireAdmin(); $auth->requireCsrf(); $action(); };

        $router->get('/v1/cinema', $read([$cinema, 'overview']));
        $router->get('/v1/cinema/search', $read([$cinema, 'search']));
        $router->get('/v1/cinema/preview/{kind}/{sourceId}', $read([$cinema, 'preview']));
        $router->get('/v1/cinema/images/{size}/{file}', static function (string $size, string $file) use ($auth, $cinema): void { $auth->requireAdult(); $cinema->image($size, $file); });
        $router->post('/v1/cinema/refresh', $write([$cinema, 'refresh']));
        $router->put('/v1/cinema/order', $write([$cinema, 'order']));
        $router->post('/v1/cinema/titles', $write([$cinema, 'add']));
        $router->get('/v1/cinema/titles/{id}', $read([$cinema, 'show']));
        $router->delete('/v1/cinema/titles/{id}', $write([$cinema, 'remove']));
        $router->put('/v1/cinema/titles/{id}/wish', $write([$cinema, 'wish']));
        $router->put('/v1/cinema/titles/{id}/status', $write([$cinema, 'status']));
        $router->put('/v1/cinema/titles/{id}/rating', $write([$cinema, 'rate']));
        $router->post('/v1/cinema/titles/{id}/uncover', $write([$cinema, 'uncover']));
        $router->put('/v1/cinema/titles/{id}/progress', $write([$cinema, 'progress']));
        $router->post('/v1/cinema/titles/{id}/comments', $write([$cinema, 'comment']));
        $router->delete('/v1/cinema/comments/{id}', $write([$cinema, 'removeComment']));
        $router->get('/v1/cinema/night', $read([$cinema, 'night']));
        $router->post('/v1/cinema/night', $write([$cinema, 'startNight']));
        $router->post('/v1/cinema/night/votes', $write([$cinema, 'vote']));
        $router->delete('/v1/cinema/night', $write([$cinema, 'closeNight']));
        $router->get('/v1/cinema/providers', $read([$cinema, 'providers']));
        $router->put('/v1/cinema/subscriptions', $write([$cinema, 'subscriptions']));
        $router->put('/v1/cinema/source', $admin([$cinema, 'connect']));
        $router->delete('/v1/cinema/source', $admin([$cinema, 'disconnect']));
        $router->put('/v1/cinema/members', $admin([$cinema, 'chooseMembers']));
    }

    private static function controller(PDO $database, Config $config, SecretCipher $cipher): CinemaController
    {
        $client = new TmdbClient();
        $titles = new CinemaTitleRepository($database); $opinions = new CinemaOpinionRepository($database); $series = new CinemaSeriesRepository($database);
        $settings = self::settings($database, $cipher, $client);
        $titleService = new CinemaTitleService($titles, $opinions, $settings, $client);
        $seriesService = new CinemaSeriesService($series, $titles, $titleService, $settings, $client);
        return new CinemaController(
            new CinemaService($titles, $opinions, $series, $settings, $titleService, $seriesService), $titleService, new CinemaOpinionService($opinions, $titles, $titleService), $seriesService,
            new CinemaNightService(new CinemaNightRepository($database), $titles, $opinions, $settings), $settings, new CinemaImageService($client, $config->cinemaImagesPath())
        );
    }

    private static function settings(PDO $database, SecretCipher $cipher, TmdbClient $client): CinemaSettingsService
    {
        return new CinemaSettingsService(new CinemaSettingsRepository($database), $cipher, $client);
    }
}
