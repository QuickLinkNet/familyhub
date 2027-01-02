<?php
declare(strict_types=1);

namespace FamilyHub\Routes;

use FamilyHub\Controllers\PlannerController;
use FamilyHub\Core\HouseholdClock;
use FamilyHub\Core\Router;
use FamilyHub\Repositories\CalendarRepository;
use FamilyHub\Repositories\FamilyMemberRepository;
use FamilyHub\Repositories\HolidayRepository;
use FamilyHub\Repositories\PlannerRepository;
use FamilyHub\Repositories\TaskRepository;
use FamilyHub\Services\AuthService;
use FamilyHub\Services\CalendarService;
use FamilyHub\Services\PlannerMagnetService;
use FamilyHub\Services\PlannerPlaceService;
use FamilyHub\Services\PlannerTaskService;
use FamilyHub\Services\PlannerWeekService;
use FamilyHub\Services\SchoolService;
use FamilyHub\Services\TaskService;
use FamilyHub\Services\WallPresentationService;
use PDO;

/** Der Wochenplaner ist vorerst nur für Erwachsene, auch das Ansehen (Spec 33 §6). */
final class PlannerRoutes
{
    public static function register(Router $router, AuthService $auth, PDO $database, CalendarService $calendar, TaskService $tasks, SchoolService $school, WallPresentationService $wall): void
    {
        $planner = new PlannerRepository($database);
        $members = new FamilyMemberRepository($database);
        $taskRepository = new TaskRepository($database);
        $clock = new HouseholdClock($database);
        $places = new PlannerPlaceService($planner, $members);
        $controller = new PlannerController(
            new PlannerWeekService($calendar, $taskRepository, $school, new HolidayRepository($database), $members, $planner, $places, $clock),
            new PlannerMagnetService($calendar, new CalendarRepository($database), new PlannerTaskService($tasks, $taskRepository), $clock),
            $places,
            $planner,
            $wall
        );
        $router->get('/v1/planner/week', static function () use ($auth, $controller): void { $controller->week($auth->requireAdult()); });
        $router->get('/v1/planner/weather', static function () use ($auth, $controller): void { $auth->requireAdult(); $controller->weather(); });
        $router->post('/v1/planner/magnets', static function () use ($auth, $controller): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf(); $controller->pin($actor);
        });
        $router->put('/v1/planner/magnets/{uuid}', static function (string $uuid) use ($auth, $controller): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf(); $controller->change($uuid, $actor);
        });
        $router->put('/v1/planner/magnets/{uuid}/day', static function (string $uuid) use ($auth, $controller): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf(); $controller->move($uuid, $actor);
        });
        $router->delete('/v1/planner/magnets/{uuid}/{date}', static function (string $uuid, string $date) use ($auth, $controller): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf(); $controller->remove($uuid, $date, $actor);
        });
        $router->put('/v1/planner/places', static function () use ($auth, $controller): void {
            $auth->requireAdult(); $auth->requireCsrf(); $controller->place();
        });
        $router->post('/v1/planner/own-magnets', static function () use ($auth, $controller): void {
            $actor = $auth->requireAdult(); $auth->requireCsrf(); $controller->addOwn($actor);
        });
        $router->delete('/v1/planner/own-magnets/{uuid}', static function (string $uuid) use ($auth, $controller): void {
            $auth->requireAdult(); $auth->requireCsrf(); $controller->removeOwn($uuid);
        });
    }
}
