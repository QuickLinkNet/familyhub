<?php
declare(strict_types=1);

/**
 * Findet PHP-Syntax und Funktionen, die erst nach der Mindestversion (PHP 8.0) verfügbar sind.
 * `php -l` mit einer neueren PHP-Version erkennt das nicht; der Server würde mit einem ParseError antworten.
 * Aufruf: php scripts/check-php-compat.php [Ordner ...]   (Standard: api)
 */

const MIN_VERSION = '8.0';

/** Funktionen ab PHP 8.1, 8.2 und 8.3 (nur Kern und übliche Erweiterungen). */
const NEWER_FUNCTIONS = [
    'array_is_list' => '8.1', 'enum_exists' => '8.1', 'fsync' => '8.1', 'fdatasync' => '8.1',
    'sodium_crypto_stream_xchacha20' => '8.1', 'sodium_crypto_stream_xchacha20_keygen' => '8.1',
    'sodium_crypto_stream_xchacha20_xor' => '8.1', 'curl_upkeep' => '8.2', 'ini_parse_quantity' => '8.2',
    'memory_reset_peak_usage' => '8.2', 'openssl_cipher_key_length' => '8.2', 'libxml_get_external_entity_loader' => '8.2',
    'json_validate' => '8.3', 'mb_str_pad' => '8.3', 'str_increment' => '8.3', 'str_decrement' => '8.3',
    'array_find' => '8.4', 'array_find_key' => '8.4', 'array_any' => '8.4', 'array_all' => '8.4',
    'mb_trim' => '8.4', 'mb_ltrim' => '8.4', 'mb_rtrim' => '8.4', 'mb_ucfirst' => '8.4', 'mb_lcfirst' => '8.4',
];

/** Klassen ab PHP 8.1, 8.2 und 8.3. */
const NEWER_CLASSES = [
    'fiber' => '8.1', 'returntypewillchange' => '8.1', 'intldatepatterngenerator' => '8.1',
    'randomizer' => '8.2', 'sensitiveparameter' => '8.2', 'allowdynamicproperties' => '8.2',
    'override' => '8.3', 'sqlite3exception' => '8.3',
];

// Token-Konstanten neuerer Versionen; unter PHP 8.0 gibt es sie nicht (dort scheitert die Syntax schon bei `php -l`).
define('TOKEN_ENUM', defined('T_ENUM') ? T_ENUM : -1);
define('TOKEN_READONLY', defined('T_READONLY') ? T_READONLY : -2);

$roots = array_slice($argv, 1) ?: ['api'];
$problems = [];
foreach ($roots as $root) {
    $iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root, FilesystemIterator::SKIP_DOTS));
    foreach ($iterator as $file) {
        if ($file->isFile() && $file->getExtension() === 'php') {
            foreach (checkFile((string) file_get_contents($file->getPathname())) as [$line, $message]) {
                $problems[] = str_replace('\\', '/', $file->getPathname()) . ":$line  $message";
            }
        }
    }
}

if ($problems !== []) {
    fwrite(STDERR, 'PHP-Kompatibilität: ' . count($problems) . ' Stelle(n) brauchen mehr als PHP ' . MIN_VERSION . PHP_EOL);
    fwrite(STDERR, implode(PHP_EOL, $problems) . PHP_EOL);
    exit(1);
}
echo 'PHP-Kompatibilität ok: kein Code über PHP ' . MIN_VERSION . PHP_EOL;

