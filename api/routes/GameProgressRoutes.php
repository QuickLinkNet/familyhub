<?php
declare(strict_types=1);

namespace FamilyHub\Routes;

use FamilyHub\Core\JsonBody;
use FamilyHub\Core\Response;
use FamilyHub\Core\Router;
use FamilyHub\Repositories\FamilyMemberRepository;
use FamilyHub\Repositories\GameProgressRepository;
use FamilyHub\Services\AuthService;
use FamilyHub\Services\GameProgressService;
use PDO;

/** Jede Person speichert ihren eigenen Stand. Nachtragen dürfen nur Erwachsene. */
final class GameProgressRoutes
{
    public static function register(Router $router, AuthService $auth, PDO $database): void
    {
        $progress = new GameProgressService(new GameProgressRepository($database), new FamilyMemberRepository($database));
        $router->get('/v1/games/progress/{game}', static function (string $game) use ($auth, $progress): void {
            Response::success($progress->show($auth->requireUser()['id'], $game));
        });
        $router->put('/v1/games/progress/{game}', static function (string $game) use ($auth, $progress): void {
            $actor = $auth->requireUser(); $auth->requireCsrf();
            Response::success($progress->save($actor['id'], $game, JsonBody::read()));
        });
        $router->get('/v1/family-members/{uuid}/games', static function (string $uuid) use ($auth, $progress): void {
            Response::success($progress->overview($auth->requireAdult(), $uuid));
        });
        $router->put('/v1/family-members/{uuid}/games/{game}', static function (string $uuid, string $game) use ($auth, $progress): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf();
            Response::success($progress->catchUp($actor, $uuid, $game, JsonBody::read()));
        });
    }
}
