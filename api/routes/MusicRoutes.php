<?php
declare(strict_types=1);

namespace FamilyHub\Routes;

use FamilyHub\Config\Config;
use FamilyHub\Core\JsonBody;
use FamilyHub\Core\PhotoStore;
use FamilyHub\Core\Response;
use FamilyHub\Core\Router;
use FamilyHub\Core\SongStore;
use FamilyHub\Repositories\FamilyMemberRepository;
use FamilyHub\Repositories\SongRepository;
use FamilyHub\Services\AuthService;
use FamilyHub\Services\MusicService;
use PDO;

/** Hören darf jedes Profil, was für es bestimmt ist. Hinzufügen und Ändern nur Erwachsene. */
final class MusicRoutes
{
    public static function register(Router $router, AuthService $auth, PDO $database, Config $config): void
    {
        $music = new MusicService(new SongRepository($database), new FamilyMemberRepository($database), new SongStore($config->musicPath()), new PhotoStore($config->musicCoversPath()));
        $adult = static function () use ($auth): array { $actor = $auth->requireAdult(); $auth->requireCsrf(); return $actor; };
        // Ein laufendes Lied darf andere Anfragen nicht über die Sitzung aufhalten.
        $listener = static function () use ($auth): array {
            $actor = $auth->requireUser();
            if (session_status() === PHP_SESSION_ACTIVE) { session_write_close(); }
            return $actor;
        };

        $router->get('/v1/songs', static function () use ($auth, $music): void { Response::success($music->all($auth->requireUser())); });
        $router->post('/v1/songs', static function () use ($adult, $music): void { $actor = $adult(); Response::success($music->add($_FILES['song'] ?? [], $_POST, $actor), 201); });
        $router->put('/v1/songs/{id}', static function (string $id) use ($adult, $music): void { $actor = $adult(); Response::success($music->update($id, JsonBody::read(), $actor)); });
        $router->delete('/v1/songs/{id}', static function (string $id) use ($adult, $music): void { $adult(); $music->delete($id); Response::noContent(); });
        $router->get('/v1/songs/{id}/audio', static function (string $id) use ($listener, $music): void { $song = $music->audio($id, $listener()); Response::audio($song['path'], $song['mimeType']); });
        $router->get('/v1/songs/{id}/cover', static function (string $id) use ($listener, $music): void { $cover = $music->cover($id, $listener()); Response::image($cover['path'], $cover['mimeType']); });
    }
}