/** @return list<array{int, string}> */
function checkFile(string $source): array
{
    $tokens = array_values(array_filter(token_get_all($source), static fn ($token): bool =>
        !is_array($token) || !in_array($token[0], [T_WHITESPACE, T_COMMENT, T_DOC_COMMENT], true)));
    $found = [];
    $line = 1;
    $paramDepth = 0;
    $awaitParams = false;
    $closedAt = -1; // Index der `)`, die eine Parameter- oder use-Liste schließt
    foreach ($tokens as $i => $token) {
        $line = is_array($token) ? $token[2] : $line;
        $id = is_array($token) ? $token[0] : $token;
        $text = is_array($token) ? $token[1] : $token;
        $prev = $tokens[$i - 1] ?? null;
        $next = $tokens[$i + 1] ?? null;
        $after = $tokens[$i + 2] ?? null;

        if ($id === T_FUNCTION || $id === T_FN) { $awaitParams = true; }
        if ($id === T_USE && $closedAt === $i - 1) { $awaitParams = true; }
        if ($text === '(' && $awaitParams) { $awaitParams = false; $paramDepth = 1; continue; }
        if ($paramDepth > 0) {
            if ($text === '(') { $paramDepth++; }
            if ($text === ')' && --$paramDepth === 0) { $closedAt = $i; }
            if ($id === T_NEW) { $found[] = [$line, '`new` als Standardwert eines Parameters (ab PHP 8.1)']; }
            if ($text === '&' && isName($next)) { $found[] = [$line, 'Intersection-Typ `A&B` (ab PHP 8.1)']; }
        }

        if ($text === '(' && tokenText($next) === '...' && tokenText($after) === ')') {
            $found[] = [$line, 'First-class callable `f(...)` (ab PHP 8.1), stattdessen `fn (...) => f(...)`'];
        }
        if ($id === TOKEN_ENUM) { $found[] = [$line, '`enum` (ab PHP 8.1)']; }
        if ($id === TOKEN_READONLY) { $found[] = [$line, '`readonly` (ab PHP 8.1)']; }
        if ($id === T_LNUMBER && preg_match('/^0[oO]/', $text) === 1) { $found[] = [$line, 'Oktalzahl mit `0o` (ab PHP 8.1)']; }
        if ($id === T_DOUBLE_COLON && tokenText($next) === '{') { $found[] = [$line, 'Dynamischer Konstantenzugriff `X::{…}` (ab PHP 8.3)']; }
        if ($id === T_CONST && isName($next) && isName($after) && tokenText($tokens[$i + 3] ?? null) === '=') {
            $found[] = [$line, 'Typisierte Klassenkonstante (ab PHP 8.3)'];
        }
        if ($text === ':' && $closedAt === $i - 1 && in_array(strtolower(tokenText($next)), ['never', 'true', 'false', 'null'], true)
            && in_array(tokenText($after), ['{', ';'], true)) {
            $found[] = [$line, 'Rückgabetyp `' . tokenText($next) . '` allein (ab PHP 8.1/8.2)'];
        }
        if ($id === T_STRING && tokenText($next) === '(' && !isMemberAccess($prev)) {
            $version = NEWER_FUNCTIONS[strtolower($text)] ?? null;
            if ($version !== null) { $found[] = [$line, "Funktion `$text()` (ab PHP $version)"]; }
        }
        if (in_array($id, [T_STRING, T_NAME_QUALIFIED, T_NAME_FULLY_QUALIFIED], true)
            && in_array(tokenId($prev), [T_NEW, T_ATTRIBUTE], true)) {
            $short = strtolower(substr((string) strrchr('\\' . $text, '\\'), 1));
            $version = NEWER_CLASSES[$short] ?? null;
            if ($version !== null) { $found[] = [$line, "Klasse `$text` (ab PHP $version)"]; }
        }
    }
    return $found;
}

function tokenText(mixed $token): string { return is_array($token) ? $token[1] : (string) $token; }
function tokenId(mixed $token): int|string|null { return is_array($token) ? $token[0] : $token; }
function isName(mixed $token): bool
{
    return is_array($token) && in_array($token[0], [T_STRING, T_NAME_QUALIFIED, T_NAME_FULLY_QUALIFIED], true);
}
function isMemberAccess(mixed $token): bool
{
    return in_array(tokenId($token), [T_OBJECT_OPERATOR, T_NULLSAFE_OBJECT_OPERATOR, T_DOUBLE_COLON, T_FUNCTION], true);
}
