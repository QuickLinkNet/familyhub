<?php
declare(strict_types=1);

namespace FamilyHub\Routes;

use FamilyHub\Controllers\BoardController;
use FamilyHub\Core\HouseholdClock;
use FamilyHub\Core\Router;
use FamilyHub\Repositories\BoardCardRepository;
use FamilyHub\Repositories\BoardMarkRepository;
use FamilyHub\Repositories\RewardRepository;
use FamilyHub\Services\AuthService;
use FamilyHub\Services\BoardCardService;
use FamilyHub\Services\BoardService;
use FamilyHub\Services\MagnetService;
use PDO;

/** Die Tafel: Karten hängen Eltern auf, Magnete setzen Kinder und Eltern. */
final class BoardRoutes
{
    public static function register(Router $router, AuthService $auth, PDO $database, RewardRepository $rewards): void
    {
        $cards = new BoardCardRepository($database);
        $magnets = new MagnetService($database);
        $board = new BoardController(
            new BoardService($cards, new BoardMarkRepository($database, $rewards), $magnets, $rewards, new HouseholdClock($database)),
            new BoardCardService($cards, $magnets),
            $magnets
        );
        $router->get('/v1/board', static function () use ($auth, $board): void {
            $board->show($auth->requireUser());
        });
        $router->post('/v1/board/cards', static function () use ($auth, $board): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf(); $board->pin($actor);
        });
        $router->put('/v1/board/cards/{uuid}', static function (string $uuid) use ($auth, $board): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf(); $board->updateCard($uuid, $actor);
        });
        $router->delete('/v1/board/cards/{uuid}', static function (string $uuid) use ($auth, $board): void {
            $auth->requireAdult(); $auth->requireCsrf(); $board->takeDown($uuid);
        });
        $router->post('/v1/board/marks', static function () use ($auth, $board): void {
            $actor = $auth->requireUser(); $auth->requireCsrf(); $board->setMark($actor);
        });
        $router->delete('/v1/board/marks/{card}/{member}/{date}', static function (string $card, string $member, string $date) use ($auth, $board): void {
            $actor = $auth->requireUser(); $auth->requireCsrf(); $board->removeMark($card, $member, $date, $actor);
        });
        $router->put('/v1/board/magnet', static function () use ($auth, $board): void {
            $actor = $auth->requireUser(); $auth->requireCsrf(); $board->chooseMagnet($actor);
        });
    }
}
