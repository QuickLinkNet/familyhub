# API

Basis: `/api/v1`. Antworten sind JSON und verwenden dieselbe Hülle.

Erfolg:

```json
{ "success": true, "data": {} }
```

Fehler:

```json
{
  "success": false,
  "error": { "code": "VALIDATION_ERROR", "message": "Sichere Fehlermeldung" }
}
```

## Öffentliche Endpunkte

- `GET /health` – System-, Datenbank- und Versionsstatus
- `GET /setup/status` – zeigt ausschließlich, ob die Ersteinrichtung offen ist
- `POST /setup` – einmalige transaktionale Installation
- `GET /auth/profiles` – aktive Profile für die Touch-Auswahl
- `GET /auth/me` – aktueller Sessionstatus
- `POST /auth/login` – Anmeldung mit Profil-ID und Passwort beziehungsweise PIN
- `POST /auth/passkeys/login-options` – einmalige Aufgabe für das Öffnen mit Fingerabdruck
- `POST /auth/passkeys/login` – Anmeldung mit der Antwort des Geräts

`POST /setup` ist nach der ersten erfolgreichen Installation dauerhaft gesperrt und antwortet dann mit HTTP 409.

## Anmeldung

Login-Request:

```json
{
  "memberId": "uuid-des-profils",
  "secret": "Passwort oder PIN",
  "remember": true
}
```

Optional sind `remember` (angemeldet bleiben), `deviceLabel` (Name in der Geräteliste) und `passkeyId` (Fingerabdruck, der schon zu diesem Gerät gehört).

Die Antwort enthält das angemeldete Profil und einen CSRF-Token. Die Session-ID liegt ausschließlich im HttpOnly-Cookie. Nach zehn falschen Versuchen wird die Kombination aus Client und Profil für zwei Minuten gesperrt.

- Erwachsene melden sich mit mindestens acht Zeichen langem Passwort an.
- Kinder verwenden optional eine vier- bis achtstellige PIN.
- Kinder ohne PIN können ihr Profil direkt öffnen.

### Angemeldet bleiben

Mit `remember: true` und beim Einlösen eines Einmallinks setzt der Server das Cookie `familyhub_device` (HttpOnly, SameSite=Lax, über HTTPS zusätzlich Secure). Es gilt ein Jahr ab der letzten Nutzung, gespeichert wird nur der Hash. Läuft die Session ab, meldet der Server das Gerät damit still wieder an. Abmelden, das Widerrufen in der Geräteliste und ein neues Passwort beziehungsweise eine neue PIN beenden es.

### Eigenes Symbol für Kinder

- `POST /auth/start-key` – Startschlüssel für das angemeldete Kind, nur Rolle `CHILD` (`key`, `csrfToken`)
- `POST /auth/start` – mit `key` das Profil öffnen, ohne PIN

Der Schlüssel steckt im Symbol auf dem Startbildschirm (`/start#…`). Alles hinter der Raute bleibt im Gerät und erscheint in keinem Serverprotokoll. Gespeichert wird nur der Hash. Er gilt ein Jahr ab der letzten Nutzung und übersteht „Profil wechseln“ und gelöschte Browserdaten. Abmelden in der Geräteliste oder eine neue PIN beendet ihn, danach antwortet der Server mit `410 START_KEY_UNAVAILABLE`.

### Fingerabdruck (Passkey)

- `GET /auth/passkeys` – eigene Passkeys auflisten
- `POST /auth/passkeys/options` – einmalige Aufgabe zum Einrichten erzeugen
- `POST /auth/passkeys` – neuen Passkey nach geprüfter Antwort speichern
- `DELETE /auth/passkeys/{id}` – eigenen Passkey entfernen

FamilyHub nutzt WebAuthn mit ES256 und verlangt immer die Bestätigung am Gerät (Finger, Gesicht oder Gerätesperre). Jede Aufgabe gilt fünf Minuten und nur einmal. Der Server speichert ausschließlich den öffentlichen Schlüssel. Voraussetzung ist HTTPS.

`POST /auth/logout` beendet die Session. Logout und alle weiteren schreibenden, authentifizierten Endpunkte erwarten den CSRF-Token im Header `X-CSRF-Token`.

## Geschützte Ressourcen

Alle Familien- und Aufgabenendpunkte benötigen eine gültige Session.

### Fotoalben

- `GET /memory-events` – eigene Erinnerungs-Events auflisten; `pictureIds` nennt höchstens drei Bilder für den Stapel (erst das Titelbild, dann die neuesten Fotos)
- `GET /memory-events/{uuid}` – Event inklusive Medien-Metadaten laden
- `POST /memory-events` – Event für Admins und Elternteile anlegen
- `PUT /memory-events/{uuid}` – Event bearbeiten
- `PUT /memory-events/{uuid}/cover` – Titelbild setzen oder mit `{"mediaId": null}` entfernen (Admin oder Elternteil)
- `DELETE /memory-events/{uuid}` – Event und zugehörige Medien löschen
- `POST /memory-events/{uuid}/media` – ein Bild oder Video hochladen
- `GET /memory-media/{uuid}` – autorisierte Mediendatei ausliefern; mit `?size=480` oder `?size=1600` ein WebP-Vorschaubild (lange Seite in Pixeln), ohne Angabe das Original
- `DELETE /memory-media/{uuid}` – einzelne Mediendatei löschen
- `GET /memory-events/{uuid}/shares` – Freigabelinks eines Events für Erwachsene
- `POST /memory-events/{uuid}/shares` – Leselink mit `expiresIn` (`1d`, `7d`, `30d`, `never`) und optionaler vier- bis achtstelliger `pin`
- `PUT /memory-events/{uuid}/shares/{shareUuid}` – Gültigkeit und PIN ändern (`expiresIn`, `pin`, `removePin`); ohne `expiresIn` bleibt das bisherige Ende, abgelaufene Links gelten nach dem Verlängern unter derselben Adresse weiter
- `DELETE /memory-events/{uuid}/shares/{shareUuid}` – Freigabelink widerrufen
- `GET /memory-shares` – Freigabelinks aller Alben für Erwachsene, Grundlage der Übersicht „Geteilte Links“
- `GET /memory-album-shares` – zentrale Familienalbum-Links für Erwachsene auflisten
- `POST /memory-album-shares` – einen zentralen Link mit `scope` (`ALL`/`SELECTED`), `eventIds`, `expiresIn` (`1d`, `7d`, `30d`, `never`) und optionaler vier- bis achtstelliger `pin` erstellen
- `PUT /memory-album-shares/{shareUuid}` – Auswahl, Gültigkeit und PIN einer nicht widerrufenen Freigabe bearbeiten oder verlängern
- `DELETE /memory-album-shares/{shareUuid}` – zentralen Familienalbum-Link widerrufen

Beide Arten von Links liefern Erwachsenen `url` (bei älteren Album-Links `null`) und `lastAccessedAt`, den Zeitpunkt, zu dem zuletzt jemand die Alben gesehen hat. Eine offene PIN-Abfrage zählt nicht.

Öffentliche Albumansichten verwenden `GET /memory-shares/{token}`. Bei PIN-Schutz antwortet der Endpunkt zunächst mit `{ "requiresPin": true }`; `POST /memory-shares/{token}/unlock` öffnet die Session für 30 Minuten. Medien werden ausschließlich über `GET /memory-shares/{token}/media/{mediaUuid}` und nur read-only ausgeliefert. Nach fünf falschen PIN-Versuchen wird die Freigabe fünf Minuten gesperrt.

