<p align="center">
  <img src="public/atelier/logo-mark.svg" width="80" height="80" alt="FamilyHub App-Icon">
</p>

<h1 align="center">FamilyHub</h1>

<p align="center">
  <strong>Kalender, Aufgaben und das Familienboard für euer Zuhause.</strong>
  <br>
  Eine selbst gehostete App für Smartphone, Tablet und Wanddisplay.
</p>

<p align="center">
  <a href="https://github.com/QuickLinkNet/familyhub/actions/workflows/quality.yml"><img src="https://github.com/QuickLinkNet/familyhub/actions/workflows/quality.yml/badge.svg" alt="Quality"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-AGPL--3.0--only-345B48" alt="Lizenz AGPL-3.0-only"></a>
  <img src="https://img.shields.io/badge/PHP-8.0%2B-777BB4" alt="PHP 8.0 oder neuer">
  <img src="https://img.shields.io/badge/SQLite-self--hosted-0F80CC" alt="SQLite und Self-Hosting">
</p>

<p align="center">
  <a href="#einblicke">Einblicke</a> · <a href="#installation">Installation</a> · <a href="#funktionsumfang">Funktionsumfang</a> · <a href="CHANGELOG.md">Changelog</a>
</p>

FamilyHub zeigt, wer heute was vorhat, was noch erledigt werden muss und was es zum Abendessen gibt. Erwachsene planen den Familienalltag, Kinder haken in „Mein Tag“ ihre eigenen Aufgaben ab. Die App lässt sich als PWA installieren, die Daten liegen auf eurem eigenen Server.

## Einblicke

<p align="center">
  <a href="docs/screenshots/atelier-overview.jpg"><img src="docs/screenshots/atelier-overview.jpg" width="100%" alt="Familienübersicht im Atelier-Design mit Tageszeitstrahl, nächstem Termin, Aufgaben, Essensplan und Einkauf"></a>
  <br>
  <sub>Die Familienübersicht verbindet Tagesplan, Aufgaben, Einkauf und Familienziele.</sub>
</p>

| Familienkalender | Wandmodus |
| :---: | :---: |
| [![Wochenkalender mit farbigen Terminen, Personenfiltern und Monatsübersicht](docs/screenshots/atelier-calendar.jpg)](docs/screenshots/atelier-calendar.jpg) | [![Familienboard mit großer Uhr, Aufgaben je Kind und Einkaufsliste](docs/screenshots/atelier-wall.jpg)](docs/screenshots/atelier-wall.jpg) |
| Gemeinsame Termine und persönliche Kalender | Was heute ansteht, auf einem Touchscreen |

| Die Tafel | Heimkino |
| :---: | :---: |
| [![Digitale Magnettafel mit Wochenraster, einem eigenen Magneten je Kind und Sternen bis zum nächsten Wunsch](docs/screenshots/atelier-board.jpg)](docs/screenshots/atelier-board.jpg) | [![Heimkino mit gemeinsamer Merkliste, großer Bühne für Platz 1 und Top 10](docs/screenshots/atelier-cinema.jpg)](docs/screenshots/atelier-cinema.jpg) |
| Die Magnettafel vom Kühlschrank, nur digital | Eure Merkliste für Filme und Serien, nur für zwei Erwachsene |

<p align="center">
  <a href="docs/screenshots/atelier-planner.jpg"><img src="docs/screenshots/atelier-planner.jpg" width="100%" alt="Wochenplaner mit Bildmagneten für sieben Tage, darüber Wetter, Urlaub und eine Zeile je Person, rechts der Magnetkasten"></a>
  <br>
  <sub>„Unsere Woche“: der magnetische Wochenplaner. Jeder Magnet steht sofort im Kalender.</sub>
</p>

| Einkauf mit Scanner | Geteilte Links |
| :---: | :---: |
| [![Einkaufsliste mit Produktbildern nach Ladenbereich und dem Knopf Handy als Scanner](docs/screenshots/atelier-shopping.jpg)](docs/screenshots/atelier-shopping.jpg) | [![Übersicht aller geteilten Album-Links mit Gültigkeit, PIN und letztem Öffnen](docs/screenshots/atelier-shared-links.jpg)](docs/screenshots/atelier-shared-links.jpg) |
| Packung leer? Strichcode scannen, steht drauf | Fotoalben für Oma und Opa, ganz ohne Anmeldung |

### Kinderalltag und Spiele

