<?php
declare(strict_types=1);

namespace FamilyHub\Routes;

use FamilyHub\Controllers\RewardController;
use FamilyHub\Core\Router;
use FamilyHub\Services\AuthService;

/** Schatzkiste: Wünsche, Sterne und Wunschanfragen der Kinder. */
final class RewardRoutes
{
    public static function register(Router $router, AuthService $auth, RewardController $rewards): void
    {
        $router->get('/v1/rewards', static function () use ($auth, $rewards): void {
            $rewards->index($auth->requireUser());
        });
        $router->post('/v1/rewards', static function () use ($auth, $rewards): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf(); $rewards->create($actor);
        });
        $router->post('/v1/rewards/bonus', static function () use ($auth, $rewards): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf(); $rewards->bonus($actor);
        });
        $router->post('/v1/rewards/{uuid}/redeem', static function (string $uuid) use ($auth, $rewards): void {
            $actor = $auth->requireUser(); $auth->requireCsrf(); $rewards->redeem($uuid, $actor);
        });
        $router->post('/v1/rewards/{uuid}/requests', static function (string $uuid) use ($auth, $rewards): void {
            $actor = $auth->requireUser(['CHILD']); $auth->requireCsrf(); $rewards->request($uuid, $actor);
        });
        $router->delete('/v1/rewards/{uuid}', static function (string $uuid) use ($auth, $rewards): void {
            $auth->requireAdult(); $auth->requireCsrf(); $rewards->delete($uuid);
        });
        $router->post('/v1/reward-requests/{uuid}/withdraw', static function (string $uuid) use ($auth, $rewards): void {
            $actor = $auth->requireUser(['CHILD']); $auth->requireCsrf(); $rewards->withdrawRequest($uuid, $actor);
        });
        $router->post('/v1/reward-requests/{uuid}/approve', static function (string $uuid) use ($auth, $rewards): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf(); $rewards->approveRequest($uuid, $actor);
        });
        $router->post('/v1/reward-requests/{uuid}/decline', static function (string $uuid) use ($auth, $rewards): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf(); $rewards->declineRequest($uuid, $actor);
        });
    }
}