Zentrale Familienalbum-Ansichten verwenden `GET /memory-album-shares/{token}`. Die Antwort enthält nur die für den Link freigegebenen Event-Metadaten; `GET /memory-album-shares/{token}/events/{eventUuid}` lädt ein ausgewähltes Event samt Medien nach. Mediendateien werden ausschließlich über `GET /memory-album-shares/{token}/media/{mediaUuid}` ausgeliefert. Die PIN- und Sperrlogik entspricht den Event-Freigaben.

Alle drei Medien-Endpunkte verstehen `?size=480` und `?size=1600`. Die Zugriffsprüfung (Anmeldung, Link, PIN) läuft vorher unverändert. Andere Werte ergeben `422 VALIDATION_ERROR`. Videos, GIFs, kleine Fotos und Fotos, die der Server nicht verkleinern kann, kommen als Original.

Die Dateien liegen nicht öffentlich unter `public/`, sondern im geschützten Storage. Unterstützt werden JPEG, PNG, WebP, GIF, MP4, QuickTime und WebM. Die erste Version bewahrt Originaldateien unverändert und nutzt die Event-Metadaten für eine schnelle, später erweiterbare Galerie.

### Persönliche Erinnerungen

- `GET /reminders` – aktuell relevante Hinweise für das angemeldete Profil; mit `surface=wall` sind Überraschungen verdeckt
- `GET /push/status` – Web-Push-Fähigkeit, öffentlicher VAPID-Schlüssel und eigene Geräte
- `POST /push/subscriptions` – Browsergerät mit `endpoint`, `p256dh`, `auth` und optionalem Gerätenamen registrieren
- `POST /push/unsubscribe` – eigenes Browsergerät abmelden
- `POST /push/test` – verschlüsselte Testnachricht an das aktuelle Browsergerät senden

Die API führt fällige lokale Terminerinnerungen, fällige oder überfällige Aufgaben, ausstehende Eltern-Checks, offene Schuleinträge der nächsten drei Tage und heutige Routinen zusammen. Bei Terminen wird nur die zuletzt erreichte konfigurierte Vorlaufzeit aktiv; jede Stufe besitzt eine eigene Kennung. Kinder erhalten ausschließlich Einträge, die ihrem Profil zugeordnet sind; Erwachsene sehen den relevanten Familienüberblick. Jeder Hinweis enthält Typ, Dringlichkeit, Titel, Kontext, Fälligkeit, die Board-Ton-Freigabe und ein internes Sprungziel. Die Liste ist priorisiert und auf zwölf Einträge begrenzt.

Der Familienradar ist eine abgeleitete Ansicht. Er legt keine zusätzlichen personenbezogenen Verlaufsdaten an. Web Push ist optional; Endpunkt und Browser-Schlüssel werden serverseitig verschlüsselt gespeichert, Nutzlasten pro Zielbrowser verschlüsselt und fehlgeschlagene oder abgelaufene Geräte automatisch ausgetragen.

### Persönliche Ansicht und Ruhezeiten

- `GET /profile-preferences` – eigene Kartenreihenfolge, Kalenderstandard und Ruhezeit laden
- `PUT /profile-preferences` – vollständige persönliche Einstellung speichern; authentifiziert und CSRF-geschützt

`dashboardCards` und `wallCards` enthalten geordnete Kartenkennungen. Beide Ansichten müssen mindestens eine bekannte Karte behalten. `calendarView` ist `DAY`, `TIMELINE`, `FIVE_DAY`, `WEEK` oder `MONTH`; `calendarMemberIds` und `calendarIds` halten optionale geordnete Filterkennungen. `quietHoursEnabled`, `quietHoursStart` und `quietHoursEnd` steuern ein persönliches Zeitfenster im Format `HH:MM`. Währenddessen pausieren automatische Browser- und Web-Push-Nachrichten; der Wandmodus blendet den Familienradar aus. Ein bewusst ausgelöster Push-Test bleibt möglich.

### Familienmitglieder

- `GET /family-members` – alle angemeldeten Rollen
- `POST /family-members` – Admin oder Elternteil
- `PUT /family-members/{uuid}` – Admin oder Elternteil
- `DELETE /family-members/{uuid}` – Admin oder Elternteil; das eigene aktive Profil ist geschützt
- `GET /family-members/{uuid}/games` – Admin oder Elternteil; Stand je Spiel mit Leveln: `game`, `levels`, `solved`, `upTo`
- `PUT /family-members/{uuid}/games/{game}` – Admin oder Elternteil; `upTo` trägt alle Level bis dorthin nach, vorhandene bleiben
- `GET /games/progress/{game}` – eigener Spielstand für `sternhafen`, `wolkenwerft`, `zahlenfunken` oder `golf`
- `PUT /games/progress/{game}` – `solved`, `best`, `state` (JSON-Text) und `savedAt` (Millisekunden). Level und Rekorde (höchstens 40) wachsen nur, beim angefangenen Spiel zählt das neuere. Die Antwort ist der zusammengelegte Stand

Spiele zum Verdienen sind für Kinder gesperrt, bis ein Elternteil sie freischaltet. Der Server prüft das auch bei jeder Online-Runde (`403 GAME_LOCKED`):

- `GET /games/unlocked` – Spiele zum Verdienen, die das eigene Profil spielen darf, etwa `["golf"]`; Erwachsene immer alle
- `GET /family-members/{uuid}/game-unlocks` – Admin oder Elternteil; freigeschaltete Spiele eines Kindes
- `PUT /family-members/{uuid}/game-unlocks/{game}` – Admin oder Elternteil; `unlocked` (`true` oder `false`)

Online-Runden, jede Person am eigenen Gerät. Alle Antworten enthalten `version`, die mit jeder Änderung wächst; Geräte übernehmen nur neuere Stände:

- `GET /games/{game}/rooms` – Lobby: offene Runden und die eigenen laufenden
- `POST /games/{game}/rooms` – Runde eröffnen. Golf: `mode` (`stroke` oder `near`) und `holes` (eine Bahn oder alle drei)
- `GET /game-rooms/{code}` – Stand der Runde: `status` (`waiting`, `playing`, `finished`, `closed`), `hostId`, `players` in Sitzreihenfolge, `game`
- `POST /game-rooms/{code}/join` – mitspielen, sonst `409 GAME_STARTED` oder `409 ROOM_FULL`
- `POST /game-rooms/{code}/start` – nur wer eröffnet hat, ab zwei Personen; nach dem Ende startet derselbe Aufruf die nächste Runde
- `POST /game-rooms/{code}/moves` – ein Zug. Golf: `{"type": "look", "who"}` oder `{"type": "stroke", "leg", "n", "stroke", "lie"}`. `leg` ist die Bahn der Runde, `n` zählt die Schläge; ein doppelt gesendeter Schlag ergibt `409 OUTDATED` und zählt nur einmal. `{"type": "emote", "emote"}` grüßt (`winken`, `lachen`, `klatschen`, `staunen`, `aergern`), geht jederzeit und zählt nicht als Schlag; die Runde nennt unter `emotes` die letzten acht
- `POST /game-rooms/{code}/leave` – verlassen. Geht die eröffnende Person oder läuft das Spiel schon, endet die Runde

