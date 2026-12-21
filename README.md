<p align="center">
  <img src="public/atelier/logo-mark.svg" width="96" height="96" alt="FamilyHub App-Icon">
</p>

<h1 align="center">FamilyHub</h1>

<p align="center">
  <strong>Der selbst gehostete Familienorganizer für Kalender, Aufgaben, Routinen und das gemeinsame Familienboard.</strong>
  <br>
  Ein ruhiger Ort für den Familienalltag – unter eurer eigenen Domain und mit euren Daten auf eurem Server.
</p>

<p align="center">
  <a href="https://github.com/QuickLinkNet/familyhub/actions/workflows/quality.yml"><img src="https://github.com/QuickLinkNet/familyhub/actions/workflows/quality.yml/badge.svg" alt="Quality"></a>
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/version-0.48.0-3F5E4C" alt="Version 0.48.0"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-AGPL--3.0--only-345B48" alt="Lizenz AGPL-3.0-only"></a>
  <img src="https://img.shields.io/badge/PHP-8.0%2B-777BB4" alt="PHP 8.0 oder neuer">
  <img src="https://img.shields.io/badge/SQLite-self--hosted-0F80CC" alt="SQLite und Self-Hosting">
  <img src="https://img.shields.io/badge/dependencies-no%20Composer-345B48" alt="Keine Composer-Laufzeitabhängigkeiten">
</p>

FamilyHub bündelt den Familienalltag in einer touch-optimierten React-PWA. Die native PHP-/SQLite-API läuft auf gewöhnlichem Webhosting, benötigt keine Framework-Laufzeit und hält Familien- und Zugangsdaten unter eigener Kontrolle.

> **Projektstatus:** FamilyHub ist als selbst installierbare freie Software nutzbar und wird aktiv weiterentwickelt. Aktueller Stand: **v0.48.0** mit dem neuen Atelier-Design als Standard.

## Einblick

<p align="center">
  <img src="docs/screenshots/dashboard.png" width="100%" alt="FamilyHub Dashboard mit Terminen, Aufgaben, Familie und Einkauf">
</p>

<table>
  <tr>
    <td width="68%" valign="top">
      <img src="docs/screenshots/calendar.png" width="100%" alt="Monatsansicht des FamilyHub Familienkalenders">
    </td>
    <td width="32%" valign="top" align="center">
      <img src="docs/screenshots/mobile-dashboard.png" width="280" alt="FamilyHub Dashboard auf einem Smartphone">
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Familienkalender</sub></td>
    <td align="center"><sub>Responsive Mobilansicht</sub></td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/wall-display.png" width="100%" alt="FamilyHub Wandmodus mit Uhrzeit, Wetter, Terminen und Aufgaben">
  <br>
  <sub>Touch-optimierter Wandmodus für Tablet, Display oder Familienboard</sub>
</p>

> Sämtliche Namen, Termine, Orte und Werte in den Screenshots sind fiktive Beispieldaten.

<table>
  <tr>
    <td width="72%" valign="top">
      <img src="docs/screenshots/help-center.png" width="100%" alt="Integrierte FamilyHub Hilfe mit Anleitungen für Kalender, Mobilgeräte und Administration">
    </td>
    <td width="28%" valign="top" align="center">
      <img src="docs/screenshots/mobile-help.png" width="280" alt="FamilyHub Hilfe auf einem Smartphone">
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Integrierte, rollenbewusste Hilfe</sub></td>
    <td align="center"><sub>Auch mobil vollständig nutzbar</sub></td>
  </tr>
</table>

## Neu unterwegs: Rücksitz-Quiz

Ein Handy, vier Mitspieler und Fragen für alle Altersstufen: Das Rücksitz-Quiz ist für kurze Fahrten und lange Strecken gebaut. Das Gerät wandert reihum; jede Person bekommt eine passende Frage, einen 50:50-Joker und im Finale doppelte Punkte.

<p align="center">
  <img src="design/atelier/reference/95-ruecksitz-quiz-setup-desktop.webp" width="100%" alt="Rücksitz-Quiz Setup mit fiktiven Familienprofilen">
  <br>
  <sub>Setup mit fiktiven Beispieldaten: Mila, Timo, Mama und Papa</sub>
</p>

Der vollständige öffentliche Design-Handoff steht unter [design/screens/ruecksitz-quiz](design/screens/ruecksitz-quiz/).

## Warum FamilyHub?

