<?php
declare(strict_types=1);

/** Browsernamen für die Geräteliste. */

use FamilyHub\Core\BrowserName;

require dirname(__DIR__) . '/core/BrowserName.php';

$chrome = 'AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
$samples = [
    "Mozilla/5.0 (Linux; Android 10; K) {$chrome}" => 'Chrome',
    'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/28.0 Chrome/130.0.0.0 Safari/537.36' => 'Samsung Internet',
    'Mozilla/5.0 (Linux; Android 11; KFTRWI) AppleWebKit/537.36 (KHTML, like Gecko) Silk/130.4 like Chrome/130.0 Safari/537.36' => 'Amazon Silk',
    'Mozilla/5.0 (Linux; Android 13; Demo; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Safari/537.36' => 'In einer anderen App',
    'Mozilla/5.0 (Linux; Android 13; Demo; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Safari/537.36 FamilyHubApp/0.1.1' => 'FamilyHub-App',
    'Mozilla/5.0 (Android 14; Tablet; rv:140.0) Gecko/140.0 Firefox/140.0' => 'Firefox',
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) {$chrome} Edg/143.0.0.0" => 'Edge',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' => 'Safari',
    '' => null,
];
foreach ($samples as $agent => $expected) {
    if (BrowserName::from((string) $agent) !== $expected) {
        fwrite(STDERR, "Browser name: {$agent} wurde nicht als " . ($expected ?? 'unbekannt') . " erkannt.\n");
        exit(1);
    }
}
echo "Browser name smoke test passed.\n";
