<?php
declare(strict_types=1);

/** Windinsel Golf: Regeln einer Runde. */

use FamilyHub\Core\AppException;
use FamilyHub\Services\GolfRules;

$apiPath = dirname(__DIR__);
spl_autoload_register(static function (string $class) use ($apiPath): void {
    $prefix = 'FamilyHub\\'; if (!str_starts_with($class, $prefix)) { return; }
    $segments = explode('\\', substr($class, strlen($prefix))); $segments[0] = strtolower($segments[0]);
    $path = $apiPath . DIRECTORY_SEPARATOR . implode(DIRECTORY_SEPARATOR, $segments) . '.php'; if (is_file($path)) { require $path; }
});
$check = static function (bool $condition, string $message): void { if (!$condition) { fwrite(STDERR, $message . "\n"); exit(1); } };
$fails = static function (callable $action, string $code) use ($check): void {
    try { $action(); } catch (AppException $error) { $check($error->errorCode() === $code, "Erwartet {$code}, bekommen {$error->errorCode()}: {$error->getMessage()}"); return; }
    $check(false, "Erwartet {$code}, aber es ging durch.");
};

$golf = new GolfRules();
$bay = $golf->options([]);
$check($bay === ['mode' => 'stroke', 'holes' => ['muehlenbucht']] && $golf->label($bay) === 'Bahn 3, Mühlenbucht', 'Ohne Wahl wird nicht die Mühlenbucht gespielt.');
$stroke = ['aim' => 0.13, 'power' => 0.81, 'club' => 0, 'top' => 0, 'side' => 0, 'miss' => 0, 'boost' => 'turbo', 'item' => 'klee', 'at' => 12.5];
$lie = static fn (int $strokes, array $more = []): array => array_merge(['x' => 10.5, 'z' => -100.25, 'strokes' => $strokes, 'over' => false, 'holed' => false, 'careful' => false, 'charge' => 5, 'far' => 40], $more);
$cup = static fn (int $strokes): array => $lie($strokes, ['x' => 25, 'z' => -190, 'over' => true, 'holed' => true, 'far' => 0]);
$state = [];
$hit = static function (string $id, array $lie, array $more = []) use ($golf, $stroke, &$state): void {
    $golf->act($state, $id, array_merge(['type' => 'stroke', 'n' => $state['moves'] + 1, 'stroke' => $stroke, 'lie' => $lie], $more));
};

// Figuren: jede nur einmal, wer zuerst wählt, behält sie.
$state = $golf->start($bay, ['a', 'b', 'c']);
$check(count(array_unique($state['looks'])) === 3 && $state['chosen'] === [false, false, false], 'Am Anfang hat nicht jede Person eine eigene Figur.');
$golf->act($state, 'c', ['type' => 'look', 'who' => 'miriam']);
$check($state['looks'][2] === 'miriam' && count(array_unique($state['looks'])) === 3, 'Der Figurentausch lässt jemanden leer ausgehen.');
$golf->act($state, 'a', ['type' => 'look', 'who' => 'miriam']);
$check($state['looks'][2] === 'miriam' && $state['looks'][0] !== 'miriam' && $state['chosen'][0], 'Eine gewählte Figur wurde weggenommen.');
$fails(static fn () => $golf->act($state, 'a', ['type' => 'look', 'who' => 'drache']), 'INVALID_MOVE');
$fails(static fn () => $golf->act($state, 'a', ['type' => 'zaubern']), 'INVALID_MOVE');

// Reihum, jeder Schlag zählt genau einmal.
$state['turn'] = 0;
$fails(static fn () => $hit('b', $lie(1)), 'NOT_YOUR_TURN');
$hit('a', $lie(1));
$check($golf->view($state)['turnId'] === 'b' && $state['moves'] === 1 && $state['lies'][0]['z'] === -100.25, 'Nach dem ersten Schlag ist die falsche Person dran.');
$check($state['recent'][0] === ['n' => 1, 'leg' => 0, 'seat' => 0, 'stroke' => $stroke, 'lie' => $lie(1)], 'Der Schlag zum Nachspielen fehlt.');
$fails(static fn () => $hit('b', $lie(1), ['n' => 1]), 'OUTDATED');

