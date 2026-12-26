<?php
declare(strict_types=1);

namespace FamilyHub\Routes;

use FamilyHub\Controllers\MemoryShareController;
use FamilyHub\Core\Router;
use FamilyHub\Services\AuthService;

final class MemoryShareRoutes
{
    public static function register(Router $router, AuthService $auth, MemoryShareController $shares): void
    {
        $router->get('/v1/memory-shares', static function () use ($auth, $shares): void { $auth->requireAdult(); $shares->all(); });
        $router->get('/v1/memory-events/{eventUuid}/shares', static function (string $eventUuid) use ($auth, $shares): void {
            $auth->requireAdult(); $shares->index($eventUuid);
        });
        $router->post('/v1/memory-events/{eventUuid}/shares', static function (string $eventUuid) use ($auth, $shares): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf(); $shares->create($eventUuid, $actor);
        });
        $router->put('/v1/memory-events/{eventUuid}/shares/{shareUuid}', static function (string $eventUuid, string $shareUuid) use ($auth, $shares): void {
            $auth->requireAdult(); $auth->requireCsrf(); $shares->update($eventUuid, $shareUuid);
        });
        $router->delete('/v1/memory-events/{eventUuid}/shares/{shareUuid}', static function (string $eventUuid, string $shareUuid) use ($auth, $shares): void {
            $auth->requireAdult(); $auth->requireCsrf(); $shares->revoke($eventUuid, $shareUuid);
        });
        $router->get('/v1/memory-shares/{token}', static function (string $token) use ($shares): void { $shares->show($token); });
        $router->post('/v1/memory-shares/{token}/unlock', static function (string $token) use ($shares): void { $shares->unlock($token); });
        $router->get('/v1/memory-shares/{token}/media/{mediaUuid}', static function (string $token, string $mediaUuid) use ($shares): void { $shares->media($token, $mediaUuid); });
    }
}
