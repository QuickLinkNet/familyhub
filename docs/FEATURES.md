# Produkt- und Feature-Roadmap

Langfristiges Referenzziel: [vollständige Dæly-Parität](DAELY_PARITY.md).

Status: **fertig** = benutzbarer End-to-End-Slice, **in Arbeit** = aktiv vorbereitet, **vorbereitet** = Navigation oder Architektur vorhanden, **geplant** = noch nicht begonnen.

## Vergleich zum Daely-Produktbild

Der Vergleich basiert auf den sichtbaren Produktmerkmalen des als Referenz genannten digitalen Familienkalenders. FamilyHub soll nicht nur kopieren, sondern mit Selbsthosting, Datenschutz und frei kombinierbaren Familienmodulen darüber hinausgehen.

| Referenzfunktion | FamilyHub-Ziel | Status |
| --- | --- | --- |
| zentraler Familienkalender | gemeinsamer Kalender plus persönlicher Kalender je Person | Tag, Woche und Monat sowie Termin-CRUD fertig |
| farbige Personen und Termine | Mehrpersonen-Termine mit kombinierten Profilfarben in Tag, Woche und Monat | fertig |
| Kinder haken Aufgaben selbst ab | Touch-große Aufgaben, Kinder-PIN und optionaler Eltern-Check | fertig inklusive wiederkehrender Routinen |
| Google-, Apple- oder Outlook-Anbindung | Adapter für Google Calendar, Microsoft Graph und CalDAV | Google iCal read-only und Google OAuth-Schreibzugriff fertig; CalDAV geplant |
| Wanddisplay plus mobile Nutzung | responsive installierbare PWA für Display, Tablet und Smartphone | fertig |
| schnelle Ersteinrichtung | Assistent für Haushalt, Rollen, Passwörter und Kalender | fertig |
| laufende Produktupdates | Migrationen, Backups und reproduzierbares Deployment | fertig |

## FamilyHub-Umfang

