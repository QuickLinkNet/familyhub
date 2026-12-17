<?php
declare(strict_types=1);

/** Jede in api/index.php erzeugte Klasse muss importiert sein und als Datei existieren. */
$apiRoot = dirname(__DIR__);
$source = file_get_contents($argv[1] ?? $apiRoot . '/index.php');
if ($source === false) {
    throw new RuntimeException('api/index.php ist nicht lesbar.');
}

preg_match_all('/^use FamilyHub\\\\(\w+)\\\\(\w+);/m', $source, $imports, PREG_SET_ORDER);
$imported = [];
foreach ($imports as [, $area, $class]) {
    $imported[$class] = true;
    if (!is_file($apiRoot . '/' . strtolower($area) . '/' . $class . '.php')) {
        throw new RuntimeException("Importierte Klasse ohne Datei: {$area}\\{$class}");
    }
}

preg_match_all('/\bnew ([A-Z]\w+)|(?<![\\\\\w])([A-Z]\w+)::/', $source, $usages, PREG_SET_ORDER);
foreach ($usages as $usage) {
    $class = $usage[2] ?? $usage[1];
    if (!isset($imported[$class]) && !class_exists($class)) {
        throw new RuntimeException("In api/index.php fehlt der Import für {$class}.");
    }
}

echo "Index imports smoke test passed.\n";
