<?php
declare(strict_types=1);

namespace FamilyHub\Routes;

use FamilyHub\Controllers\FamilyMemberController;
use FamilyHub\Core\Router;
use FamilyHub\Services\AuthService;

final class FamilyMemberRoutes
{
    public static function register(Router $router, AuthService $auth, FamilyMemberController $members): void
    {
        $router->get('/v1/family-members', static function () use ($auth, $members): void {
            $auth->requireUser(); $members->index();
        });
        $router->post('/v1/family-members', static function () use ($auth, $members): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf(); $members->create($actor);
        });
        $router->put('/v1/family-members/{uuid}', static function (string $uuid) use ($auth, $members): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf(); $members->update($actor, $uuid);
        });
        $router->delete('/v1/family-members/{uuid}', static function (string $uuid) use ($auth, $members): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf(); $members->delete($actor, $uuid);
        });
    }
}