Die Golf-Karriere gehört zum angemeldeten Profil. Jede Antwort enthält den ganzen Stand: `coins`, `items`, `owned`, `worn`, `shop`, `tasks` (heute) und `earned` (Erfolge):

- `GET /golf/career` – Münzen, Beutel, Kleidung, Aufgaben von heute und Erfolge
- `POST /golf/career/events` – Meldungen aus Runden: `events` mit `key` und `type` (`leg`, `item` oder `round`). Jeder `key` zählt nur einmal, deshalb darf ein Gerät nach einem Netzausfall alles noch einmal schicken. `news` nennt die verdienten Münzen
- `POST /golf/career/buy` – `id` aus `shop`; `409 TOO_EXPENSIVE`, `409 ALREADY_OWNED` oder `409 BAG_FULL`, wenn es nicht geht
- `PUT /golf/career/worn` – `worn` mit gekauften Teilen je Platz (`hat`, `outfit`, `trail`, `swing`, `joy`, `pet`)
- `GET /golf/boards` – Familien-Bestenliste: je Bahn die wenigsten Schläge, dazu weitester Schlag und längster Putt, jeweils mit Person, Wert und `bare` (ohne Zielhilfe)

Eine Meldung `leg` nennt in `tally` auch `bare` (1, wenn die ganze Bahn ohne Zielhilfe gespielt wurde) und `feats` (Kunststücke mit Anzahl). Beides darf fehlen.

Für Admin-Profile gelten am Server zusätzliche Regeln:

- Nur ein Admin vergibt die Rolle `ADMIN` und bearbeitet, pausiert oder löscht Admin-Profile, sonst `403 ADMIN_REQUIRED`. Hat der Haushalt keinen aktiven Admin, darf ein Elternteil die Rolle vergeben.
- Mindestens ein aktiver Admin bleibt immer übrig, sonst `409 LAST_ADMIN_REQUIRED`. Prüfung und Änderung laufen in einer gemeinsamen Transaktion.
- Niemand pausiert (`409 SELF_PAUSE_FORBIDDEN`) oder löscht (`409 SELF_DELETE_FORBIDDEN`) das eigene Profil.

Create und Update akzeptieren `name`, `color`, `role`, `isActive`, optional `avatarUrl` und `birthDate` sowie rollenabhängig `password` oder `pin`. Geheimnisse werden ausschließlich als Passwort-Hash gespeichert.

### Anrufe

Der Server vermittelt nur. Ton und Bild laufen per WebRTC direkt zwischen den Geräten. `device` steht für ein Fenster der App (8 bis 64 Buchstaben, Ziffern oder Bindestriche), denn eine Person kann mehrere Geräte haben.

- `GET /calls/people` – wen man anrufen kann. Kinder bekommen nur Erwachsene und als `name` den Rufnamen
- `PUT /calls/people/{uuid}` – Admin oder Elternteil; `callName`, leer für den Vornamen
- `GET|POST|DELETE /calls/people/{uuid}/photo` – Bild der Person; Schreiben nur Admin oder Elternteil, Multipart mit `photo`
- `GET|PUT|DELETE /admin/call-relay` – nur Admin; `keyId` und `token` von Cloudflare. Der Schlüssel wird vor dem Speichern geprüft und nie wieder ausgegeben, `refusedAt` meldet eine spätere Ablehnung, `usage` den höchstmöglichen Verbrauch der letzten 31 Tage (`gigabytes`, `limit`, `isUsedUp`)
- `POST /calls/{uuid}/relay` – kurzlebiger Zugang zum Vermittler für einen offenen Anruf, als Liste für `RTCPeerConnection`, höchstens acht je Anruf. Leer, wenn keiner hinterlegt ist, er nicht antwortet oder die Kostensperre greift
- `GET /calls/incoming` – klingelt es bei mir? `null` oder der Anruf
- `GET /calls/recent` – die letzten Anrufe mit `outcome` (`answered`, `declined`, `missed`, `failed`)
- `POST /calls` – `memberId` und `device`; `409` mit `CALL_BUSY` oder `CALL_CROSSED`, wenn eine Seite schon spricht oder beide sich gleichzeitig anrufen
- `GET /calls/{uuid}?device=&after=` – Stand und Verbindungsdaten nach der Nummer `after`
- `POST /calls/{uuid}/accept` – rangehen; `409` mit `CALL_TAKEN`, wenn ein anderes Gerät schneller war
- `POST /calls/{uuid}/signals` – Verbindungsdaten (`offer`, `answer`, `candidate`) für das andere Gerät
- `POST /calls/{uuid}/remind` – Nachricht aufs Handy, höchstens dreimal je Anruf; `reached` zählt die erreichten Geräte
- `POST /calls/{uuid}/end` – auflegen, ablehnen oder aufgeben; `failed` bei abgebrochener Leitung

Alle Schreibzugriffe sind CSRF-geschützt. Fremde Anrufe antworten mit `404`.

### Musik

- `GET /songs` – Lieder mit `title`, `duration`, `hasCover` und `memberIds`. Kinder bekommen nur ihre Lieder und die für alle, ohne `memberIds`
- `POST /songs` – Admin oder Elternteil; Multipart mit `song` (MP3, M4A oder WAV, höchstens 64 MB), `memberIds` (JSON-Liste, leer für alle Kinder) und optional `duration` in Sekunden. Titel und Bild kommen aus dem ID3-Kopf, sonst zählt der Dateiname
- `PUT /songs/{uuid}` – Admin oder Elternteil; `title` und `memberIds`
- `DELETE /songs/{uuid}` – Admin oder Elternteil; löscht auch Datei und Bild
- `GET /songs/{uuid}/audio` – Tondatei, auf Wunsch als Ausschnitt (`Range`, Antwort `206`)
- `GET /songs/{uuid}/cover` – Titelbild

Alle Schreibzugriffe sind CSRF-geschützt. Ein fremdes Lied antwortet Kindern mit `404`.

### Familienpinnwand

- `GET /family-notes` – alle aktuell sichtbaren Zettel für angemeldete Rollen
- `POST /family-notes` – jedes angemeldete Profil pinnt einen Zettel an
- `PUT /family-notes/{uuid}` – Ersteller, Admin oder Elternteil bearbeitet einen Zettel
- `DELETE /family-notes/{uuid}` – Ersteller, Admin oder Elternteil entfernt einen Zettel weich

Ein Zettel enthält `title`, `body`, ein freigegebenes `icon` und `color`, optional `isImportant` sowie `expiresOn` im Format `YYYY-MM-DD`. Wichtige Hinweise stehen zuerst. Abgelaufene Zettel werden automatisch nicht mehr ausgeliefert. Kinder können fremde Zettel weder verändern noch löschen; Erwachsene dürfen die gesamte Familienpinnwand moderieren.

### Aufgaben

- `GET /tasks` – alle angemeldeten Rollen
- `POST /tasks` – Admin oder Elternteil
- `PUT /tasks/{uuid}` – Admin oder Elternteil
- `DELETE /tasks/{uuid}` – Admin oder Elternteil
- `POST /tasks/{uuid}/complete` – Erwachsene für jede Aufgabe; Kinder nur für die eigene zugewiesene Aufgabe
- `POST /tasks/{uuid}/verify` – Admin oder Elternteil bestätigt eine prüfpflichtige Erledigung

