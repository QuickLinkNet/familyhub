<?php
declare(strict_types=1);

namespace FamilyHub\Routes;

use FamilyHub\Controllers\MemoryEventController;
use FamilyHub\Core\Router;
use FamilyHub\Services\AuthService;

final class MemoryRoutes
{
    public static function register(Router $router, AuthService $auth, MemoryEventController $memories): void
    {
        $router->get('/v1/memory-events', static function () use ($auth, $memories): void {
            $auth->requireUser(); $memories->index();
        });
        $router->get('/v1/memory-events/{uuid}', static function (string $uuid) use ($auth, $memories): void {
            $auth->requireUser(); $memories->show($uuid);
        });
        $router->post('/v1/memory-events', static function () use ($auth, $memories): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf(); $memories->create($actor);
        });
        $router->put('/v1/memory-events/{uuid}', static function (string $uuid) use ($auth, $memories): void {
            $auth->requireAdult(); $auth->requireCsrf(); $memories->update($uuid);
        });
        $router->put('/v1/memory-events/{uuid}/cover', static function (string $uuid) use ($auth, $memories): void {
            $auth->requireAdult(); $auth->requireCsrf(); $memories->setCover($uuid);
        });
        $router->delete('/v1/memory-events/{uuid}', static function (string $uuid) use ($auth, $memories): void {
            $auth->requireAdult(); $auth->requireCsrf(); $memories->delete($uuid);
        });
        $router->post('/v1/memory-events/{uuid}/media', static function (string $uuid) use ($auth, $memories): void {
            $actor = $auth->requireUser(); $auth->requireCsrf(); $memories->upload($uuid, $actor);
        });
        $router->get('/v1/memory-media/{uuid}', static function (string $uuid) use ($auth, $memories): void {
            $auth->requireUser(); $memories->media($uuid);
        });
        $router->delete('/v1/memory-media/{uuid}', static function (string $uuid) use ($auth, $memories): void {
            $auth->requireAdult(); $auth->requireCsrf(); $memories->deleteMedia($uuid);
        });
    }
}
