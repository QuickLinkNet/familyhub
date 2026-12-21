<?php
declare(strict_types=1);

namespace FamilyHub\Routes;

use FamilyHub\Core\Response;
use FamilyHub\Core\Router;
use FamilyHub\Services\AuthService;
use FamilyHub\Services\SafariProgressService;

final class SafariRoutes
{
    public static function register(Router $router, AuthService $auth, SafariProgressService $progress): void
    {
        $router->get('/v1/games/safari', static function () use ($auth, $progress): void {
            $actor = $auth->requireUser();
            Response::success($progress->show($actor['id']));
        });
        $router->post('/v1/games/safari/chapters/{chapter}/complete', static function (string $chapter) use ($auth, $progress): void {
            $actor = $auth->requireUser();
            $auth->requireCsrf();
            Response::success($progress->complete($actor['id'], $chapter));
        });
    }
}