- **Datenhoheit:** eigene Installation, eigene SQLite-Datenbank, portables Archiv und Album-Sicherung in Teilen
- **Für den Familienalltag gebaut:** Wanddisplay, Tablet und Smartphone mit großen Touch-Zielen
- **Kalender ohne Zwang:** Google Kalender read-only per iCal oder optional mit OAuth-Schreibzugriff
- **Ein gemeinsamer Ort:** Termine, Aufgaben, Routinen, flexible Listen, Einkauf, Essen, Schule und Haushalt
- **Schlanker Betrieb:** React/TypeScript im Frontend, natives PHP 8.0+ und SQLite im Backend
- **Verständlich eingerichtet:** kontextbezogene Hilfe für Kalender, Mobilgeräte, Push, Ferien und Backups

## Was FamilyHub besonders macht

| Familienfreundlich | Technisch schlank | Selbstbestimmt |
| --- | --- | --- |
| Touch-Ziele, Wandmodus, Kinder-PIN und ruhige Nachtansicht | Vite, React, TypeScript, Material UI und native PHP-API | eigene Domain, SQLite, verschlüsselte Zugänge und portables Komplettarchiv |
| Kalender, Aufgaben, Routinen und Haushalt in einem konsistenten Produkt | keine PHP-Framework- oder Composer-Laufzeitabhängigkeit | Google ist optional; lokale Funktionen bleiben vollständig selbst gehostet |

## Funktionsumfang

| Bereich | Enthalten |
| --- | --- |
| Kalender | Tag, Timeline, 5 Tage, Woche und Monat, Mehrpersonen-Termine, schnelle Suche, Profil-/Kalenderfilter, flexible Wochentagsserien, Geburtstage, Ferien, Feiertage, private Termine und Google-Synchronisierung |
| Familienboard | konfigurierbarer Wandmodus mit Uhr, Wetter, Fotos, Terminen, Aufgaben, Schule und Nachtbetrieb |
| Aufgaben & Routinen | Zuständigkeiten, Serien, Morgen-/Abendroutinen, Fortschritt und Erinnerungen |
| Spiele | Rücksitz-Quiz mit 3/5/10 Runden, altersspezifischer Schwierigkeit, 60-Sekunden-Timer, 50:50-Joker, Finale und Ergebnisrangliste |
| Organisation | Familienalbum für Event-Fotos und Videos, flexible und private Checklisten, Einkauf, Essensplan mit vollständiger Rezeptpflege, Pinnwand, Schule und Haushaltsplan |
| Motivation | Schatzkiste, Sternenguthaben, Wünsche und gemeinsame Familienziele |
| Betrieb | Einrichtungsassistent, Rollenrechte, Backups, Health-Check, portables `.familyhub`-Archiv und Album-Sicherung in Teilen |
| Benachrichtigungen | Mehrere Termin-Vorlaufzeiten, ruhiger Board-Ton sowie verschlüsselte Web-Push-Erinnerungen pro Gerät und Profil |
| Mobile Companion | Einmalige QR-Freigabe, geführte PWA-/Push-Einrichtung und widerrufbare Gerätesitzungen |

Die vollständige Übersicht steht in [docs/FEATURES.md](docs/FEATURES.md). Das langfristige Referenzziel dokumentiert die [Dæly-Paritätsroadmap](docs/DAELY_PARITY.md).

## Voraussetzungen

### Server

- PHP **8.0 oder neuer** mit `pdo_sqlite`
- Apache mit `mod_rewrite` oder eine gleichwertige Webserver-Konfiguration
- HTTPS für Anmeldung, PWA, OAuth und Web Push; Aufrufe über HTTP leitet FamilyHub selbst auf HTTPS um (außer `localhost` und Heimnetz-Adressen)
- Schreibrechte für `storage/`

### Build und Entwicklung

- Node.js **20 oder neuer**
- npm mit `npm ci`

## Installation

