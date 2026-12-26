<?php
declare(strict_types=1);

namespace FamilyHub\Routes;

use FamilyHub\Config\Config;
use FamilyHub\Controllers\ScannerController;
use FamilyHub\Core\PhotoStore;
use FamilyHub\Core\Router;
use FamilyHub\Repositories\ProductRepository;
use FamilyHub\Repositories\ScanRepository;
use FamilyHub\Repositories\ShoppingRepository;
use FamilyHub\Services\AuthService;
use FamilyHub\Services\OpenFoodFactsClient;
use FamilyHub\Services\ProductService;
use FamilyHub\Services\PublicWebFetcher;
use FamilyHub\Services\ScanService;
use PDO;

/** Scannen darf, wer Artikel eintragen darf: jedes Profil. */
final class ScannerRoutes
{
    /** Beim Scannen wartet jemand mit der Packung in der Hand. */
    private const LOOKUP_SECONDS = 5;

    public static function register(Router $router, AuthService $auth, PDO $database, Config $config): void
    {
        $products = new ProductService(new ProductRepository($database), new OpenFoodFactsClient(new PublicWebFetcher(null, null, self::LOOKUP_SECONDS)), new PhotoStore($config->productPhotosPath()));
        $scanner = new ScannerController(new ScanService($database, new ScanRepository($database), $products, new ShoppingRepository($database)), $products);
        $member = static function () use ($auth): array { $actor = $auth->requireUser(); $auth->requireCsrf(); return $actor; };

        $router->get('/v1/scanner', static function () use ($auth, $scanner): void { $auth->requireUser(); $scanner->overview(); });
        $router->post('/v1/scans', static function () use ($member, $scanner): void { $scanner->scan($member()); });
        $router->delete('/v1/scans/{id}', static function (string $id) use ($member, $scanner): void { $member(); $scanner->undo($id); });
        $router->put('/v1/products/{code}', static function (string $code) use ($member, $scanner): void { $scanner->save($code, $member()); });
        $router->get('/v1/products/{code}/photo', static function (string $code) use ($auth, $scanner): void { $auth->requireUser(); $scanner->photo($code); });
        $router->post('/v1/products/{code}/photo', static function (string $code) use ($member, $scanner): void { $scanner->upload($code, $member()); });
        $router->delete('/v1/products/{code}', static function (string $code) use ($auth, $scanner): void { $auth->requireAdult(); $auth->requireCsrf(); $scanner->forget($code); });
    }
}
