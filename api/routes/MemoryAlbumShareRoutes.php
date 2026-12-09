<?php
declare(strict_types=1);

namespace FamilyHub\Routes;

use FamilyHub\Controllers\MemoryAlbumShareController;
use FamilyHub\Core\Router;
use FamilyHub\Services\AuthService;

final class MemoryAlbumShareRoutes
{
    public static function register(Router $router, AuthService $auth, MemoryAlbumShareController $shares): void
    {
        $router->get('/v1/memory-album-shares', static function () use ($auth, $shares): void { $auth->requireAdult(); $shares->index(); });
        $router->post('/v1/memory-album-shares', static function () use ($auth, $shares): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf(); $shares->create($actor);
        });
        $router->put('/v1/memory-album-shares/{shareUuid}', static function (string $shareUuid) use ($auth, $shares): void {
            $auth->requireAdult(); $auth->requireCsrf(); $shares->update($shareUuid);
        });
        $router->delete('/v1/memory-album-shares/{shareUuid}', static function (string $shareUuid) use ($auth, $shares): void {
            $auth->requireAdult(); $auth->requireCsrf(); $shares->revoke($shareUuid);
        });
        $router->get('/v1/memory-album-shares/{token}', static function (string $token) use ($shares): void { $shares->show($token); });
        $router->post('/v1/memory-album-shares/{token}/unlock', static function (string $token) use ($shares): void { $shares->unlock($token); });
        $router->get('/v1/memory-album-shares/{token}/events/{eventUuid}', static function (string $token, string $eventUuid) use ($shares): void { $shares->event($token, $eventUuid); });
        $router->get('/v1/memory-album-shares/{token}/media/{mediaUuid}', static function (string $token, string $mediaUuid) use ($shares): void { $shares->media($token, $mediaUuid); });
    }
}