Create und Update akzeptieren neben den Aufgabendaten `rewardPoints` von 0 bis 100 sowie optional `routinePeriod` (`MORNING`, `AFTERNOON`, `EVENING`) und `repeatDays` als eindeutige ISO-Wochentage von 1 bis 7. Aufgaben mit Sternen müssen einer Person zugeordnet sein. Eine Routine benötigt mindestens einen Wochentag. Beim endgültigen Abschluss legt die API transaktional die nächste passende offene Ausführung an und überspringt bereits vergangene Wiederholungstage.

Eine prüfpflichtige Aufgabe wechselt beim Abschluss in `PENDING_VERIFICATION`. Erst die Elternbestätigung schließt sie endgültig ab und erzeugt bei einer Routine die nächste Ausführung.

### Mehrstufige Routinen

- `GET /routines` – heutige Tagesläufe und alle Vorlagen für angemeldete Rollen
- `POST /routines` – Admin oder Elternteil legt eine Vorlage an
- `PUT /routines/{uuid}` – Admin oder Elternteil bearbeitet oder pausiert eine Vorlage
- `DELETE /routines/{uuid}` – Admin oder Elternteil löscht eine Vorlage weich
- `POST /routine-runs/{runUuid}/steps/{stepUuid}/complete` – Erwachsene oder das zugeordnete Kinderprofil erledigt einen Schritt

Eine Vorlage enthält `title`, optional `description`, `assignedMemberId`, `routinePeriod`, ein nicht leeres `repeatDays` sowie 2 bis 12 geordnete `steps`. Pro Vorlage und geplantem Datum entsteht idempotent höchstens ein Tageslauf. Dessen Fortschritt wird aus den unveränderlich kopierten Tageslaufschritten berechnet; spätere Vorlagenänderungen beeinflussen erst neu erzeugte Läufe.

### Schatzkiste und Sterne

- `GET /rewards` – persönliche Sternenguthaben, aktiver Belohnungskatalog, jüngstes Sternenbuch und `requests` (Wunschanfragen: Kinder nur eigene, Erwachsene alle; offen sowie in den letzten drei Tagen entschieden)
- `POST /rewards` – Admin oder Elternteil legt eine Belohnung an
- `DELETE /rewards/{uuid}` – Admin oder Elternteil entfernt eine Belohnung aus dem Katalog
- `POST /rewards/{uuid}/redeem` – Erwachsene für das in `memberId` gewählte Familienmitglied; ruft ein Kind den Endpunkt auf, entsteht wie bei `/requests` nur eine Anfrage
- `POST /rewards/{uuid}/requests` – nur Kinder: fragt den Wunsch bei den Eltern an, ohne Sterne abzuziehen (`201`)
- `POST /reward-requests/{uuid}/withdraw` – nur das anfragende Kind zieht eine offene Anfrage zurück
- `POST /reward-requests/{uuid}/approve` – Admin oder Elternteil genehmigt; bucht die Einlösung wie `redeem`
- `POST /reward-requests/{uuid}/decline` – Admin oder Elternteil lehnt ab, optional mit `reason` (höchstens 160 Zeichen)
- `POST /rewards/bonus` – Admin oder Elternteil vergibt mit `memberId`, `points` und `reason` Bonussterne

Guthaben werden nie als überschreibbarer Zähler gespeichert, sondern aus dem append-only `reward_ledger` berechnet. Ein Aufgabenabschluss kann durch die eindeutige Aufgaben-ID höchstens eine Gutschrift erzeugen. Einlösungen werden serverseitig atomar gegen den aktuellen Saldo geprüft und können ihn nicht unter null senken.

Wunschanfragen (`reward_requests`): Pro Kind und Wunsch ist höchstens eine Anfrage offen (`409 ALREADY_REQUESTED`). Offene Anfragen merken ihre Sterne vor; eine neue Anfrage braucht Saldo minus vorgemerkte Sterne (`409 INSUFFICIENT_POINTS`). Die Genehmigung prüft den Saldo erneut im selben Schreibvorgang, bucht einen `REDEEMED`-Eintrag im Sternenbuch und schließt die Anfrage; reicht der Saldo nicht mehr, antwortet sie mit `409 INSUFFICIENT_POINTS` und einer Meldung wie „Kim hat nur noch 3 Sterne – für „Kino“ braucht es 10.“ Erledigte Anfragen antworten mit `409 REQUEST_CLOSED`, ein inzwischen entfernter Wunsch bei der Genehmigung mit `409 REWARD_GONE`. Offene Anfragen erscheinen für Erwachsene zusätzlich als `WISH` in `GET /reminders`. Alle Schreibaufrufe liefern das aktualisierte Dashboard.

### Die Tafel

- `GET /board` – Karten, Magnete und Kinder einer Woche; optional `week` (ein Datum der Woche, `YYYY-MM-DD`) und `surface=wall` für den Wandmodus
- `POST /board/cards` – Admin oder Elternteil heftet eine oder mehrere Karten an
- `PUT /board/cards/{uuid}` – Admin oder Elternteil ändert Kinder, Wochentage, Sterne oder den Text eigener Karten
- `DELETE /board/cards/{uuid}` – Admin oder Elternteil nimmt eine Karte ab; gesetzte Magnete und Sterne bleiben
- `POST /board/marks` – setzt mit `cardId`, `memberId` und `date` einen Magneten und schreibt die Sterne gut
- `DELETE /board/marks/{card}/{member}/{date}` – nimmt einen Magneten samt Sternen wieder ab
- `PUT /board/magnet` – wählt die Magnetform eines Kindes; jede Form gibt es nur einmal (`409 MAGNET_TAKEN`)

Kinder setzen nur eigene Magnete und nur für heute, Erwachsene für alle Kinder in der laufenden Woche, nie im Voraus (`409 DAY_CLOSED`). Magnete auf Regel-Karten (`kind: RULE`) setzen nur Erwachsene. Pro Karte, Kind und Tag gibt es höchstens einen Magneten; Magnet und Sternenbuch-Eintrag entstehen in derselben Transaktion. Sind die Sterne schon eingelöst, bleibt der Magnet hängen (`409 STARS_SPENT`). Vertrauliche Karten liefert die API nur an Erwachsene und das betroffene Kind, mit `surface=wall` an niemanden.

### Der Wochenplaner

Nur Admin und Elternteil, Kinder erhalten `403`. Ein Magnet ist immer ein Termin oder eine Aufgabe, es gibt keine zweite Ablage.

- `GET /planner/week` – Magnete, Bänder, „Wer ist wo?“ und eigene Magnete einer Woche; optional `start` (ein Datum der Woche) und `surface=wall`, dann sind Überraschungen und private Termine verdeckt
- `GET /planner/weather` – Tageswerte für die laufende Woche, leer ohne Wetterort
- `POST /planner/magnets` – heftet an: `title`, `icon`, `group`, `date`, `dayPart` oder `time`, `memberIds`, `weekly`, `surprise`, `asTask`
- `PUT /planner/magnets/{uuid}` – ändert einen Magneten; `from` nennt bei Serien den angetippten Tag
- `PUT /planner/magnets/{uuid}/day` – hängt um (`from`, `date`, `dayPart`). Bei Serien wandert nur dieser eine Tag
- `DELETE /planner/magnets/{uuid}/{date}` – nimmt ab; mit `scope=always` endet eine Serie ab diesem Tag
- `PUT /planner/places` – „Wer ist wo?“: `memberId`, `date`, `place` (`null` = frei), mit `weekly` und `weekdays` für jede Woche
- `POST /planner/own-magnets`, `DELETE /planner/own-magnets/{uuid}` – eigene Magnete im Kasten