// Unmögliches wird abgelehnt.
$fails(static fn () => $hit('b', $lie(3)), 'INVALID_MOVE');
$fails(static fn () => $hit('b', $lie(1, ['x' => 500])), 'INVALID_MOVE');
$fails(static fn () => $hit('b', $lie(1, ['over' => true, 'holed' => true])), 'INVALID_MOVE');
$fails(static fn () => $hit('b', $lie(1, ['over' => true])), 'INVALID_MOVE');
$fails(static fn () => $hit('b', $lie(1), ['stroke' => array_merge($stroke, ['power' => 1.4])]), 'INVALID_MOVE');
$fails(static fn () => $hit('b', $lie(1), ['stroke' => array_merge($stroke, ['aim' => 'links'])]), 'INVALID_MOVE');
$fails(static fn () => $hit('b', $lie(1), ['stroke' => array_merge($stroke, ['club' => 4])]), 'INVALID_MOVE');
$fails(static fn () => $hit('b', $lie(1), ['stroke' => array_merge($stroke, ['boost' => 'rakete'])]), 'INVALID_MOVE');
$fails(static fn () => $hit('b', $lie(1), ['stroke' => array_merge($stroke, ['item' => 'zauberstab'])]), 'INVALID_MOVE');
$fails(static fn () => $hit('b', $lie(1, ['charge' => 13])), 'INVALID_MOVE');
$fails(static fn () => $hit('b', $lie(1, ['far' => 3])), 'INVALID_MOVE');
$check($state['moves'] === 1, 'Ein abgelehnter Schlag wurde gezählt.');

// Strafschlag, fertige Bälle werden übersprungen, die wenigsten Schläge gewinnen.
$hit('b', $lie(2, ['careful' => true]));
$check($state['lies'][1]['strokes'] === 2 && $state['lies'][1]['careful'], 'Der Strafschlag fehlt.');
$hit('c', $cup(1)); $hit('a', $cup(2));
$check($golf->view($state)['turnId'] === 'b', 'Wer fertig ist, wird nicht übersprungen.');
$hit('b', $lie(3));
$check($golf->view($state)['turnId'] === 'b' && array_column($state['recent'], 'n') === [1, 2, 3, 4, 5], 'Die letzten Schläge stimmen nicht.');
$hit('b', $cup(4));
$view = $golf->view($state);
$check($state['finished'] && $view['winnerId'] === 'c' && $view['turnId'] === null && !array_key_exists('turn', $view), 'Das Hole-in-one hat nicht gewonnen.');
$fails(static fn () => $hit('b', $lie(5)), 'GAME_FINISHED');

// Nochmal: Figuren bleiben, wer gewonnen hat, beginnt.
$again = $golf->start($golf->rematch($state), ['a', 'b', 'c']);
$check($again['looks'][2] === 'miriam' && $again['looks'][0] === $state['looks'][0] && count(array_unique($again['looks'])) === 3, 'Nach „Nochmal“ stimmen die Figuren nicht.');
$check($again['turn'] === 2 && $again['moves'] === 0 && $again['game'] !== $state['game'], '„Nochmal“ beginnt nicht von vorn.');

// Nach zehn Schlägen wird aufgehoben, das ist kein Sieg. Gleichstand hat keine einzelne Siegerin.
$state = $golf->start($bay, ['a', 'b']);
$state['turn'] = 0; $state['lies'] = [$lie(9), $lie(3)];
$hit('a', $lie(10, ['over' => true])); $hit('b', $cup(4));
$check($golf->view($state)['winnerId'] === 'b', 'Ein aufgehobener Ball hat gewonnen.');
$state['card'] = [[$cup(3), $cup(3)]];
$check($golf->view($state)['winnerId'] === null, 'Bei Gleichstand gewinnt nur eine Person.');

// Wahl beim Eröffnen: eine Bahn oder alle, alles andere gibt es nicht.
foreach ([['mode' => 'duell'], ['holes' => []], ['holes' => ['drachenbucht']], ['holes' => ['muehlenbucht', 'riesenmuehle']], ['holes' => 'muehlenbucht']] as $wrong) { $fails(static fn () => $golf->options($wrong), 'INVALID_MOVE'); }
$all = ['riesenmuehle', 'ballonkueste', 'muehlenbucht'];
$check($golf->label($golf->options(['mode' => 'near', 'holes' => $all])) === 'Nah ran: Alle drei Bahnen', 'Die Lobby nennt die falsche Bahn.');

// Kleidung: nur, was es gibt, und nur am richtigen Platz.
$state = $golf->start($bay, ['a', 'b']);
$golf->act($state, 'a', ['type' => 'look', 'who' => 'paul', 'wear' => ['hat' => 'krone', 'outfit' => 'krone', 'trail' => 'rauch']]);
$check($golf->view($state)['wears'] === [['hat' => 'krone'], []] && $golf->rematch($state)['wears']['a'] === ['hat' => 'krone'], 'Die Kleidung stimmt nicht.');

$golf->act($state, 'b', ['type' => 'look', 'who' => 'lina', 'wear' => ['swing' => 'wirbel', 'joy' => 'wirbel', 'pet' => 'drache']]);
$check($golf->view($state)['wears'][1] === ['swing' => 'wirbel', 'pet' => 'drache'], 'Schwung und Tierchen stimmen nicht.');