Die [aktuelle GitHub-Release](https://github.com/QuickLinkNet/familyhub/releases/latest) enthält ein installationsfertiges ZIP samt SHA-256-Prüfsumme. Es kann ohne lokale Node.js-Umgebung direkt in ein leeres Webverzeichnis mit PHP 8.0+ entpackt werden.

Alternativ lässt sich das Paket aus dem Quellcode bauen:

```bash
git clone https://github.com/QuickLinkNet/familyhub.git
cd familyhub
npm ci
npm run build
```

Der Build erzeugt unter `deploy/` ein vollständiges Paket aus Frontend, API und geschützter Storage-Struktur. Lade dessen Inhalt in das Document Root der gewünschten Domain. Beim ersten Aufruf führt `/setup` durch Haushalt, Profile und Kalender.

Die vollständige Anleitung einschließlich Apache, Unterpfadbetrieb, Google OAuth, Backups und Web Push steht in [docs/INSTALLATION.md](docs/INSTALLATION.md).

### In fünf Minuten prüfen

1. Repository klonen und `npm ci` ausführen.
2. Mit `npm run build` das vollständige Paket unter `deploy/` erzeugen.
3. Den Inhalt von `deploy/` in ein leeres Webverzeichnis mit PHP 8.0+ hochladen.
4. Die Domain über HTTPS öffnen und dem geführten `/setup` folgen.

Bestehende Installationen werden über fortlaufende SQLite-Migrationen aktualisiert. Vor Migrationen legt FamilyHub automatisch eine technische Sicherung an.

## Entwicklung

Das Frontend arbeitet bewusst gegen eine explizit konfigurierte FamilyHub-API:

```bash
npm ci
cp .env.local.example .env.local
npm run dev
```

Unter Windows kann statt `cp` `Copy-Item` verwendet werden. Trage in `.env.local` die URL deiner Test- oder Entwicklungsinstallation ein. Vite startet anschließend unter `http://localhost:5173`.

### Relevante Befehle

```bash
npm run dev                 # Entwicklungsserver
npm run build               # Typecheck, Production-Build und deploy/-Paket
npm run test:deploy-config  # Validierung der Deployment-Konfiguration
npm run deploy              # Build und FTP/FTPS-Upload
```

## Architektur

```text
src/        React, TypeScript, Material UI und Feature-Module
api/        native PHP-API mit Controller-/Service-/Repository-Schichten
storage/    geschützte SQLite-Daten, Backups, Schlüssel und Laufzeitlogs
design/     öffentliche Design-Library und versionierte Screen-Spezifikationen
docs/       Installation, Architektur, API, Datenbank und Roadmap
scripts/    reproduzierbarer Build und providerneutrales Deployment
```

Frontend und Backend werden gemeinsam ausgeliefert, bleiben technisch aber klar getrennt. Details erläutert [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Sicherheit und Datenschutz

FamilyHub verwendet serverseitige Rollenrechte, HttpOnly-Sessions, CSRF-Schutz, Passwort-/PIN-Hashes und verschlüsselt sensible Kalender-, OAuth- und Push-Zugangsdaten. Das Repository enthält weder Betreiber-Secrets noch installationsspezifische Werte.

Sicherheitslücken bitte **nicht** in öffentlichen Issues melden. Der verantwortliche Meldeweg und das Sicherheitsmodell stehen in [SECURITY.md](SECURITY.md).

## Dokumentation

| Dokument | Inhalt |
| --- | --- |
| [Installation](docs/INSTALLATION.md) | Hosting, Ersteinrichtung, OAuth, PWA und Backups |
| [Architektur](docs/ARCHITECTURE.md) | Frontend-, Backend- und Deployment-Struktur |
| [API](docs/API.md) | Endpunkte, Rollen und Antwortformate |
| [Datenbank](docs/DATABASE.md) | SQLite, Migrationen, Sicherungen und Archive |
| [Features](docs/FEATURES.md) | aktueller Funktionsumfang und Produktlücken |
| [Präsentationsabnahme](docs/PRESENTATION_CHECKLIST.md) | öffentliche Darstellung, Datenschutz und Installationsweg prüfen |
| [Visuelle Abnahme](docs/QA_VISUAL.md) | Report → UI-Fix → Recheck für responsive Layouts |
| [Barrierefreiheit](docs/ACCESSIBILITY.md) | Tastatur, Fokus, Kontrast, Bewegung und Abnahmestand |
| [Changelog](CHANGELOG.md) | versionierte Änderungen |

## Mitwirken

Beiträge sind willkommen. Bitte vor dem ersten Pull Request [CONTRIBUTING.md](CONTRIBUTING.md) sowie die öffentlichen Design- und Datenschutzregeln lesen.

## Lizenz

FamilyHub ist freie Software unter der [GNU Affero General Public License v3.0 only](LICENSE) (`AGPL-3.0-only`). Ihr dürft FamilyHub verwenden, untersuchen, verändern und weitergeben. Wer eine veränderte Version über ein Netzwerk bereitstellt, muss deren Nutzern auch den zugehörigen Quellcode unter denselben Bedingungen zugänglich machen.

Copyright © 2026 QuickLinkNet. FamilyHub wird ohne Gewährleistung bereitgestellt; maßgeblich ist der vollständige Lizenztext.