Schreibende Aufrufe antworten mit `204`.

### Heimkino

Nur die beiden festgelegten Erwachsenen haben Zugriff, alle anderen erhalten `403`. Gibt es genau ein oder zwei Erwachsene, sind sie automatisch dabei; bei mehr legt ein Admin die zwei fest.

- `GET /cinema` – beide Personen, Abos und alle Titel mit Dringlichkeit, Noten und Folgenstand
- `GET /cinema/search?q=…`, `GET /cinema/preview/{kind}/{sourceId}` – Suche und Vorschau bei TMDB; `kind` ist `movie` oder `series`
- `GET /cinema/images/{size}/{file}` – Plakate und Szenenbilder über den eigenen Server
- `POST /cinema/titles`, `GET /cinema/titles/{uuid}`, `DELETE /cinema/titles/{uuid}` – eintragen, Details lesen, entfernen
- `PUT /cinema/titles/{uuid}/wish`, `PUT /cinema/order` – eigene Dringlichkeit (1–5) und eigene Reihenfolge
- `PUT /cinema/titles/{uuid}/status`, `PUT /cinema/titles/{uuid}/progress` – Merkliste, läuft, gesehen und nächste Folge
- `PUT /cinema/titles/{uuid}/rating`, `POST /cinema/titles/{uuid}/uncover` – eigene Note (1–10) und Aufdecken
- `POST /cinema/titles/{uuid}/comments`, `DELETE /cinema/comments/{uuid}` – Kommentare; löschen nur eigene
- `GET`, `POST`, `DELETE /cinema/night`, `POST /cinema/night/votes` – Kinoabend: Stand, Start, Ende und Stimme
- `GET /cinema/providers`, `PUT /cinema/subscriptions` – Streaming-Dienste und eure Abos
- `POST /cinema/refresh` – frischt ältere Angaben auf
- `PUT`, `DELETE /cinema/source` und `PUT /cinema/members` – nur Admin: TMDB-Zugang und die beiden Personen

Noten der anderen Person liefert die API erst, wenn beide bewertet haben. Stimmen im Kinoabend bleiben geheim, nur ein gemeinsamer Treffer wird sichtbar. Der TMDB-Zugang wird verschlüsselt gespeichert und nie ausgeliefert.

### Einkaufslisten

- `GET /shopping-lists` – alle gemeinsamen Listen samt aktiven und abgehakten Artikeln
- `POST /shopping-lists` – Admin oder Elternteil legt eine Liste mit Name, Symbol und Farbe an
- `DELETE /shopping-lists/{uuid}` – Admin oder Elternteil entfernt eine Liste samt Artikeln
- `POST /shopping-lists/{uuid}/items` – jedes angemeldete Profil ergänzt einen Artikel
- `POST /shopping-lists/{uuid}/clear-checked` – Admin oder Elternteil entfernt alle abgehakten Artikel
- `PUT /shopping-items/{uuid}` – jedes angemeldete Profil bearbeitet einen offenen Artikel
- `POST /shopping-items/{uuid}/toggle` – jedes angemeldete Profil hakt einen Artikel ab oder öffnet ihn erneut
- `DELETE /shopping-items/{uuid}` – jedes angemeldete Profil entfernt einen Artikel

Ein gescannter Artikel trägt `product` mit `code`, `brand`, `amount`, `photoId` und `source` (`family` oder `openfoodfacts`), sonst ist das Feld `null`.

### Scanner „Leer? Piep!“

- `GET /scanner` – wer gerade scannt (`live`, zwei Minuten lang), was oft leer geht (`frequent`) und der letzte Probe-Scan der vergangenen Stunde (`testedAt`)
- `POST /scans` – Strichcode mit `code`, `listId` und `mode`: `add` schreibt auf, `check` hakt ab, `tap` ist ein angetipptes Produkt ohne Scan
- `DELETE /scans/{uuid}` – nimmt einen Scan zurück und stellt die alte Menge wieder her
- `PUT /products/{code}` – Name und Ladenbereich, wie die Familie das Produkt nennt; Unbekanntes benennt jedes Profil, Gemerktes ändern nur Erwachsene
- `GET`, `POST /products/{code}/photo` – eigenes Foto als Multipart-Feld `photo`; ohne eigenes Foto kommt das Bild aus Open Food Facts über den eigenen Server
- `DELETE /products/{code}` – vergisst ein Produkt (Admin oder Elternteil)

`result` ist `added`, `raised` (stand schon drauf, Menge erhöht), `checked`, `missing` (steht nicht auf der Liste), `unknown` (bitte benennen) oder `test` (Probe-Code). Gültig sind EAN-13, EAN-8 und UPC-A mit richtiger Prüfziffer, sonst antwortet die API mit `422 INVALID_CODE`. Beim ersten Scan fragt der Server den Code bei Open Food Facts ab und merkt sich die Antwort. Übertragen wird nur der Code, Kamerabilder verlassen das Handy nicht.

Artikel unterstützen `name`, optionale `quantity` und `note`, `isUrgent` sowie einen festen Ladenbereich in `category`. Die API protokolliert, wer einen Artikel ergänzt beziehungsweise abgehakt hat. Gelöschte Datensätze werden weich gelöscht und nicht mehr ausgeliefert.

### Flexible Listen

- `GET /lists` – für das aktuelle Profil sichtbare Listen samt Punkten
- `POST /lists` – Liste mit Name, Beschreibung, Symbol, Farbe und Sichtbarkeit anlegen
- `PUT /lists/{uuid}` – eigene oder als Erwachsener verwaltbare gemeinsame Liste bearbeiten
- `DELETE /lists/{uuid}` – verwaltbare Liste samt Punkten weich löschen
- `POST /lists/{uuid}/items` – sichtbarer Liste einen Punkt hinzufügen
- `POST /lists/{uuid}/clear-completed` – erledigte Punkte einer sichtbaren Liste entfernen
- `PUT /list-items/{uuid}` – offenen Punkt, Notiz und Verantwortlichkeit bearbeiten
- `POST /list-items/{uuid}/toggle` – Punkt abschließen oder wieder öffnen
- `DELETE /list-items/{uuid}` – Punkt entfernen

`visibility` akzeptiert `FAMILY`, `ADULTS` oder `PRIVATE`. Private Listen werden ausschließlich dem Ersteller ausgeliefert. Erwachsenenlisten sind nur für Admin- und Elternprofile sichtbar. Die optionale `assignedToMemberId` muss auf ein aktives Familienprofil zeigen.

### Essensplan und Lieblingsgerichte

