<?php
declare(strict_types=1);

namespace FamilyHub\Routes;

use FamilyHub\Config\Config;
use FamilyHub\Controllers\RecipeMagnetController;
use FamilyHub\Core\PhotoStore;
use FamilyHub\Core\Router;
use FamilyHub\Repositories\FamilyMemberRepository;
use FamilyHub\Repositories\MealPollRepository;
use FamilyHub\Repositories\MealRepository;
use FamilyHub\Repositories\PantryRepository;
use FamilyHub\Repositories\ShoppingRepository;
use FamilyHub\Services\AuthService;
use FamilyHub\Services\IngredientParser;
use FamilyHub\Services\MealPollReminders;
use FamilyHub\Services\MealPollService;
use FamilyHub\Services\MealService;
use FamilyHub\Services\PantryService;
use FamilyHub\Services\PublicWebFetcher;
use FamilyHub\Services\RecipeCatchService;
use FamilyHub\Services\RecipeLook;
use FamilyHub\Services\RecipePageReader;
use FamilyHub\Services\RecipePhotoService;
use FamilyHub\Services\RecipeStepReader;
use PDO;

/** Fangen und Starten dürfen Erwachsene, mitwischen darf jedes Profil. */
final class RecipeMagnetRoutes
{
    public static function reminders(PDO $database): MealPollReminders
    {
        return new MealPollReminders(self::polls($database), new FamilyMemberRepository($database));
    }

    public static function register(Router $router, AuthService $auth, PDO $database, Config $config): void
    {
        $magnet = new RecipeMagnetController(self::catches($database, $config), self::polls($database));
        $adult = static function () use ($auth): array { $actor = $auth->requireAdult(); $auth->requireCsrf(); return $actor; };

        $router->post('/v1/recipe-magnet/preview', static function () use ($adult, $magnet): void { $adult(); $magnet->preview(); });
        $router->get('/v1/recipe-magnet/photos/{token}', static function (string $token) use ($auth, $magnet): void { $auth->requireAdult(); $magnet->photo($token); });
        $router->post('/v1/recipe-magnet/recipes', static function () use ($adult, $magnet): void { $magnet->keep($adult()); });
        $router->get('/v1/meal-poll', static function () use ($auth, $magnet): void { $magnet->poll($auth->requireUser()); });
        $router->post('/v1/meal-poll', static function () use ($adult, $magnet): void { $magnet->startPoll($adult()); });
        $router->post('/v1/meal-poll/votes', static function () use ($auth, $magnet): void { $actor = $auth->requireUser(); $auth->requireCsrf(); $magnet->vote($actor); });
        $router->post('/v1/meal-poll/count', static function () use ($adult, $magnet): void { $magnet->countPoll($adult()); });
        $router->post('/v1/meal-poll/winner', static function () use ($adult, $magnet): void { $magnet->chooseWinner($adult()); });
        $router->delete('/v1/meal-poll', static function () use ($adult, $magnet): void { $adult(); $magnet->closePoll(); });
    }

    private static function catches(PDO $database, Config $config): RecipeCatchService
    {
        $recipes = new MealRepository($database); $ingredients = new IngredientParser();
        return new RecipeCatchService(
            $recipes, new MealService($recipes, new ShoppingRepository($database)), new RecipePhotoService($recipes, new PhotoStore($config->recipePhotosPath())), new PhotoStore($config->recipeCatchesPath()),
            new PublicWebFetcher(), new RecipePageReader($ingredients, new RecipeStepReader(), new RecipeLook()), $ingredients, new PantryService(new PantryRepository($database))
        );
    }

    private static function polls(PDO $database): MealPollService
    {
        $recipes = new MealRepository($database); $shopping = new ShoppingRepository($database);
        return new MealPollService(new MealPollRepository($database), $recipes, new FamilyMemberRepository($database), $shopping, new MealService($recipes, $shopping), new PantryService(new PantryRepository($database)));
    }
}
