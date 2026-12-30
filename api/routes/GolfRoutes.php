<?php
declare(strict_types=1);

namespace FamilyHub\Routes;

use FamilyHub\Core\HouseholdClock;
use FamilyHub\Core\JsonBody;
use FamilyHub\Core\Response;
use FamilyHub\Core\Router;
use FamilyHub\Repositories\FamilyMemberRepository;
use FamilyHub\Repositories\GameUnlockRepository;
use FamilyHub\Repositories\GolfBestRepository;
use FamilyHub\Repositories\GolfCareerRepository;
use FamilyHub\Services\AuthService;
use FamilyHub\Services\GameAccessService;
use FamilyHub\Services\GolfBoardService;
use FamilyHub\Services\GolfCareerService;
use PDO;

/** Golf-Karriere der angemeldeten Person (Münzen, Laden, Kleidung, Aufgaben) und die Bestenliste der Familie. */
final class GolfRoutes
{
    public static function register(Router $router, AuthService $auth, PDO $database): void
    {
        $access = new GameAccessService(new GameUnlockRepository($database), new FamilyMemberRepository($database));
        $boards = new GolfBoardService(new GolfBestRepository($database), $access);
        $careers = new GolfCareerService($database, new GolfCareerRepository($database), $access, $boards, new HouseholdClock($database));
        $player = static function () use ($auth): array { $actor = $auth->requireUser(); $auth->requireCsrf(); return $actor; };

        $router->get('/v1/golf/career', static function () use ($auth, $careers): void { Response::success($careers->show($auth->requireUser())); });
        $router->get('/v1/golf/boards', static function () use ($auth, $boards): void { Response::success($boards->show($auth->requireUser())); });
        $router->post('/v1/golf/career/events', static function () use ($player, $careers): void { Response::success($careers->record($player(), JsonBody::read())); });
        $router->post('/v1/golf/career/buy', static function () use ($player, $careers): void { Response::success($careers->buy($player(), JsonBody::read())); });
        $router->put('/v1/golf/career/worn', static function () use ($player, $careers): void { Response::success($careers->wear($player(), JsonBody::read())); });
    }
}