- `GET /meal-planner?from={datum}&to={datum}` – Wochenplan und alle aktiven Lieblingsgerichte; maximal 31 Tage
- `POST /meal-recipes` – Admin oder Elternteil legt ein Gericht mit Zutaten an
- `PUT /meal-recipes/{uuid}` – Admin oder Elternteil bearbeitet Stammdaten, Zutaten und Zubereitung vollständig
- `DELETE /meal-recipes/{uuid}` – Admin oder Elternteil entfernt ein Lieblingsgericht samt Foto
- `GET /meal-recipes/{uuid}/photo` – geschützte Auslieferung des Rezeptfotos für angemeldete Profile
- `POST /meal-recipes/{uuid}/photo` – Admin oder Elternteil lädt ein JPG-, PNG- oder WebP-Foto bis 8 MB als Multipart-Feld `photo` hoch; ersetzt das bisherige
- `DELETE /meal-recipes/{uuid}/photo` – Admin oder Elternteil entfernt das Foto
- `POST /meal-recipes/{uuid}/add-to-shopping` – jedes Profil überträgt alle Zutaten in `listId`
- `POST /meal-plan` – Admin oder Elternteil belegt oder ersetzt einen Slot
- `DELETE /meal-plan/{uuid}` – Admin oder Elternteil entfernt einen Planeintrag

#### Rezept-Magnet

- `POST /recipe-magnet/preview` – liest ein Rezept aus `url` oder eingefügtem `text` und liefert Titel, Portionen, Zeit, Schritte und Zutaten nach Ladenbereich, ohne etwas zu speichern; kennt die Familie den Link schon, kommt nur `existingRecipeId`
- `GET /recipe-magnet/photos/{token}` – Foto der Vorschau
- `POST /recipe-magnet/recipes` – übernimmt die Vorschau als Lieblingsgericht samt Foto und Link zur Quelle

Alle drei stehen Erwachsenen offen. `422 RECIPE_SITE_CLOSED` heißt, dass die Seite keine Abfrage zulässt, `422 RECIPE_NOT_FOUND`, dass dort kein Rezept steht. In beiden Fällen hilft der Weg über `text`. Adressen im Heimnetz ruft der Server nicht ab.

#### „Was essen wir?“

- `GET /meal-poll` – laufende Runde mit Karten, eigenen Stimmen, Fortschritt je Person und Ergebnis, sonst `null`
- `POST /meal-poll` – Admin oder Elternteil startet eine Runde für `date`, `mealType` und optional `listId`
- `POST /meal-poll/votes` – eigene Stimme mit `recipeId` und `wants`; fremde Stimmen bleiben geheim
- `POST /meal-poll/count` – Admin oder Elternteil zählt vorzeitig aus
- `POST /meal-poll/winner` – Admin oder Elternteil entscheidet bei Gleichstand
- `DELETE /meal-poll` – Admin oder Elternteil beendet die Runde

Der Sieger kommt in den Essensplan, seine Zutaten auf `listId`. Ein belegter Platz im Plan wird nicht überschrieben. Zu Mittag und Abend stehen keine Nachspeisen, Getränke, Frühstücks- oder Backrezepte zur Wahl. Wer noch nicht abgestimmt hat, bekommt `MEAL_POLL` in `GET /reminders`.

Ein Planeintrag enthält `date`, `mealType` (`BREAKFAST`, `LUNCH`, `DINNER`), optional `recipeId`, andernfalls einen freien `title`, sowie eine optionale `note`. Pro Datum und Mahlzeit existiert höchstens ein aktiver Slot. Rezepte enthalten `servings`, eine Rezeptkategorie, geordnete `instructions` und strukturierte Zutaten mit `name`, `quantity` und derselben `category` wie Einkaufsartikel. Die Einkaufsübernahme akzeptiert `listId` und `servings`, skaliert führende Zahlen, Brüche und Spannen wie „3–4 Stück“ und läuft vollständig in einer SQLite-Transaktion.

### Schule

- `GET /school-board?from={datum}&to={datum}` – Wochenstundenplan sowie Hausaufgaben und Tests im Zeitraum; maximal 62 Tage
- `POST /school-lessons` – Admin oder Elternteil trägt eine wiederkehrende Unterrichtsstunde ein
- `PUT /school-lessons/{uuid}` – Admin oder Elternteil bearbeitet eine Unterrichtsstunde
- `DELETE /school-lessons/{uuid}` – Admin oder Elternteil entfernt eine Unterrichtsstunde weich
- `POST /school-items` – Erwachsene für jedes Profil, Kinder ausschließlich für sich selbst
- `PUT /school-items/{uuid}` – Erwachsene für jedes Profil, Kinder ausschließlich für sich selbst
- `POST /school-items/{uuid}/toggle` – einen eigenen beziehungsweise von Erwachsenen verwaltbaren Eintrag abschließen oder wieder öffnen
- `DELETE /school-items/{uuid}` – Erwachsene für jedes Profil, Kinder ausschließlich für sich selbst

Unterrichtsstunden enthalten `memberId`, `subject`, `weekday` (1–7), `startsAt`, `endsAt`, optional `room` und `teacher` sowie eine freigegebene `color`. Schuleinträge verwenden `itemType` (`HOMEWORK` oder `TEST`), `subject`, `title`, optional `description` und `dueDate`. Überfällige offene Einträge bleiben unabhängig vom gewählten Startdatum sichtbar.

### Haushalt

- `GET /household-chores` – aktiver Haushaltsplan und die zwölf jüngsten Erledigungen
- `POST /household-chores` – Admin oder Elternteil legt eine Haushaltsaufgabe an
- `PUT /household-chores/{uuid}` – Admin oder Elternteil bearbeitet und reaktiviert eine Aufgabe
- `POST /household-chores/{uuid}/complete` – Erwachsene für jede Aufgabe; Kinder nur für die eigene Zuständigkeit
- `DELETE /household-chores/{uuid}` – Admin oder Elternteil entfernt eine Aufgabe weich

Eine Aufgabe enthält `title`, optional `description`, `category` (`CLEANING`, `TRASH`, `PLANTS`, `LAUNDRY`, `PETS`, `OTHER`), `assignedMemberId`, `recurrence` (`ONCE`, `DAILY`, `WEEKLY`, `BIWEEKLY`, `MONTHLY`) und `nextDueDate`. Der Abschluss erzeugt einen unveränderlichen Historieneintrag mit planmäßigem Datum und ausführender Person. Wiederkehrende Aufgaben werden atomar weitergeschoben; bei überfälligen Aufgaben beginnt der nächste Zyklus frühestens am Abschlusstag.

### Familienziele

- `GET /family-goals` – aktive Ziele, jüngste Abschlüsse und Beitragsjournal für alle angemeldeten Profile
- `POST /family-goals` – Admin oder Elternteil legt ein Ziel an
- `PUT /family-goals/{uuid}` – Admin oder Elternteil bearbeitet ein aktives Ziel
- `POST /family-goals/{uuid}/contribute` – jedes angemeldete Profil trägt einen Fortschrittsschritt bei
- `DELETE /family-goals/{uuid}` – Admin oder Elternteil entfernt ein Ziel weich

Ein Ziel enthält `title`, optional `description`, `icon`, `color`, `targetValue` (2–100) und optional `dueDate`. Ein Beitrag akzeptiert `amount` (1–10) und optional `note`. Der Server begrenzt den letzten Beitrag atomar auf den noch fehlenden Wert, setzt den Abschlusszeitpunkt exakt einmal und bewahrt das Beitragsjournal. Höchstens sechs Ziele können gleichzeitig aktiv sein.

### Wandmodus und Präsentation

