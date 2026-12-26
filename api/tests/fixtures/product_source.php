<?php
declare(strict_types=1);

/** Erfundene Antworten der Produktdatenbank: Adresse → [Status, Inhalt, Weiterleitung]. */
$answer = static fn (array $product): array => [200, json_encode(['status' => 1, 'product' => $product], JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE), ''];

return [
    // Haferdrink mit deutschem Namen, Marke und Bild
    '4000000000013' => $answer(['product_name' => 'Oat drink', 'product_name_de' => 'Haferdrink &amp; mehr', 'brands' => 'Haferglück,Andere', 'quantity' => '1l', 'image_front_url' => 'https://images.openfoodfacts.org/images/products/400/000/000/0013/front_de.3.400.jpg', 'categories_tags' => ['en:beverages', 'en:plant-based-milk-alternatives'], 'product_type' => 'food']),
    // Nudeln: Marke steckt schon im Namen, das Bild liegt auf einem fremden Server
    '4000000000020' => $answer(['product_name' => 'Nonna Pia Spaghetti', 'brands' => 'Nonna Pia', 'quantity' => '500g', 'image_front_url' => 'https://boese.example/bild.jpg', 'categories_tags' => ['en:pastas'], 'product_type' => 'food']),
    // Ohne Namen ist es für uns unbekannt
    '4000000000037' => $answer(['product_name' => '', 'brands' => '']),
    '4000000000044' => [500, 'kaputt', ''],
];