| Bereich | Geplanter Funktionsumfang | Status | Nächster Slice |
| --- | --- | --- | --- |
| Plattform | React-PWA mit Atomic Design, PHP-API, SQLite, Migrationen, Backups, Logs, Health | fertig | automatisierte Smoke-Tests |
| Installation | Haushalt, 1–12 Personen, Rollen, sichere Zugangsdaten, Kalender | fertig inklusive Komplettarchiv | geschütztes Reset-Werkzeug |
| Touch-/Kiosk-UX | Wanddisplay, Tablet, Mobilnavigation, große Ziele | Wandmodus 2.0 sowie QR-gestützte Handy-, PWA- und Push-Einrichtung fertig | weiterführende kontextbezogene Hilfe |
| Dashboard | Heute, Aufgaben, Familie, Pinnwand, Schule und direkter Wandmodus | fertig inklusive persönlichem Familienradar sowie profilbezogener Auswahl und Reihenfolge | weitere Widget-Größen |
| Identität & Rechte | Admin-/Elternpasswort, Kinder-PIN, Sessions, CSRF, Rollenrechte, „Angemeldet bleiben“, Fingerabdruck am Handy und eigenes Symbol ohne PIN für Kinder | Profilbearbeitung inklusive Geburtstag und Haustür am Handy fertig | feinere Modulrechte |
| Aufgaben | Zuweisung, Fälligkeit, Priorität, Abschluss, Eltern-Check | Wiederholung und Elternfreigabe fertig | Bearbeiten und Historie |
| Belohnungen | Sterne, persönliche Guthaben, Wunschregal, Bonus und nachvollziehbares Ledger | fertig | Familienziele sind eigenes Modul; als Nächstes optionale Kategorien |
| Die Tafel | Wochenraster mit Magneten je Kind, Kartenkasten, Regeln, vertrauliche Karten | fertig inklusive Handy, Wandmodus und „Mein Tag“ | Bilder an Aufgaben und Routinen, Lob-Notiz „Was war gut?“ |
| Wochenplaner | „Unsere Woche“ mit Bildmagneten, „Wer ist wo?“, Wetter, Ferien, Überraschungen, eigene Magnete | fertig für Erwachsene inklusive Handy und Wandmodus | Kinderansicht |
| Heimkino | Merkliste für zwei Erwachsene, automatische Filmdaten, Dringlichkeit, Top 10, Folgenstand, Kinoabend, Noten und Rückblick | fertig inklusive Handy, „Licht aus“ und Hinweisen aufs Gerät | – |
| Familienziele | gemeinsame Vorhaben, sichtbarer Fortschritt und Wochenhighlights | Ziele, Beitragsjournal, Dashboard und Wandmodus fertig | Zielvorlagen und automatische Fortschrittsquellen |
| Kalender | Tag/Timeline/5 Tage/Woche/Monat, Mehrpersonen-Termine, Filter, Wiederholungen, Geburtstage, Ferien | fünf responsive Ansichten, Mehrpersonen-Termine, kombinierbare Profil-/Kalenderfilter, schnelle Suche, profilbezogene Standards, Wochentagsserien, mehrere Erinnerungszeiten sowie Ferien- und Feiertagsassistent fertig | weitere Komfortintegrationen |
| Routinen | Morgen-/Abendroutine, Schritte, Wochentage, Fortschritt | mehrstufige Tagesläufe, Fortschritt und Serienverwaltung fertig | Sterne und Routinehistorie |
| Einkauf | mehrere Listen, Kategorien, Mengen, Dringlichkeit, Produktbilder und Strichcode-Scanner „Leer? Piep!“ | fertig inklusive Abhaken per Scan, eigener Produkte mit Foto, Scannen ohne Netz und Anleitung mit Probe-Code | Vorlagen und Spracheingabe |
| Flexible Listen | Reise, Projekte, Haushalt, Ideen und private Überraschungen | fertig inklusive Sichtbarkeit, Zuständigkeit und Fortschritt | Vorlagen und Sortierung |
| Mahlzeiten & Rezepte | Wochenplan, Lieblingsgerichte, Rezept-Magnet für Links und Abstimmung „Was essen wir?“ | fertig inklusive Teilen vom Handy, Portionen, Kategorien, Bearbeitung, Zubereitung und skalierter Einkaufsübernahme | Rezeptvorlagen und Suche |
| Notizen | Familiennotizen, Pinnwand und schnelle Hinweise | fertig inklusive Wichtig-Markierung und Ablaufdatum | Kategorien und Anhänge |
| Schule | Stundenplan, Hausaufgaben, Tests, Ferien | Wochenstundenplan, Hausaufgaben und Tests fertig | Ferien und Schulkalender-Import |
| Haushalt | Putzen, Müll, Pflanzen, Wäsche und Tiere | gemeinsamer Plan mit Zuständigkeit, Fälligkeit, Wiederholung und Historie fertig | Vorlagen und fairer Zuständigkeitswechsel |
| Wetter | aktuelle Lage und Vorschau über austauschbaren Anbieter | Open-Meteo-Adapter ohne API-Schlüssel fertig | Anbieter austauschbar kapseln |
| Foto-/Idle-Modus | Diashow, Uhrzeit, Wetter und nächster Termin | Foto-Rotation, Inaktivitäts-Timer, Wake Lock und zeitgesteuerte Nachtuhr fertig | konfigurierbare Nachtinformationen |
| Benachrichtigungen | In-App, Browser und Web Push | rollenabhängiger Radar, mehrere Vorlaufzeiten, ruhiger Board-Ton, verschlüsselter Web Push und persönliche Ruhezeiten fertig | optionale globale Standardwerte |
| Integrationen | Google, Microsoft, CalDAV, Home Assistant | Google iCal read-only und OAuth-Schreibzugriff fertig | CalDAV oder Microsoft Graph |
| Datenhoheit | lokaler Export, Import, Backups und Self-Hosting | portables Komplettarchiv mit Datenbank, Fotos, Schlüsseln, Prüfsummen und Rollback fertig | optional verschlüsselte Archivdateien |
| Hilfe und Barrierefreiheit | kontextbezogene Anleitungen, Tastatur, Kontrast, Screenreader, reduzierte Bewegung | zentrale rollenbewusste Hilfe und direkte Kontexthilfen fertig | vollständige automatisierte und manuelle Barrierefreiheitsprüfung |
| Spiele | Lern- und Familienspiele ohne Werbung, am selben Gerät oder online mit eigenen | Zahlen-Safari, Tier-Memory, Ballon-Spaß, Windinsel Golf mit drei Bahnen, Spezialschlägen, Perfekt-Serien, Kunststücken, abschaltbarer Zielhilfe, Familien-Bestenliste, Caddie-Tierchen, Grüßen und Laden, Zahlenfunken mit Zettelspiel und „Verliebte Zahlen“, Wolkenwerft, Sternhafen und Rücksitz-Quiz mit fünf Altersstufen fertig | weitere Lernspiele, weitere Golfbahnen |
| Musik | eigene Lieder der Kinder, von den Eltern hochgeladen und zugeordnet | Plattenspieler, kleine Leiste auf allen Seiten, Sperrbildschirm und Kopfhörer fertig | eigene Reihenfolge, Sicherung der Dateien |
| Anrufe | Familie von App zu App anrufen, ohne Telefonnummer | Ton und Bild zu Hause direkt, unterwegs über einen Vermittler (Cloudflare TURN) mit eigenem Schlüssel und Kostensperre, Netzwechsel im Gespräch, Klingeln auf jeder Seite, Nachricht bei geschlossener App, Bilder und Rufnamen, Anrufliste fertig | echtes Klingeln bei geschlossener App über eine Handy-App |
| Fotoalben | Erinnerungs-Events mit Fotos und Videos | Event-CRUD, geschützte Originalablage, Lightbox, Foto-/Video-Filter, wählbare Titelbilder, widerrufbare read-only Event-Links und verwaltbare zentrale Links für alle oder ausgewählte Alben mit PIN, Übersicht „Geteilte Links“ und Vorschaubilder fertig | blockweiser Upload, Schreibfreigaben und streamingfähiger Album-Export |

## Empfohlene Produktreihenfolge

1. **Produktabschluss** – Geräte-Onboarding, kontextbezogene Hilfe, Barrierefreiheit und öffentliche Dokumentation.
2. **Kalenderkomfort** – zusätzliche Ansichten und weitere Kalenderintegrationen.
3. **Weitere Integrationen** – Apple/iCloud, Outlook, CalDAV und später Home Assistant.

## Qualitätsmaßstab

Ein Slice gilt erst als fertig, wenn Frontend, Live-API, Validierung, Fehlerzustände, responsive Touch-Bedienung, Migration und Dokumentation zusammen funktionieren. Platzhalterkarten allein zählen als vorbereitet, nicht als fertiges Feature.