- `GET /wall-presentation` – Gruß, Wetter, Vorschau und Fotoliste für angemeldete Profile
- `GET /wall-photos/{uuid}` – geschützte Bildauslieferung für angemeldete Profile
- `GET /admin/wall-presentation` – Präsentationseinstellungen ohne Wetterabruf; nur Admin
- `PUT /admin/wall-presentation` – Gruß und Wetterort speichern; nur Admin mit CSRF
- `POST /admin/wall-photos` – ein JPG-, PNG- oder WebP-Foto als Multipart-Feld `photo` hochladen; nur Admin mit CSRF
- `DELETE /admin/wall-photos/{uuid}` – ein Präsentationsfoto entfernen; nur Admin mit CSRF

Der Settings-Request akzeptiert `greeting`, `weatherEnabled` und `weatherLocation`. Bei aktiviertem Wetter löst der Server Ort oder Postleitzahl über Open-Meteo auf und speichert die Koordinaten. Pro Installation sind acht Fotos mit jeweils höchstens 8 MB erlaubt. Dateien liegen unter `storage/wall-photos`, sind nicht direkt öffentlich und werden ausschließlich über den authentifizierten API-Endpunkt ausgeliefert.

### Kalender

- `GET /calendars` – aktive gemeinsame und persönliche Kalender für alle angemeldeten Rollen
- `GET /calendar-events?from={iso}&to={iso}` – überlappende Termine im Zeitraum für alle angemeldeten Rollen; mit `surface=wall` sind Überraschungen verdeckt
- `POST /calendar-events` – Admin oder Elternteil
- `PUT /calendar-events/{uuid}` – Admin oder Elternteil
- `PUT`/`DELETE /calendar-events/{uuid}/skips/{date}` – lässt einen Tag einer Serie ausfallen oder holt ihn zurück
- `DELETE /calendar-events/{uuid}` – Admin oder Elternteil

Lokale Termine enthalten `source: "LOCAL"`, `editable: true` und `members` mit ID, Name und Farbe aller beteiligten Profile. Create und Update akzeptieren dafür `memberIds` mit einem bis zwölf aktiven Profil-IDs; ohne Angabe verwendet die API bei bestehenden Clients weiterhin Kalenderinhaber oder Ersteller. Für lokale Serien akzeptieren Create und Update `recurrenceFrequency` (`DAILY`, `WEEKLY`, `MONTHLY`, `YEARLY`), `recurrenceInterval` (1–12) und optional `recurrenceUntil` (`YYYY-MM-DD`). Wöchentliche Serien nehmen zusätzlich `recurrenceWeekdays` als eindeutige ISO-Wochentage von 1 (Montag) bis 7 (Sonntag) an; fehlt das Feld bei einem älteren Client, bleibt der Starttag der Serie maßgeblich. `reminderOffsets` akzeptiert eine eindeutige Auswahl aus `0`, `15`, `30`, `60`, `120` und `1440` Minuten; eine leere Liste deaktiviert FamilyHub-Erinnerungen. `boardSound` aktiviert den ruhigen Wandmodus-Ton nur bei vorhandenen Vorlaufzeiten. `isPrivate: true` markiert einen privaten Termin. Details (Titel, Beschreibung, Ort, Erinnerungen) erhält ausschließlich das Profil, das den Termin angelegt hat – auch Eltern und Admins sehen fremde private Termine nur maskiert: `title: "Privater Termin"`, `description`, `location` und `reminders` sind `null`, `editable: false` und `masked: true`; Zeitraum, Kalender, Serie, `createdBy` und `members` bleiben erhalten. Das gilt für jedes ausgelieferte Vorkommen einer Serie und für die Erinnerungsübersicht. `PUT` und `DELETE` auf einen fremden privaten Termin antworten mit `403 FORBIDDEN`. Private Termine abonnierter iCal-Kalender sieht nur das Profil, das die Quelle angelegt hat (`createdBy`); private Google-Termine haben keinen FamilyHub-Urheber, bleiben für alle maskiert und lassen sich nur direkt in Google ändern. Ausgelieferte Vorkommen tragen eine eindeutige `id` und die zugrunde liegende `seriesId`; Mutationen verwenden die Serien-ID. Virtuelle Geburtstage enthalten `source: "BIRTHDAY"`, `editable: false` und das zugehörige Profil. iCal- und Google-Termine liefern `members: []`; iCal-Termine sind nicht editierbar, bei Google richtet sich `editable` nach der gemeldeten Kalenderrolle und Erinnerungen bleiben beim jeweiligen Anbieter.

### Administration: Google-Kalender

### Administration: Ferien und Feiertage

- `GET /admin/holidays` – aktuelle Konfiguration, Synchronisationsstatus und nächste Einträge
- `POST /admin/holidays/preview` – Vorschau für Bundesland und gewählte Kalendertypen laden
- `PUT /admin/holidays` – Auswahl speichern und beide verwalteten Quellen synchronisieren
- `POST /admin/holidays/sync` – eingerichtete Quellen manuell aktualisieren
- `DELETE /admin/holidays` – verwaltete Quellen und deren lokalen Cache entfernen

Vorschau und Konfiguration akzeptieren `regionCode` sowie `includePublicHolidays` und `includeSchoolHolidays`. Die API ruft ausschließlich feste HTTPS-Endpunkte von OpenHolidays ab. Die Quellen sind read-only; bei einem Anbieterfehler bleibt der letzte erfolgreiche Cache erhalten.

Alle Endpunkte benötigen die Rolle `ADMIN`; Mutationen benötigen zusätzlich CSRF.

- `GET /admin/calendar-sources` – eingerichtete Quellen ohne geheime URL
- `POST /admin/calendar-sources` – Google-iCal-Quelle anlegen und sofort synchronisieren
- `PUT /admin/calendar-sources/{uuid}` – Name, Farbe, Aktivstatus oder geheime URL ändern
- `POST /admin/calendar-sources/{uuid}/sync` – Synchronisation manuell auslösen
- `DELETE /admin/calendar-sources/{uuid}` – Quelle und lokalen Termin-Cache entfernen

Create akzeptiert `name`, `url`, `color` und `isActive`. Update akzeptiert dieselben Felder; fehlt `url`, bleibt die gespeicherte Adresse erhalten. Zulässig sind ausschließlich direkte HTTPS-Adressen von `calendar.google.com` im iCal-Format. Neue oder ersetzte Adressen werden vor der Persistierung abgerufen und geparst. Bei einem Fehler bleibt eine bestehende Quelle unverändert; beim Anlegen entsteht kein unbrauchbarer Eintrag. Aktive Quellen werden bei Kalenderabfragen nach 30 Minuten automatisch aktualisiert. Die Integration ist read-only.

### Administration: direkte Google-Verbindung

Alle Admin-Endpunkte benötigen Rolle `ADMIN`; Mutationen zusätzlich CSRF.

- `GET /admin/google-calendar` – Konfigurations-, Verbindungs- und Kalenderstatus ohne Geheimnisse
- `PUT /admin/google-calendar/config` – OAuth-Client-ID und Client-Secret verschlüsselt speichern
- `POST /admin/google-calendar/authorize` – kurzlebige Google-Autorisierungsadresse erzeugen
- `POST /admin/google-calendar/verify` – Token, aktive Quellen, Schreibrechte und Synchronisation ohne Testtermin prüfen
- `PUT /admin/google-calendar/sources/{uuid}` – einen Google-Kalender am Board aktivieren oder deaktivieren
- `POST /admin/google-calendar/sources/{uuid}/sync` – aktiven Google-Kalender synchronisieren
- `DELETE /admin/google-calendar` – Token widerrufen und lokalen Google-Cache entfernen
- `GET /google-calendar/oauth/callback` – öffentlicher OAuth-Callback mit serverseitiger State-Prüfung

