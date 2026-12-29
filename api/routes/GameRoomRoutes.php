<?php
declare(strict_types=1);

namespace FamilyHub\Routes;

use FamilyHub\Core\JsonBody;
use FamilyHub\Core\Response;
use FamilyHub\Core\Router;
use FamilyHub\Repositories\FamilyMemberRepository;
use FamilyHub\Repositories\GameRoomRepository;
use FamilyHub\Repositories\GameUnlockRepository;
use FamilyHub\Services\AuthService;
use FamilyHub\Services\GameAccessService;
use FamilyHub\Services\GameRoomService;
use FamilyHub\Services\GolfRules;
use PDO;

/** Online-Runden und Spiele, die sich Kinder erst verdienen. Freischalten dürfen nur Erwachsene. */
final class GameRoomRoutes
{
    public static function register(Router $router, AuthService $auth, PDO $database): void
    {
        $access = new GameAccessService(new GameUnlockRepository($database), new FamilyMemberRepository($database));
        $rooms = new GameRoomService($database, new GameRoomRepository($database), $access, ['golf' => new GolfRules()]);
        // Spielende Geräte fragen mehrmals in der Sekunde. Die Sitzung darf dabei nichts anderes aufhalten.
        $free = static function (array $actor): array {
            if (session_status() === PHP_SESSION_ACTIVE) { session_write_close(); }
            return $actor;
        };
        $viewer = static fn (): array => $free($auth->requireUser());
        $player = static function () use ($auth, $free): array { $actor = $auth->requireUser(); $auth->requireCsrf(); return $free($actor); };

        $router->get('/v1/games/unlocked', static function () use ($viewer, $access): void { Response::success($access->openFor($viewer())); });
        $router->get('/v1/family-members/{uuid}/game-unlocks', static function (string $uuid) use ($auth, $access): void {
            Response::success($access->unlocked($auth->requireAdult(), $uuid));
        });
        $router->put('/v1/family-members/{uuid}/game-unlocks/{game}', static function (string $uuid, string $game) use ($auth, $access): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf();
            Response::success($access->change($actor, $uuid, $game, JsonBody::read()));
        });

        $router->get('/v1/games/{game}/rooms', static function (string $game) use ($viewer, $rooms): void { Response::success($rooms->lobby($viewer(), $game)); });
        $router->post('/v1/games/{game}/rooms', static function (string $game) use ($player, $rooms): void { Response::success($rooms->open($player(), $game, JsonBody::read()), 201); });
        $router->get('/v1/game-rooms/{code}', static function (string $code) use ($viewer, $rooms): void { Response::success($rooms->show($viewer(), $code)); });
        $router->post('/v1/game-rooms/{code}/join', static function (string $code) use ($player, $rooms): void { Response::success($rooms->join($player(), $code)); });
        $router->post('/v1/game-rooms/{code}/start', static function (string $code) use ($player, $rooms): void { Response::success($rooms->start($player(), $code)); });
        $router->post('/v1/game-rooms/{code}/moves', static function (string $code) use ($player, $rooms): void { Response::success($rooms->act($player(), $code, JsonBody::read())); });
        $router->post('/v1/game-rooms/{code}/leave', static function (string $code) use ($player, $rooms): void { $rooms->leave($player(), $code); Response::noContent(); });
    }
}
