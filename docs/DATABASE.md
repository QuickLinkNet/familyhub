# Datenbank

FamilyHub speichert Laufzeitdaten in `storage/database/app.sqlite`. Die Datei wird beim ersten API-Aufruf angelegt, sofern PHP Schreibrechte besitzt und `pdo_sqlite` aktiv ist.

## Migrationen

Migrationen liegen in `api/database/migrations/` und laufen in natürlicher Reihenfolge. Erfolgreiche Dateien werden in `schema_migrations` registriert und nicht erneut ausgeführt.

Aktuelle Entwicklung:

1. Kernschema und Einstellungen
2. Familienmitglieder
3. Aufgaben
4. Haushalt, Erwachsenenpasswörter und Kalender
5. Login-Sperren und Authentifizierungsgrundlage
6. Kalendertermine und Zeitraumindizes
7. verschlüsselte externe Kalenderquellen und synchronisierte read-only Termine
8. verschlüsselte Google-OAuth-Verbindung, auswählbare Google-Kalender und lokaler Termincache
9. wiederkehrende Aufgabenserien und Tageszeit-Gruppen für Routinen
10. Aufgabensterne, Belohnungskatalog und unveränderliches Punktejournal
11. gemeinsame Einkaufslisten, kategorisierte Artikel und Abhakstatus
12. Lieblingsgerichte, strukturierte Zutaten und Wochenplan-Slots
13. optionale Geburtstage sowie lokale Kalenderwiederholungen
14. mehrstufige Routinen mit Vorlagen, Tagesläufen und Schrittfortschritt
15. gemeinsame Familienpinnwand mit Urheberschaft, Priorität und Ablaufdatum
16. persönliche Wochenstundenpläne sowie datierte Hausaufgaben und Tests
17. wiederkehrende Haushaltsaufgaben mit Zuständigkeit und Abschlussjournal
18. konfigurierbarer Wandmodus und Metadaten für geschützte Familienfotos
19. gemeinsame Familienziele mit unveränderlichem Beitragsjournal
20. private Kalenderkennzeichnung sowie verschlüsselte Push-Abonnements, VAPID-Schlüssel und Zustellungsfingerprints
21. kurzlebige Gerätefreigaben und widerrufbare profilgebundene Sitzungen
22. flexible Familienlisten, Sichtbarkeit, Verantwortlichkeiten und Abschlussstatus
23. Rezeptportionen, Rezeptkategorien und strukturierte Zubereitungsschritte
24. profilbezogene Kartenreihenfolgen und Benachrichtigungs-Ruhezeiten
25. geordnete Mehrpersonen-Zuordnung für lokale Kalendertermine
26. profilbezogene Kalenderstandardansicht und Filter
27. frei kombinierbare Wochentage für lokale Kalenderwiederholungen
28. mehrere Vorlaufzeiten und optionaler Wandmodus-Ton für lokale Termine
29. erweiterte profilbezogene Kalenderansichten für Timeline und fünf Tage
30. Bundesland- und Typauswahl des Ferienassistenten sowie verwaltete OpenHolidays-Kalenderquellen

Vor ausstehenden Migrationen erstellt die API ein Backup unter `storage/backups/`. Standardmäßig bleiben die 14 neuesten Sicherungen erhalten.

Admins können dieselben konsistenten SQLite-Sicherungen unter **Administration → Datensicherung** manuell anlegen, herunterladen und wiederherstellen. Vor dem Einspielen prüft FamilyHub SQLite-Format, Datenbankintegrität und die notwendigen FamilyHub-Tabellen. Der aktuelle Stand wird nochmals automatisch gesichert; danach erfolgt der Austausch atomar vor dem Öffnen der nächsten Datenbankverbindung.

Für einen vollständigen Serverumzug erstellt **Administration → Portables Familienarchiv** eine `.familyhub`-Datei. Das ZIP-basierte Format enthält `manifest.json`, `database/app.sqlite`, aktive Dateien aus `photos/`, `recipe-photos/` und `product-photos/` sowie vorhandene Schlüssel unter `keys/`. Das Manifest führt Größe, Typ und SHA-256-Prüfsumme jeder Datei auf. Ein Import wird zunächst vollständig in einen geschützten Pending-Bereich extrahiert und erst beim nächsten API-Request gemeinsam aktiviert.

