# Langfristiges Produktziel: vollständige Dæly-Parität

Stand: 12. November 2026

FamilyHub soll die öffentlich dokumentierten Funktionen des Dæly Calendar vollständig abdecken und sie um Selbsthosting, Datenhoheit und frei kombinierbare Familienmodule erweitern. Das Ziel ist funktionale Parität; Hardware, Markenauftritt, Logo und visuelles Redesign sind eigenständige Tracks.

Referenzquellen:

- [Dæly Produktübersicht](https://daely-shop.com/)
- [Dæly Academy: Funktionen](https://claritycomputers.freshdesk.com/support/solutions/10000020368)
- [Dæly Academy: Kalenderansicht](https://claritycomputers.freshdesk.com/support/solutions/articles/10000018621-kalenderansicht)
- [Dæly Academy: externe Kalender](https://claritycomputers.freshdesk.com/support/solutions/articles/10000018630-externe-kalender-verbinden-anleitung)

## Definition von „vollständig erfüllt“

Ein Punkt zählt erst als erfüllt, wenn Frontend, API, Rechte, responsive Touch-Bedienung, Migration, Tests, Dokumentation und Live-Abnahme gemeinsam abgeschlossen sind. Eine vorhandene Navigation oder ein Platzhalter zählt nicht.

Prioritäten: **P0** Präsentations- und Alltagsreife, **P1** direkte Funktionsparität, **P2** Ausbau und Plattformkomfort.

## Kalender und Integrationen

| Ziel | Status | Priorität | Abnahmekriterium |
| --- | --- | --- | --- |
| Tag-, Wochen- und Monatsansicht | erfüllt | – | touch- und mobil nutzbar |
| 5-Tages- und Timeline-Ansicht | erfüllt | – | rollierende fünf Tage und visuelle Tageszeitleiste responsiv nutzbar |
| frei wählbare Standardansicht | erfüllt | – | pro Profil gespeichert, geräteübergreifend |
| schneller Profil- und Kalenderfilter | erfüllt | – | einzelne Personen und Quellen kombinierbar |
| lokale und Google-Termine erstellen, bearbeiten und löschen | erfüllt | – | CRUD live geprüft |
| Google-Zwei-Wege-Synchronisation | erfüllt | – | OAuth, Schreibrechte und Livecheck vorhanden |
| Apple/iCloud-, Outlook- und CalDAV-Anbindung | offen | P1 | mindestens ein sicherer Zwei-Wege-Adapter je Plattform |
| iCal-/URL-Kalender | erfüllt | – | verschlüsselte read-only Quellen |
| private Termine und reine Verfügbarkeitsanzeige | erfüllt | – | Kinder sehen keine vertraulichen Inhalte |
| benutzerdefinierte Wiederholung nach Wochentagen | erfüllt | – | Werktage, Wochenende und frei kombinierbare Wochentage samt Intervall |
| Mehrpersonen-Termine mit mehreren Profilfarben | erfüllt | – | beliebige Familienprofile zuweisbar |
| Erinnerungszeit je Termin und optionaler Ton am Board | erfüllt | – | mehrere Vorlaufzeiten, Ruhezeiten und einmaliger ruhiger Board-Ton |
| Termin- und Kalendersuche | erfüllt | – | Titel, Ort, Beschreibung, Kalender und Person im sichtbaren Zeitraum filterbar |
| Ferien- und Feiertagsassistent | erfüllt | – | Bundesland wählen, Ferien und Feiertage getrennt vorab prüfen und aktivieren |

## Aufgaben, Motivation und Listen

| Ziel | Status | Priorität | Abnahmekriterium |
| --- | --- | --- | --- |
| einmalige und wiederkehrende Aufgaben | erfüllt | – | Zuweisung, Fälligkeit und Abschluss vorhanden |
| mehrstufige Morgen- und Abendroutinen | erfüllt | – | Wochentage und Tagesfortschritt vorhanden |
| optionaler Eltern-Check | erfüllt | – | serverseitig erzwungen |
| Push für fällige Aufgaben und Routinen | erfüllt | – | verschlüsselt bei geschlossener App |
| Punkte, Guthaben und frei definierbare Belohnungen | erfüllt | – | nachvollziehbares Ledger vorhanden |
| beliebige Checklisten | erfüllt | – | Reise, Projekt, Haushalt und eigene Listentypen mit Zuständigkeit |
| versteckte Geschenk- und Überraschungslisten | erfüllt | – | private sowie nur für Erwachsene sichtbare Listen werden serverseitig geschützt |
| gemeinsame Einkaufslisten | erfüllt | – | Mengen, Kategorien und Dringlichkeit vorhanden |
| Listen- und Aufgabenvorlagen | offen | P2 | wiederverwendbar und ohne Doppelanlage |

## Essen, Schule und Haushalt

| Ziel | Status | Priorität | Abnahmekriterium |
| --- | --- | --- | --- |
| Essenswochenplan für drei Mahlzeiten | erfüllt | – | responsive Wochenplanung |
| Rezepte und Zutatenübernahme zum Einkauf | erfüllt | – | transaktionale Einkaufsübernahme |
| vollständige Rezeptbearbeitung | erfüllt | – | Zubereitung, Portionen, Kategorien, Emojis und skalierter Einkauf vorhanden |
| wiederkehrende Gerichte und Planvorlagen | offen | P2 | Zeitraum und Wochentage wählbar |
| persönlicher Stundenplan | erfüllt | – | wöchentliche Schulstunden je Kind |
| Hausaufgaben und Tests | erfüllt | – | kindgerechter Abschluss und Elternsicht |
| WebUntis-/Schulkalender-Import | offen | P2 | dokumentierter iCal- oder Adapterweg |
| eigener Haushaltsplan | erfüllt | – | Zuständigkeit, Wiederholung und Historie |
| fairer automatischer Zuständigkeitswechsel | offen | P2 | transparent und manuell korrigierbar |

## Familienerlebnis

| Familienalbum für Event-Fotos und Videos | in Arbeit | P1 | Event-CRUD, geschützte Originale, mobile Kamera-/Galerieauswahl, Vorschaubilder und Export |

| Ziel | Status | Priorität | Abnahmekriterium |
| --- | --- | --- | --- |
| Familienpinnwand | erfüllt | – | Priorität, Urheber und Ablaufdatum |
| gemeinsame Familienziele | erfüllt | – | Beiträge, Fortschritt und Wochenhighlights |
| persönliches Dashboard und Familienradar | erfüllt | – | rollenabhängige Inhalte |
| konfigurierbare Dashboard-Karten und Widgets | erfüllt | – | Reihenfolge, Sichtbarkeit und Standardwerte je Profil |
| Foto-, Wetter- und Ruhemodus | erfüllt | – | Inaktivität, Rotation und Nachtansicht |
| installierbare mobile PWA | erfüllt | – | Desktop, Android und iOS-Homescreen dokumentiert |
| optionales App-Store-Paket | offen | P2 | erst nach stabiler PWA und Markenentscheidung |
| echte Web-Push-Erinnerungen | erfüllt | – | VAPID, Profilgeräte und Scheduler |
| individuelle Ruhezeiten je Profil | erfüllt | – | Push und Board respektieren Ruhefenster |
| Rollen, Elternpasswort und Kinder-PIN | erfüllt | – | Rechte serverseitig erzwungen |
| granulare Modul- und Bearbeitungsrechte | offen | P2 | pro Rolle und Modul administrierbar |
| geführte Geräte- und PWA-Einrichtung | erfüllt | – | QR-Freigabe, Gerätename, App-Installation und Push-Test sind geführt |
| integrierte kontextbezogene Hilfe | erfüllt | – | zentrale Hilfe und direkte Anleitungen an schwierigen Stellen |
| vollständige Barrierefreiheitsabnahme | teilweise | P0 | Tastatur, Fokus, Kontrast und reduzierte Bewegung zentral umgesetzt; manueller Screenreader-Test ausstehend |

## Betrieb und Datenhoheit

| Ziel | Status | Priorität | Abnahmekriterium |
| --- | --- | --- | --- |
| selbst gehostete PHP-/SQLite-Installation | erfüllt | – | keine Framework- oder Composer-Laufzeitabhängigkeit |
| technische Backups und portables Komplettarchiv | erfüllt | – | Prüfsummen, Rollback und Fotos enthalten |
| automatisierte Release-Pipeline | erfüllt | – | Tag-Prüfung, Tests, Build, Installations-ZIP und SHA-256-Prüfsumme |
| dokumentierte Updates und Migrationen | erfüllt | – | bestehende Daten bleiben erhalten |
| öffentliche Produktdokumentation | teilweise | P0 | Installation, Betrieb, Hilfe und Screenshots vollständig |
| Lizenz- und Veröffentlichungsmodell | erfüllt | – | AGPL-3.0-only, Lizenzdatei und sichtbarer Quellcodehinweis vorhanden |

## Empfohlene Reihenfolge

Die Erinnerungsablage wird als eigener P1-Track weitergeführt: Vorschaubilder, blockweiser Upload und ein großer Medienexport folgen nach dem stabilen Event-Slice.

1. **P0 Produktabschluss:** kontextbezogene Hilfe, Barrierefreiheit und öffentliche Dokumentation.
2. **P1 Kalenderkomfort:** zusätzliche Ansichten und weitere Integrationen.
3. **P1 Alltagskomfort:** allgemeine/private Listen, vollständige Rezeptpflege, Widgets und Ruhezeiten.
4. **P1 Integrationen:** Apple/iCloud, Outlook und CalDAV.
5. **P2 Ausbau:** Ferien, Suche, Schulimport, Vorlagen, Zuständigkeitswechsel und optionales App-Paket.

Diese Liste ist das langfristige verbindliche Produktziel. Neue Produktideen werden dagegen priorisiert, aber nicht stillschweigend als erledigt markiert.