// Grüße: jederzeit, auch wenn andere dran sind. Am Spiel ändert sich nichts, und es bleiben nur die letzten.
$state = $golf->start($bay, ['a', 'b']);
$before = $state;
$waits = $state['order'][1 - $state['turn']];
$golf->act($state, $waits, ['type' => 'emote', 'emote' => 'lachen']);
$check($golf->view($state)['emotes'] === [['n' => 1, 'seat' => 1 - $state['turn'], 'emote' => 'lachen']] && array_diff_key($state, ['emotes' => 1]) === array_diff_key($before, ['emotes' => 1]), 'Der Gruß stimmt nicht.');
for ($i = 0; $i < 12; $i++) { $golf->act($state, 'a', ['type' => 'emote', 'emote' => 'winken']); }
$check(array_column($golf->view($state)['emotes'], 'n') === range(6, 13), 'Es bleiben zu viele oder die falschen Grüße liegen.');
foreach (['<b>', '', null, ['winken'], 'fluchen'] as $wrong) { $fails(static fn () => $golf->act($state, 'a', ['type' => 'emote', 'emote' => $wrong]), 'INVALID_MOVE'); }
$fails(static fn () => $golf->act($state, 'fremd', ['type' => 'emote', 'emote' => 'winken']), 'GAME_FINISHED');
unset($state['emotes']);
$check($golf->view($state)['emotes'] === [], 'Eine Runde von vor dem Update lässt sich nicht öffnen.');
$golf->act($state, 'a', ['type' => 'emote', 'emote' => 'winken']);
$check(count($golf->view($state)['emotes']) === 1, 'In einer alten Runde lässt sich nicht grüßen.');

// Alle drei Bahnen: Ladung kommt mit, der Beste beginnt, am Ende zählt die Summe.
$state = $golf->start($golf->options(['holes' => $all]), ['a', 'b']);
$state['turn'] = 0;
$pin = static fn (int $strokes, float $x, float $z, int $charge = 5): array => ['x' => $x, 'z' => $z, 'strokes' => $strokes, 'over' => true, 'holed' => true, 'careful' => false, 'charge' => $charge, 'far' => 0];
$fails(static fn () => $hit('a', $pin(1, 25, -190)), 'INVALID_MOVE');
$hit('a', $lie(1, ['z' => -60])); $hit('b', $pin(1, 11, -134, 7)); $hit('a', $pin(2, 11, -134));
$check($state['leg'] === 1 && $state['from'] === 3 && $state['turn'] === 1 && array_column($state['lies'], 'charge') === [5, 7] && $state['last'][0]['holed'], 'Der Wechsel zur zweiten Bahn stimmt nicht.');
$check($state['card'] === [[['strokes' => 2, 'holed' => true, 'far' => 0], ['strokes' => 1, 'holed' => true, 'far' => 0]]] && !$state['finished'], 'Der Zwischenstand stimmt nicht.');
$golf->act($state, 'a', ['type' => 'look', 'who' => 'lina']);
$check($state['looks'][0] !== 'lina' || !$state['chosen'][0], 'Mitten in der Runde wurde die Figur gewechselt.');
$hit('b', $pin(1, 66, -354)); $hit('a', $pin(1, 66, -354));
$hit('a', $pin(1, 25, -190)); $hit('b', $lie(1)); $hit('b', $pin(2, 25, -190));
$check($state['finished'] && $state['leg'] === 2 && count($state['card']) === 3 && $golf->view($state)['winnerId'] === null, 'Die Summe über drei Bahnen stimmt nicht.');

// Nah ran: ein Schlag je Ball von festen Plätzen, der kleinste Abstand gewinnt. Wasser zählt voll.
$state = $golf->start($golf->options(['mode' => 'near', 'holes' => ['muehlenbucht']]), ['a', 'b']);
$state['turn'] = 0;
$check([$state['lies'][0]['x'], $state['lies'][0]['z']] === [-18, -160], 'Der Ball liegt nicht auf seinem Platz.');
$ball = static fn (float $far): array => ['x' => 25, 'z' => -190 + $far, 'strokes' => 1, 'over' => true, 'holed' => false, 'careful' => false, 'charge' => 5, 'far' => $far];
$fails(static fn () => $hit('a', $lie(1, ['x' => 25, 'z' => -185, 'far' => 5])), 'INVALID_MOVE');
for ($leg = 0; $leg < 3; $leg++) { foreach ([0, 1] as $_) { $id = $state['order'][$state['turn']]; $hit($id, $ball($id === 'a' ? 8.25 : 6.5)); } }
$check($state['finished'] && $golf->view($state)['winnerId'] === 'b', 'Nah ran hat falsch gezählt.');

echo "Golf rules smoke test passed.\n";