Die Medien des Familienalbums liegen separat unter `storage/memories/`. Sie sind nicht Teil des portablen Archivs, sondern werden unter **Administration → Datensicherung → Albumfotos und Videos** in eigenen ZIP-Teilen gesichert, damit große Videos weder PHP-Laufzeit noch Arbeitsspeicher des Hostings überlasten. Für einen Umzug zuerst das Archiv und danach alle Teile einspielen.

Die Lieder unter `storage/music/` stecken in keiner der beiden Sicherungen. Die Originale bleiben dort, woher sie kommen; bei einem Umzug den Ordner mitkopieren.

Erinnerungen werden zur Laufzeit aus Kalender-, Aufgaben-, Schul- und Routinedaten abgeleitet. Für Web Push speichert FamilyHub nur verbundene Browser, technische Zustellungszustände und kurzlebige Reminder-Fingerprints gegen Wiederholungsspam; es entsteht kein separates Familienaktivitätsprotokoll.

Neue Migrationen erhalten einen fortlaufenden dreistelligen Präfix, beispielsweise `007_recurring_tasks.sql`. Jede Datei muss vollständig transaktional ausführbar sein.

## Zentrale Tabellen

- `app_settings` – technische Einstellungen
- `family_members` – Personen, Rollen, Farben, optionales Geburtsdatum und Login-Hashes
- `profile_preferences` – persönliche Kartenreihenfolgen, Kalenderstandard mit Filtern sowie Ruhezeit
- `tasks` – Aufgaben, Status, Elternprüfung, Aufgabensterne sowie optionale Routine-Tageszeit, Wiederholungswochentage und Serienkennung, für den Wochenplaner Bild und Tagesabschnitt
- `routine_templates` – wiederverwendbare Routinepläne mit Person, Tageszeit und Wochentagen
- `routine_steps` – geordnete Schritte einer Routinevorlage
- `routine_runs` – höchstens ein historisch stabiler Tageslauf je Vorlage und Datum
- `routine_run_steps` – kopierte Tageslaufschritte mit eigenem Abschlussstatus
- `rewards` – aktiver Belohnungskatalog mit Sternepreis, Symbol und Farbe
- `reward_ledger` – append-only Sternenjournal für Aufgabe, Bonus und Einlösung; Salden werden daraus berechnet
- `reward_requests` – Wunschanfragen der Kinder (`PENDING`, `APPROVED`, `DECLINED`, `WITHDRAWN`) mit optionaler Ablehnungsbegründung und Verweis auf die Sternenbuch-Buchung; höchstens eine offene Anfrage je Kind und Wunsch (Migration `038_reward_requests.sql`)
- `board_cards` – Karten an der Tafel mit Farbgruppe, Bild, Text, Sternen, Art (`TASK` oder `RULE`) und Vertraulichkeit; abgenommene Karten bleiben mit `archived_at` erhalten (Migration `040_family_board.sql`)
- `board_card_members` – welches Kind eine Karte an welchen Wochentagen hat
- `board_marks` – gesetzte Magnete, höchstens einer je Karte, Kind und Tag, mit Verweis auf die Sternenbuch-Buchung
- `planner_magnets` – selbst gemachte Magnete im Magnetkasten; aussortierte bleiben mit `archived_at` erhalten (Migration `055_planner.sql`)
- `planner_places` – „Wer ist wo?“ in der üblichen Woche je Person und Wochentag
- `planner_place_days` – Abweichung an einem Datum, `NULL` bedeutet frei
- `cinema_settings` – eine Zeile mit verschlüsseltem TMDB-Zugang, den beiden Personen und euren Abos (Migration `041_cinema.sql`)
- `cinema_titles` – Filme und Serien mit Status (`wish`, `watching`, `seen`), Quelle und zwischengespeicherten Angaben
- `cinema_wishes` – Dringlichkeit (1–5) und eigene Reihenfolge je Person und Titel
- `cinema_ratings` – Noten (1–10) mit Satz; `uncovered_at` merkt sich, wer schon aufgedeckt hat
- `cinema_progress`, `cinema_seasons` – nächste Folge einer Serie und zwischengespeicherte Folgenlisten
- `cinema_comments` – kurze Kommentare zu einem Titel
- `cinema_nights`, `cinema_votes` – eine Kinoabend-Runde mit Karten, geheimen Stimmen und höchstens einem Treffer
- `shopping_lists` – benannte, farbige Einkaufslisten des Haushalts
- `shopping_items` – Mengen, Ladenbereiche, Dringlichkeit und nachvollziehbarer Abhakstatus
- `products` – Produkt-Gedächtnis je Strichcode: Name, Bereich, Marke, Bildquelle und eigenes Foto; eigene Fotos und zwischengespeicherte Bilder liegen unter `storage/product-photos` (Migration `043_products.sql`)
- `product_scans` – Scans mit Ergebnis und alter Menge, für Rückgängig, „scannt gerade“ und „geht oft leer“
- `family_lists` – universelle Listen mit familienweiter, erwachsener oder privater Sichtbarkeit
- `family_list_items` – Punkte mit Notiz, Zuständigkeit und nachvollziehbarem Abschlussstatus
- `meal_recipes` – Lieblingsgerichte mit Darstellung, Portionen, Kategorie, geordneten Zubereitungsschritten und den Angaben zum Foto; die Dateien liegen unter `storage/recipe-photos`
- `meal_recipe_ingredients` – strukturierte Zutaten samt Menge und Einkaufsbereich
- `meal_plan_entries` – höchstens ein aktiver Eintrag je Datum und Mahlzeit
- `meal_pantry` – was die Familie abweichend von der eingebauten Liste meist zu Hause hat (Migration `042_recipe_magnet.sql`)
- `meal_polls`, `meal_poll_votes` – eine Runde „Was essen wir?“ mit Karten, geheimen Stimmen und Sieger
- `family_notes` – farbige Pinnwand-Zettel mit Urheber, Wichtig-Markierung, Ablaufdatum und weichem Löschen
- `school_lessons` – wiederkehrende Unterrichtsstunden je Person und Wochentag
- `school_items` – Hausaufgaben und Tests mit Fälligkeit, Abschlussstatus und Personenzuordnung
- `household_chores` – aktive Haushaltsaufgaben mit Kategorie, Zuständigkeit, Fälligkeit und Wiederholung
- `household_chore_completions` – unveränderliche Erledigungshistorie mit geplantem Datum und ausführender Person
- `wall_presentation_settings` – einzelner Datensatz für Familiengruß, Wetteroption und aufgelöste Ortskoordinaten
- `wall_photos` – Metadaten der geschützten Präsentationsbilder; die Dateien liegen unter `storage/wall-photos`
- `memory_events` und `memory_media` – Event- und Medienmetadaten des Familienalbums inklusive optionalem `cover_media_uuid`; die Originaldateien liegen unter `storage/memories/`
- `memory_share_links`, `memory_album_share_links` und `memory_album_share_events` – Links für ein Album und für die Familie mit Ablauf, PIN-Hash und letztem Öffnen; der Schlüssel liegt als Hash und zum erneuten Kopieren verschlüsselt vor (Migration `044_memory_share_token.sql`)
- `family_goals` – gemeinsame Ziele mit Darstellung, Zielgröße, Termin und Abschlussstatus
- `family_goal_contributions` – append-only Fortschrittsjournal mit Person, Schrittzahl und Zeitpunkt
- `game_levels`, `game_records` und `game_states` – geschaffte Level, Rekorde und das angefangene Spiel je Person (Migration `046_game_progress.sql`)
- `game_rooms`, `game_room_players` und `game_unlocks` – Online-Runden mit Spielstand als JSON, wer mitspielt und welche Spiele ein Kind schon spielen darf (Migration `049_game_rooms.sql`). Alte Runden räumt die API beim Öffnen der Lobby auf
- `golf_careers` und `golf_events` – Münzen, Helfer, Kleidung und Zähler je Person sowie bereits gezählte Meldungen (Migration `050_golf_careers.sql`)
- `golf_bests` – Bestwert je Person und Tafel der Golf-Bestenliste, mit Vermerk, ob ohne Zielhilfe (Migration `051_golf_bests.sql`)
- `songs` und `song_members` – Lieder der Kinder und für wen sie sind, ohne Eintrag für alle; die Dateien liegen unter `storage/music/` und `storage/music-covers/` (Migration `047_music.sql`)
- `calls`, `call_signals` und `call_profiles` – Anrufe mit Ausgang und Dauer, Verbindungsdaten bis zum Auflegen sowie Rufname und Bild je Person; die Bilder liegen unter `storage/person-photos/` und gehören zum Familienarchiv (Migration `052_calls.sql`). Nach 30 Tagen räumt die API alte Anrufe weg
- `call_relay` – Zugang zum Vermittler für Anrufe von unterwegs, das Geheimnis verschlüsselt (Migration `053_call_relay.sql`)
- `call_relay_usage` – jeder ausgegebene Zugang mit der Zeit, in der er höchstens Daten verbrauchen kann. Grundlage der Kostensperre, bleibt 31 Tage (Migration `054_call_relay_usage.sql`)
- `households` – Haushalt, Locale, Zeitzone und Setup-Zeitpunkt
- calendars – gemeinsamer sowie persönliche Kalender
- `calendar_events` – Termine, Zeiträume, Orte, Ersteller, Privatkennzeichnung, Wiederholungsregel, lokale Vorlaufzeiten und Board-Ton-Freigabe sowie für den Wochenplaner Bild, Farbgruppe, Tagesabschnitt und Überraschung (Migration `055_planner.sql`)
- `calendar_event_skips` – ausgelassene Tage einer Serie, höchstens einer je Termin und Datum (Migration `055_planner.sql`)
- `calendar_event_members` – geordnete Zuordnung lokaler Termine zu einem oder mehreren Familienprofilen
- `calendar_sources` – verschlüsselte Google-iCal-Verbindungen und Synchronisationsstatus
- `external_calendar_events` – lokal zwischengespeicherte read-only Termine externer Quellen
- `google_oauth_connections` – verschlüsselte OAuth-Konfiguration, Tokens und kurzlebiger State
- `google_calendar_sources` – verfügbare Google-Kalender, Auswahl, Rechte und Synchronisationsstatus
- `holiday_settings` – ausgewähltes Bundesland, Ferien-/Feiertagstypen und Verweise auf verwaltete Quellen
- `google_calendar_events` – lokal zwischengespeicherte Google-Termine mit externer Kennung
- `push_vapid_keys` – öffentliches VAPID-Material und verschlüsselter privater Signaturschlüssel
- `push_subscriptions` – verschlüsselte Browser-Endpunkte und Schlüssel je Familienprofil und Gerät
- `push_deliveries` – technische, automatisch bereinigte Fingerprints bereits versandter Reminder
- `auth_invitations` – kurzlebige, einmalig verwendbare und ausschließlich gehasht gespeicherte Gerätefreigaben
- `auth_devices` – widerrufbare, profilgebundene Browser- und PWA-Sitzungen
- `auth_device_tokens` – gehashte Geräteschlüssel für „Angemeldet bleiben“ mit Ablaufdatum; `is_start_key` kennzeichnet die für das eigene Symbol eines Kindes (Migration `048_start_key.sql`)
- `auth_passkeys` – öffentliche Schlüssel für das Öffnen mit Fingerabdruck, niemals biometrische Daten
- `auth_login_attempts` – begrenzte Fehlversuche und zeitweilige Login-Sperren
- `schema_migrations` – angewendete Migrationen

## Datenschutz und Backups

Die SQLite-Datei und Backups dürfen niemals committed oder direkt über HTTP ausgeliefert werden. `storage/.htaccess` sperrt den Zugriff unter Apache. Bei anderen Webservern muss eine gleichwertige Regel eingerichtet werden.

Admin-Downloads werden ausschließlich über authentifizierte API-Routen ausgeliefert. Eine reine Datenbanksicherung enthält auch verschlüsselte Kalenderzugänge, jedoch nicht die Schlüsseldateien `storage/calendar-source.key` und `storage/application-secrets.key`. Das portable Familienarchiv nimmt vorhandene Schlüssel automatisch auf und ist deshalb die vorgesehene Lösung für einen vollständigen Serverumzug.

Das Komplettarchiv ist nicht zusätzlich verschlüsselt, damit es ohne proprietäre Werkzeuge portabel bleibt. Es enthält vertrauliche Daten und muss lokal verschlüsselt gespeichert oder in einem entsprechend geschützten Backup-Ziel abgelegt werden.

Vor einem manuellen Restore Anwendung kurz in den Wartungsmodus versetzen, die aktuelle Datenbank separat sichern und anschließend Health sowie Setup-Status prüfen.
