<?php
declare(strict_types=1);

namespace FamilyHub\Routes;

use FamilyHub\Core\JsonBody;
use FamilyHub\Core\Response;
use FamilyHub\Core\Router;
use FamilyHub\Services\AuthService;
use FamilyHub\Services\PasskeyService;

final class PasskeyRoutes
{
    public static function register(Router $router, AuthService $auth, PasskeyService $passkeys): void
    {
        $router->post('/v1/auth/passkeys/login-options', static function () use ($passkeys): void {
            Response::success($passkeys->loginOptions());
        });
        $router->post('/v1/auth/passkeys/login', static function () use ($passkeys): void {
            Response::success($passkeys->login(JsonBody::read()));
        });
        $router->get('/v1/auth/passkeys', static function () use ($auth, $passkeys): void {
            Response::success($passkeys->list($auth->requireUser()));
        });
        $router->post('/v1/auth/passkeys/options', static function () use ($auth, $passkeys): void {
            $actor = $auth->requireUser(); $auth->requireCsrf();
            Response::success($passkeys->registrationOptions($actor));
        });
        $router->post('/v1/auth/passkeys', static function () use ($auth, $passkeys): void {
            $actor = $auth->requireUser(); $auth->requireCsrf();
            Response::success($passkeys->register($actor, JsonBody::read()), 201);
        });
        $router->delete('/v1/auth/passkeys/{id}', static function (string $id) use ($auth, $passkeys): void {
            $actor = $auth->requireUser(); $auth->requireCsrf();
            $passkeys->delete($actor, $id);
            Response::noContent();
        });
    }
}
