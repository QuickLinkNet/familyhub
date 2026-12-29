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
$stroke = ['aim' => 0.13, 'power' => 0.81, 'club' => 0, 'top' => 0, 'side' => 0, 'miss' => 0];
$lie = static fn (int $strokes, array $more = []): array => array_merge(['x' => 10.5, 'z' => -100.25, 'strokes' => $strokes, 'over' => false, 'holed' => false, 'careful' => false], $more);
$cup = static fn (int $strokes): array => $lie($strokes, ['x' => 25, 'z' => -190, 'over' => true, 'holed' => true]);
$state = [];
$hit = static function (string $id, array $lie, array $more = []) use ($golf, $stroke, &$state): void {
    $golf->act($state, $id, array_merge(['type' => 'stroke', 'n' => $state['moves'] + 1, 'stroke' => $stroke, 'lie' => $lie], $more));
};

// Figuren: jede nur einmal, wer zuerst wählt, behält sie.
$state = $golf->start([], ['a', 'b', 'c']);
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
$check($state['recent'][0] === ['n' => 1, 'seat' => 0, 'stroke' => $stroke, 'lie' => $lie(1)], 'Der Schlag zum Nachspielen fehlt.');
$fails(static fn () => $hit('b', $lie(1), ['n' => 1]), 'OUTDATED');

// Unmögliches wird abgelehnt.
$fails(static fn () => $hit('b', $lie(3)), 'INVALID_MOVE');
$fails(static fn () => $hit('b', $lie(1, ['x' => 500])), 'INVALID_MOVE');
$fails(static fn () => $hit('b', $lie(1, ['over' => true, 'holed' => true])), 'INVALID_MOVE');
$fails(static fn () => $hit('b', $lie(1, ['over' => true])), 'INVALID_MOVE');
$fails(static fn () => $hit('b', $lie(1), ['stroke' => array_merge($stroke, ['power' => 1.4])]), 'INVALID_MOVE');
$fails(static fn () => $hit('b', $lie(1), ['stroke' => array_merge($stroke, ['aim' => 'links'])]), 'INVALID_MOVE');
$fails(static fn () => $hit('b', $lie(1), ['stroke' => array_merge($stroke, ['club' => 4])]), 'INVALID_MOVE');
$check($state['moves'] === 1, 'Ein abgelehnter Schlag wurde gezählt.');

// Strafschlag, fertige Bälle werden übersprungen, die wenigsten Schläge gewinnen.
$hit('b', $lie(2, ['careful' => true]));
$check($state['lies'][1]['strokes'] === 2 && $state['lies'][1]['careful'], 'Der Strafschlag fehlt.');
$hit('c', $cup(1)); $hit('a', $cup(2));
$check($golf->view($state)['turnId'] === 'b', 'Wer fertig ist, wird nicht übersprungen.');
$hit('b', $lie(3));
$check($golf->view($state)['turnId'] === 'b' && array_column($state['recent'], 'n') === [2, 3, 4, 5], 'Die letzten vier Schläge stimmen nicht.');
$hit('b', $cup(4));
$view = $golf->view($state);
$check($state['finished'] && $view['winnerId'] === 'c' && $view['turnId'] === null && !array_key_exists('turn', $view), 'Das Hole-in-one hat nicht gewonnen.');
$fails(static fn () => $hit('b', $lie(5)), 'GAME_FINISHED');

// Nochmal: Figuren bleiben, wer gewonnen hat, beginnt.
$again = $golf->start($golf->rematch($state), ['a', 'b', 'c']);
$check($again['looks'][2] === 'miriam' && $again['looks'][0] === $state['looks'][0] && count(array_unique($again['looks'])) === 3, 'Nach „Nochmal“ stimmen die Figuren nicht.');
$check($again['turn'] === 2 && $again['moves'] === 0 && $again['game'] !== $state['game'], '„Nochmal“ beginnt nicht von vorn.');

// Nach zehn Schlägen wird aufgehoben, das ist kein Sieg. Gleichstand hat keine einzelne Siegerin.
$state = $golf->start([], ['a', 'b']);
$state['turn'] = 0; $state['lies'] = [$lie(9), $lie(3)];
$hit('a', $lie(10, ['over' => true])); $hit('b', $cup(4));
$check($golf->view($state)['winnerId'] === 'b', 'Ein aufgehobener Ball hat gewonnen.');
$state['lies'] = [$cup(3), $cup(3)];
$check($golf->view($state)['winnerId'] === null, 'Bei Gleichstand gewinnt nur eine Person.');

echo "Golf rules smoke test passed.\n";