Im Kinderbereich „Mein Tag“ sehen Kinder ihre Aufgaben und Routinen und sammeln Sterne für Wünsche. Ein Tipp auf Mamas oder Papas Bild ruft an, mit Ton und Bild. Unter „Meine Musik“ spielen sie ihre eigenen Lieder ab, die die Eltern für sie hochgeladen haben. In der Spielebibliothek warten acht Spiele: Zahlen-Safari, Tier-Memory, Ballon-Spaß, Windinsel Golf, Zahlenfunken, Wolkenwerft, Sternhafen und das Rücksitz-Quiz. Windinsel Golf spielt die Familie in 3D auf drei Bahnen, mit Turbo und Spezialschlägen, allein oder in einer Online-Runde mit bis zu vier Geräten. Ein Caddie-Tierchen läuft mit, gibt Tipps und jubelt. Wer mag, spielt ohne Zielhilfe und schätzt Wind und Gefälle selbst, dafür zählen die Münzen doppelt. Die Familien-Bestenliste merkt sich die besten Runden. Münzen aus Runden, Kunststücken und Tagesaufgaben gehen für Hüte, Schwünge, Siegerposen, Tierchen und Helfer drauf. Kinder verdienen sich das Spiel, die Eltern schalten es frei. Beim Memory spielen bis zu vier Personen an einem Gerät, mit vier Kartensätzen, 12 bis 30 Karten und abschaltbaren Soundeffekten ohne Stimmen. Ein Spielstand lässt sich später fortsetzen. In Sternhafen, Wolkenwerft und Zahlenfunken gehört er zum Profil und geht auf jedem Gerät weiter.

<table align="center">
  <tr>
    <th scope="col">Mein Tag</th>
    <th scope="col">Mama anrufen</th>
    <th scope="col">Meine Musik</th>
    <th scope="col">Tier-Memory</th>
  </tr>
  <tr>
    <td align="center"><a href="docs/screenshots/atelier-my-day.jpg"><img src="docs/screenshots/atelier-my-day.jpg" width="190" alt="Kinderstartseite auf dem Handy mit Bildern von Mama und Papa zum Anrufen, eigener Musik und Aufgaben"></a></td>
    <td align="center"><a href="docs/screenshots/atelier-call.jpg"><img src="docs/screenshots/atelier-call.jpg" width="190" alt="Es klingelt bei Mama: ihr Bild groß mit Schallwellen, darunter Tasten für Ton, Kamera und Auflegen"></a></td>
    <td align="center"><a href="docs/screenshots/atelier-music.jpg"><img src="docs/screenshots/atelier-music.jpg" width="190" alt="Musikseite auf dem Handy: Schallplatte mit Raketenbild, Abspieltasten und die Liste der eigenen Lieder"></a></td>
    <td align="center"><a href="docs/screenshots/atelier-memory.jpg"><img src="docs/screenshots/atelier-memory.jpg" width="190" alt="Memory auf dem Handy mit Paul und Lina, zwölf Tierkarten und drei gefundenen Paaren"></a></td>
  </tr>
</table>

<a href="docs/screenshots/atelier-golf.jpg"><img src="docs/screenshots/atelier-golf.jpg" width="100%" alt="Windinsel Golf: vier Figuren am Abschlag der Riesenmühle, der Fuchs als Caddie gibt einen Tipp, der Flugbogen führt knapp an den drehenden Flügeln vorbei, unten Schwungbogen, Helfer und Turbo"></a>

[Spielebibliothek mit allen acht Spielen ansehen](docs/screenshots/atelier-games.jpg)

Alle Aufnahmen zeigen das aktuelle Atelier-Design mit fiktiven Profilen, Terminen und Aufgaben.

## Funktionsumfang