Die Konfiguration akzeptiert `clientId` und `clientSecret`. Der Browser erhält danach nur einen gekürzten Client-ID-Hinweis, die exakt zu registrierende Callback-URL und neutrale Statusdaten. Der Callback tauscht den Autorisierungscode serverseitig gegen Token, importiert die Kalenderliste und aktiviert den primären Kalender. Schreibzugriffe auf `/calendar-events` werden anhand der Kalender-ID entweder lokal oder über die Google Calendar API ausgeführt.

`from`, `to`, `startsAt` und `endsAt` sind ISO-8601-Zeitpunkte. Schreibzugriffe akzeptieren `calendarId`, `title`, optional `description`, `location` und `memberIds` sowie `startsAt`, `endsAt`, `allDay` und `isPrivate`. Das Ende muss nach dem Beginn liegen. Ein Abfragezeitraum ist auf 370 Tage begrenzt. Personen- und Kalenderfilter werden im Frontend auf dem bereits geladenen Zeitraum kombiniert und erzeugen keine zusätzlichen API-Anfragen.

### Administration: Web Push

Alle Admin-Endpunkte benötigen Rolle `ADMIN`; die Mutation zusätzlich CSRF.

- `GET /admin/push` – Gerätezahl, öffentlicher VAPID-Schlüssel und geheime Scheduler-URL anzeigen
- `POST /admin/push/dispatch` – fällige Hinweise sofort prüfen und versenden
- `GET /push/dispatch?token={secret}` – token-geschützter Scheduler-Endpunkt für einen Hosting-Cronjob

### Mobile Companion

- `POST /auth/invitations` – als Erwachsener einen zehn Minuten gültigen Einmallink für ein aktives Profil erzeugen; für Admin-Profile nur als Admin
- `GET /auth/invitations/{token}` – minimale Profilvorschau eines gültigen Einmallinks abrufen
- `POST /auth/invitations/{token}/redeem` – Einmallink einlösen und das aktuelle Gerät anmelden
- `GET /admin/devices` – aktive und widerrufene Gerätesitzungen auflisten, samt lesbarem Browsernamen (`browser`) „Angemeldet bleiben“ (`remembered`) und eigenem Symbol (`startKey`)
- `DELETE /admin/devices/{uuid}` – eine fremde Gerätesitzung widerrufen, samt „Angemeldet bleiben“ und Fingerabdruck

Freigabeschlüssel werden nie im Klartext gespeichert. Ein neuer Link ersetzt offene Links desselben Profils, läuft nach zehn Minuten ab und ist nach erfolgreicher Einlösung verbraucht.

Der Scheduler liefert nur Versandzähler zurück. Er gruppiert fällige Hinweise pro Profil, versendet ausschließlich relevante Dringlichkeiten, verhindert Doppelsendungen und gibt keine Familieninhalte in seiner Antwort aus. Für den geschlossenen-Browser-Betrieb sollte ihn ein vertrauenswürdiger Cronjob ungefähr alle fünf Minuten aufrufen.

### Administration: Sicherungen und Familienarchiv

Alle Endpunkte benötigen die Rolle `ADMIN`; schreibende Requests zusätzlich CSRF.

- `GET /admin/archive/download` – vollständiges `.familyhub`-Archiv als Download erzeugen
- `POST /admin/archive/restore-upload` – Multipart-Feld `archive` nach Bestätigung `ARCHIV WIEDERHERSTELLEN` prüfen und zur Aktivierung vormerken
- `GET /admin/media-backup` – Anzahl und Größe der Albumfotos und Videos, herunterladbare Teile sowie fehlende Dateien
- `GET /admin/media-backup/parts/{from}/{to}` – einen Teil als ZIP herunterladen; `from` und `to` stammen aus der Übersicht
- `POST /admin/media-backup/uploads` – Einspielen beginnen; liefert `id` und die passende `chunkSize`
- `POST /admin/media-backup/uploads/{id}/chunks` – Multipart-Felder `chunk` und `offset`; dasselbe Stück darf wiederholt werden
- `POST /admin/media-backup/uploads/{id}/finish` – Teil prüfen und fehlende Dateien ergänzen
- `GET /admin/backups` – lokale SQLite-Schnappschüsse und Pending-Status auflisten
- `POST /admin/backups` – neuen SQLite-Schnappschuss erzeugen
- `GET /admin/backups/{id}/download` – einzelnen SQLite-Schnappschuss herunterladen
- `POST /admin/backups/{id}/restore` – lokalen Schnappschuss nach Bestätigung wiederherstellen
- `POST /admin/backups/restore-upload` – hochgeladene `.sqlite`-Datei prüfen und wiederherstellen

Das Komplettarchiv akzeptiert höchstens 256 MB und ausschließlich die freigegebenen Pfade für Manifest, Datenbank, Wandfotos, Rezeptfotos und Schlüssel. Vor dem Vormerken prüft der Server jede SHA-256-Prüfsumme, die SQLite-Integrität, notwendige FamilyHub-Tabellen und die tatsächlichen Bildtypen. Die Aktivierung erfolgt vor dem Öffnen der nächsten Datenbankverbindung mit automatischem Datenbank-Backup und Rückrollschutz.

Albumfotos und Videos werden getrennt in ZIP-Teilen bis etwa 128 MB gesichert; eine größere Einzeldatei bekommt einen eigenen Teil. Jeder Teil enthält ein `manifest.json` mit Größe und SHA-256-Prüfsumme je Datei. Beim Einspielen übernimmt der Server nur Dateien, die in der aktuellen Datenbank zu einem nicht gelöschten Album gehören, und erst nach bestandener Prüfung. Vollständig vorhandene Dateien überschreibt er nie. Die Antwort zählt `installed`, `present`, `different` und `unknown`, nennt beschädigte Dateien unter `damaged` und die Zahl der weiterhin fehlenden Dateien unter `missingCount`.

## Einmalige Einrichtung

`POST /setup` erzeugt Haushalt, Personen und Kalender. Beispiel:

```json
{
  "householdName": "Familie Beispiel",
  "locale": "de-DE",
  "timezone": "Europe/Berlin",
  "members": [
    {
      "name": "Alex",
      "role": "ADMIN",
      "color": "#345B48",
      "password": "mindestens-acht-zeichen"
    },
    {
      "name": "Kim",
      "role": "CHILD",
      "color": "#5E7FAF",
      "pin": "1234"
    }
  ]
}
```

## Regeln für neue Endpunkte

- Controller behandeln HTTP, Services Fachlogik und Repositories PDO-Zugriffe.
- Ausschließlich vorbereitete Statements verwenden.
- Öffentliche Ressourcen verwenden UUIDs statt interner SQLite-IDs.
- Rechte serverseitig erzwingen; ausgeblendete Buttons sind kein Zugriffsschutz.
- Schreibende Session-Endpunkte immer mit CSRF-Prüfung versehen.
- Keine PHP-Fehler, Secrets oder internen Pfade ausgeben.
