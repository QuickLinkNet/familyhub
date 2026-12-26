<?php
declare(strict_types=1);

namespace FamilyHub\Routes;

use FamilyHub\Controllers\ShoppingController;
use FamilyHub\Core\Router;
use FamilyHub\Services\AuthService;

/** Artikel verwaltet jedes Profil, ganze Listen nur Erwachsene. */
final class ShoppingRoutes
{
    public static function register(Router $router, AuthService $auth, ShoppingController $shopping): void
    {
        $member = static function () use ($auth): array { $actor = $auth->requireUser(); $auth->requireCsrf(); return $actor; };
        $adult = static function () use ($auth): array { $actor = $auth->requireAdult(); $auth->requireCsrf(); return $actor; };

        $router->get('/v1/shopping-lists', static function () use ($auth, $shopping): void { $auth->requireUser(); $shopping->index(); });
        $router->post('/v1/shopping-lists', static function () use ($adult, $shopping): void { $shopping->createList($adult()); });
        $router->post('/v1/shopping-lists/{uuid}/items', static function (string $uuid) use ($member, $shopping): void { $shopping->createItem($uuid, $member()); });
        $router->post('/v1/shopping-lists/{uuid}/clear-checked', static function (string $uuid) use ($adult, $shopping): void { $adult(); $shopping->clearChecked($uuid); });
        $router->delete('/v1/shopping-lists/{uuid}', static function (string $uuid) use ($adult, $shopping): void { $adult(); $shopping->deleteList($uuid); });
        $router->put('/v1/shopping-items/{uuid}', static function (string $uuid) use ($member, $shopping): void { $member(); $shopping->updateItem($uuid); });
        $router->post('/v1/shopping-items/{uuid}/toggle', static function (string $uuid) use ($member, $shopping): void { $shopping->toggle($uuid, $member()); });
        $router->delete('/v1/shopping-items/{uuid}', static function (string $uuid) use ($member, $shopping): void { $member(); $shopping->deleteItem($uuid); });
    }
}