| Bereich | Enthalten |
| --- | --- |
| Kalender | Tag, Timeline, 5 Tage, Woche und Monat, Mehrpersonen-Termine, schnelle Suche, Profil-/Kalenderfilter, flexible Wochentagsserien, Geburtstage, Ferien, Feiertage, private Termine und Google-Synchronisierung |
| Familienboard | konfigurierbarer Wandmodus mit Uhr, Wetter, Fotos, Terminen, Aufgaben, Schule und Nachtbetrieb |
| Aufgaben & Routinen | Zuständigkeiten, Serien, Morgen-/Abendroutinen, Fortschritt und Erinnerungen |
| Kinderbereich | persönliche Startseite „Mein Tag“, Kinder-Menü, eigene Tagesplanung, Aufgaben, Routinen, Schule, Essen, Familienziel und maskierte private Termine |
| Anrufen | von App zu App mit Ton und Bild, für Kinder ein Tipp auf Mamas oder Papas Bild. Verschlüsselt, ohne Telefonnummer, zu Hause direkt zwischen den Geräten. Für unterwegs trägt man einmal einen eigenen Cloudflare-Schlüssel ein, eine Kostensperre stoppt vor dem Ende der Freimenge |
| Die Tafel | digitale Magnettafel mit Wochenraster, eigenem Magneten je Kind, Kartenkasten mit 127 Karten, eigenen Karten, Regeln und Belohnungsziel |
| Wochenplaner | „Unsere Woche“: Bildmagnete auf sieben Tage ziehen, jeder ist gleich ein Termin oder eine Aufgabe. Dazu „Wer ist wo?“, Wetter, Ferien, eigene Magnete und Überraschungen, die Kinder nur als Fragezeichen sehen |
| Spiele | Zahlen-Safari mit sechs vertonten Lernkapiteln und persönlichen Spielsternen, freischaltbares Tier-Memory für 1–4 Personen an einem Gerät und Ballon-Spaß mit Quatschtier-Werkstatt, Windinsel Golf mit drei 3D-Bahnen für 1–4 Personen an eigenen Geräten, zwei Spielarten, sieben Spezialschlägen, Perfekt-Serien, Kunststücken, abschaltbarer Zielhilfe, Familien-Bestenliste, Caddie-Tierchen, Grüßen in der Online-Runde, Laden, Tagesaufgaben und Freischaltung für Kinder, Zahlenfunken nach den Regeln des klassischen Zettelspiels (gleiche Zahlen oder zusammen 10) mit drei Feldgrößen, Punkten und Rekord, dazu für Erwachsene „Verliebte Zahlen“ mit Zielzahl von 5 bis 10 und rutschenden Kacheln, Wolkenwerft mit 18 Fallblock-Missionen, Sternhafen mit 60 Schieberätseln, Rücksitz-Quiz mit 200 Fragen in fünf Stufen von 5 Jahren bis Erwachsene, 3/5/10 Runden, Timer, Joker und Rangliste |
| Musik | eigene Lieder der Kinder (MP3, M4A, WAV, etwa aus Suno) auf einem Plattenspieler, je Kind oder für alle, spielt beim Blättern und bei gesperrtem Bildschirm weiter |
| Heimkino | nur für zwei Erwachsene: Merkliste für Filme und Serien mit Plakat, Trailer und Anbietern (TMDB, JustWatch), Top 10 je Person und gemeinsam, Kinoabend mit Treffer, verdeckte Noten und Rückblick |
| Einkauf mit Scanner | „Leer? Piep!“: Strichcode mit dem Handy scannen, das Produkt steht mit Bild auf der Liste. Kostenlos über Open Food Facts, ohne Konto und Schlüssel, Unbekanntes lernt FamilyHub mit einem Foto |
| Essen | Essensplan mit vollständiger Rezeptpflege, Rezept-Magnet (Link teilen oder einfügen, Foto und Zutaten kommen von allein) und Familien-Abstimmung „Was essen wir?“ |
| Fotoalben | Fotos und Videos nach Erlebnissen, Freigabelinks für alle, mehrere oder einzelne Alben mit Ablauf und PIN. „Geteilte Links“ zeigt alle an einem Ort: kopieren, ändern, verlängern, beenden und sehen, wann zuletzt jemand geschaut hat |
| Organisation | flexible und private Checklisten, Pinnwand, Schule und Haushaltsplan |
| Motivation | Schatzkiste, Sternenguthaben, Wunschregal, Wunschanfragen für Kinder und gemeinsame Familienziele |
| Betrieb | Einrichtungsassistent, Rollenrechte, Backups, Health-Check, portables `.familyhub`-Archiv und Album-Sicherung in Teilen |
| Benachrichtigungen | Mehrere Termin-Vorlaufzeiten, ruhiger Board-Ton sowie verschlüsselte Web-Push-Erinnerungen pro Gerät und Profil |
| Anmeldung | „Die Haustür“ am Handy: Finger auflegen, die Tür geht auf. „Angemeldet bleiben“ auf jedem Gerät, Passwort-Vorschläge vom Handy, PIN für Kinder. Mit dem eigenen Symbol auf dem Startbildschirm kommen Kinder ganz ohne PIN hinein. Fingerabdrücke verlassen nie das Gerät |
| PWA & Geräte | Einmalige QR-Freigabe, geführte PWA-/Push-Einrichtung, widerrufbare Gerätesitzungen, stille Updates im Hintergrund und responsive Nutzung auf Smartphone, Tablet und Display |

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
npm run check:php           # PHP-8.0-Kompatibilität und Syntax prüfen
npm run test:dates          # Fachlogik-Smoke-Tests
npm run test:memory         # Spiellogik für Tier-Memory
npm run test:golf           # Golfbahnen, Turbo, Karriere und Online-Runde
npm run test:music          # Musikspieler und Dateiprüfung
npm run test:calls          # Anrufe und Nachrichten aufs Handy
npm run test:cinema         # Rangliste und Noten im Heimkino
npm run test:scanner        # Strichcodes und Einkaufsliste
npm run test:links          # Geteilte Links und Update-Suche
npm run test:door           # Haustür: Rufnamen und Passkey-Daten
npm run test:android         # Gerätesuche für die Android-App
npm run test:deploy-config  # Validierung der Deployment-Konfiguration
npm run deploy              # Build und FTP/FTPS-Upload
```

`npm run deploy` benötigt eine lokale Deployment-Konfiguration und lädt ausschließlich in das darin festgelegte Ziel. Zugangsdaten und `.env.local` bleiben lokal und gehören nicht ins Repository.

## Architektur

```text
src/        React, TypeScript, Material UI und Feature-Module
api/        native PHP-API mit Controller-/Service-/Repository-Schichten
storage/    geschützte SQLite-Daten, Backups, Schlüssel und Laufzeitlogs
design/     öffentliche Design-Library und versionierte Screen-Spezifikationen
docs/       Installation, Architektur, API, Datenbank und Roadmap
android/    Android- und Fire-App: eigenes Fenster, Klingeln, Selbst-Aktualisierung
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
| [Android-App](android/README.md) | Bauen, über Kabel installieren und testen |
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
