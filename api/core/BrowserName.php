<?php
declare(strict_types=1);

namespace FamilyHub\Core;

/** Lesbarer Name des Browsers für die Geräteliste. Die Kennung selbst verlässt den Server nicht. */
final class BrowserName
{
    /** Reihenfolge zählt: Fast jeder Browser nennt sich nebenbei auch „Chrome“ oder „Safari“. */
    private const NAMES = [
        '/\bFamilyHubApp\//' => 'FamilyHub-App',
        '/\bSilk\//' => 'Amazon Silk',
        '/SamsungBrowser\//' => 'Samsung Internet',
        '/\b(?:Focus|Klar)\//' => 'Firefox Klar',
        '/DuckDuckGo\//' => 'DuckDuckGo',
        '/\b(?:EdgA|EdgiOS|Edg)\//' => 'Edge',
        '/\b(?:OPR|OPT)\//' => 'Opera',
        '/\b(?:Firefox|FxiOS)\//' => 'Firefox',
        '/\bGSA\//' => 'Google-App',
        '/; wv\)/' => 'In einer anderen App',
        '/\b(?:Chrome|CriOS)\//' => 'Chrome',
        '/\bSafari\//' => 'Safari',
    ];

    public static function from(string $userAgent): ?string
    {
        foreach (self::NAMES as $pattern => $name) {
            if (preg_match($pattern, $userAgent) === 1) { return $name; }
        }
        return null;
    }
}
