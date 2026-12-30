<?php
declare(strict_types=1);

namespace FamilyHub\Routes;

use FamilyHub\Controllers\AuthController;
use FamilyHub\Core\Response;
use FamilyHub\Core\Router;
use FamilyHub\Services\AuthService;
use FamilyHub\Services\ChildAddressService;

final class CompanionRoutes
{
    public static function register(Router $router, AuthService $auth, AuthController $controller, ChildAddressService $addresses): void
    {
        $router->post('/v1/auth/invitations', static function () use ($auth, $controller): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf(); $controller->createInvitation($actor);
        });
        $router->get('/v1/auth/invitations/{token}', static function (string $token) use ($controller): void {
            $controller->invitation($token);
        });
        $router->post('/v1/auth/invitations/{token}/redeem', static function (string $token) use ($controller): void {
            $controller->redeemInvitation($token);
        });
        $router->get('/v1/auth/child-addresses/{memberId}', static function (string $memberId) use ($auth, $addresses): void {
            Response::success($addresses->read($auth->requireAdult(), $memberId));
        });
        $router->post('/v1/auth/child-addresses/{memberId}', static function (string $memberId) use ($auth, $addresses): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf();
            Response::success($addresses->create($actor, $memberId), 201);
        });
        $router->delete('/v1/auth/child-addresses/{memberId}', static function (string $memberId) use ($auth, $addresses): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf();
            $addresses->remove($actor, $memberId); Response::noContent();
        });
        $router->post('/v1/auth/start', static function () use ($controller): void {
            $controller->openWithStartKey();
        });
        $router->get('/v1/admin/devices', static function () use ($auth, $controller): void {
            $auth->requireAdmin(); $controller->devices();
        });
        $router->delete('/v1/admin/devices/{uuid}', static function (string $uuid) use ($auth, $controller): void {
            $auth->requireAdmin(); $auth->requireCsrf(); $controller->revokeDevice($uuid);
        });
    }
}
