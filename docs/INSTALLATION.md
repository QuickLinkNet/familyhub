# Installation und Betrieb

## 1. Voraussetzungen

Für die lokale Frontend-Entwicklung:

- Node.js 20 oder neuer
- npm 10 oder neuer
- eine erreichbare, live bereitgestellte API

Für das Hosting:

- PHP 8.0 oder neuer
- PHP-Erweiterungen `pdo_sqlite`, `mbstring`, `fileinfo`, `zip`, `openssl` und `curl`
- empfohlen: `gd` mit WebP und `exif` für schnelle Vorschaubilder im Familienalbum (ohne sie lädt das Album die Originale)
- Apache mit `mod_rewrite`; mit `mod_headers` sendet FamilyHub zusätzlich HSTS
- HTTPS: Aufrufe über HTTP werden auf HTTPS umgeleitet (Seiten mit 301, API mit 308). Ausgenommen sind `localhost`, private IP-Adressen und Namen wie `familyhub.local`, damit eine Installation im eigenen Netz ohne Zertifikat weiter funktioniert. Hinter einem Proxy zählt `X-Forwarded-Proto: https`.
- Anrufe und Scanner brauchen HTTPS, weil Browser Mikrofon und Kamera sonst sperren. Setzt der Server selbst `Permissions-Policy`, ersetzt die mitgelieferte `.htaccess` sie mit `mod_headers`.
- Schreibrechte für `storage/database`, `storage/backups` und `storage/logs`
- FTP oder FTPS für das mitgelieferte Deployment

## 2. Installationspaket beziehen

Die [aktuelle GitHub-Release](https://github.com/QuickLinkNet/familyhub/releases/latest) stellt zwei Dateien bereit:

- `familyhub-<version>.zip` – vollständiges Installationspaket aus Frontend, PHP-API und geschützter Storage-Struktur
- `familyhub-<version>.zip.sha256` – SHA-256-Prüfsumme zur Integritätskontrolle

Prüfe die heruntergeladene Datei vor dem Entpacken, beispielsweise mit `sha256sum familyhub-<version>.zip`. Der Inhalt des Ordners `familyhub/` kann anschließend direkt in ein leeres Webverzeichnis mit PHP 8.0+ geladen werden. Beim ersten Aufruf führt `/setup` durch die Einrichtung.

### Alternativ aus dem Repository bauen

```bash
npm install
copy .env.local.example .env.local
```

In `.env.local`:

```dotenv
VITE_API_BASE_URL=/api/v1
VITE_DEV_API_ORIGIN=https://example.org
VITE_DEV_API_PREFIX=/apps/familyhub
```

Der Vite-Server leitet `/api/v1` ausschließlich an diese Live-API weiter. Dadurch funktionieren sichere Sessions unter `localhost`, ohne einen lokalen PHP-Server zu starten.

## 3. Zielpfad für FTP/FTPS konfigurieren

```bash
copy .env.deploy.example .env.deploy
```

Pflichtfelder:

- `FTP_HOST`, `FTP_USER`, `FTP_PASSWORD`
- `FTP_PORT` und `FTP_SECURE`
- `REMOTE_BASE_DIR` entsprechend dem Zielordner des eigenen Hostings, beispielsweise `/familyhub`

`PUBLIC_APP_URL` ist optional und dient ausschließlich einer lesbaren Abschlussmeldung nach dem Upload.

`.env.deploy` wird durch Git ignoriert. Zugangsdaten dürfen nie committed werden.

Der Standard-Basispfad des Frontends ist `/` und eignet sich für eine eigene (Sub-)Domain, deren Document Root direkt auf den FamilyHub-Ordner zeigt. Installationen in einem Unterpfad können ihn in einer lokalen `.env.production` ändern:

```dotenv
VITE_BASE_PATH=/apps/familyhub/
```

Für eine eigene Subdomain wie `https://familie.example.org/` lautet die Produktionskonfiguration entsprechend:

```dotenv
VITE_BASE_PATH=/
```

Nach aktivem DNS und SSL außerdem `PUBLIC_APP_URL=https://familie.example.org/` setzen und – falls Google OAuth genutzt wird – die im Admin-Assistenten angezeigte Callback-URL zusätzlich im Google-Projekt freigeben. SQLite und `storage/` bleiben im bestehenden FamilyHub-Ordner; es ist keine zweite Installation erforderlich.

## 4. Bauen und deployen

```bash
npm run deploy
```

Dabei werden nacheinander:

1. TypeScript und Vite gebaut,
2. PWA-Dateien generiert,
3. Frontend und PHP-API in `deploy/` zusammengeführt,
4. der PHP-Code mit `npm run check:php` auf Kompatibilität mit PHP 8.0 geprüft (bricht bei neuerer Syntax ab; braucht ein lokales PHP, Pfad notfalls über `PHP_BINARY`),
5. der konfigurierte Remote-Pfad bei Bedarf angelegt,
6. alle Dateien per FTP/FTPS übertragen,
7. bei gesetzter `PUBLIC_APP_URL` die Route `/api/v1/health` abgefragt; antwortet sie nicht korrekt, endet der Deploy mit Fehler.

Der Deploy überschreibt Programmdateien, löscht aber keine vorhandene SQLite-Datenbank, Backups oder Logs.

Der Zielpfad ist nicht an einen Hostinganbieter gebunden. Relative Pfade, das Server-Stammverzeichnis und Pfade mit `..` werden aus Sicherheitsgründen abgelehnt. Wer kein FTP oder FTPS verwendet, kann nach `npm run build` stattdessen den erzeugten Ordner `deploy/` mit dem eigenen Hostingwerkzeug übertragen.

## 5. Einmalige Einrichtung

Die erste API-Anfrage legt Storage, SQLite-Datenbank und ausstehende Migrationen an. Öffne anschließend die Anwendung. Solange kein Haushalt existiert, leitet sie automatisch nach `/setup` weiter.

Der Assistent erzeugt in einer Transaktion:

- einen Haushalt mit Sprache und Zeitzone,
- mindestens einen Admin oder ein Elternteil,
- bis zu zwölf Familienmitglieder,
- einen gemeinsamen Familienkalender,
- einen persönlichen Kalender pro Familienmitglied.

Erwachsenenpasswörter benötigen mindestens acht Zeichen. Kinder-PINs sind optional und bestehen aus vier bis acht Ziffern. Es werden ausschließlich Passwort-Hashes gespeichert.

Die Einrichtung lässt sich über die öffentliche Oberfläche nur einmal abschließen. Anschließend erscheint die Profilauswahl: Erwachsene melden sich mit ihrem Passwort an, Kinder mit ihrer optionalen PIN. Lege vorher ein Backup an, wenn du eine bestehende Installation ersetzen willst.

## 6. Betrieb prüfen

- Anwendung: `https://familie.example.org/`
- Health: `https://familie.example.org/api/v1/health`
- Setup-Status: `https://familie.example.org/api/v1/setup/status`

Eine erfolgreiche Health-Antwort meldet HTTP 200 und `database: "ok"`. Geschützte Fachendpunkte antworten ohne Anmeldung mit HTTP 401. Für die Entwicklung hält der Vite-Proxy Browser und Session auf `localhost:5173`, während alle API-Aufrufe an das konfigurierte Live-System gehen.

## 7. Updates

```bash
git pull
npm install
npm run deploy
```

Neue Migrationen werden beim nächsten API-Aufruf automatisch einmalig angewendet. Vor Migrationen legt die API ein SQLite-Backup an und behält standardmäßig die letzten 14 Sicherungen.

Im Adminbereich steht das **portable Familienarchiv** für Serverumzug und Notfallkopie bereit. Die Datei mit Endung `.familyhub` enthält eine konsistente SQLite-Kopie, aktive Wand- und Rezeptfotos und vorhandene Verbindungsschlüssel. Ein Manifest dokumentiert alle enthaltenen Dateien mit SHA-256-Prüfsummen. Da das Archiv vertrauliche Familien- und Zugangsdaten enthält, muss es wie ein wichtiges Passwort sicher aufbewahrt werden.

Beim Einspielen prüft FamilyHub Dateipfade, Größen, Prüfsummen, SQLite-Integrität und Bildtypen. Erst danach wird die Wiederherstellung für den nächsten Request vorgemerkt. Der aktuelle Datenbankstand wird automatisch gesichert; Datenbank, Fotos und Schlüssel werden gemeinsam mit Rückrollschutz aktiviert. Zur Bestätigung ist die Texteingabe `ARCHIV WIEDERHERSTELLEN` erforderlich.

Albumfotos und Videos stehen nicht im Archiv. Sie werden im selben Bereich unter **Albumfotos und Videos** in ZIP-Teilen heruntergeladen. Nach einem Umzug zuerst das Archiv einspielen und dann alle Teile auswählen; FamilyHub ergänzt fehlende Dateien, prüft jede Prüfsumme und nennt, was noch fehlt. Während des Vorgangs braucht der Server kurz freien Speicher in der Größe eines Teils.

Die darunterliegende **Datensicherung** bleibt als technisches Werkzeug für lokale SQLite-Schnappschüsse erhalten. Sie enthält weder Fotodateien noch Schlüssel und eignet sich deshalb nicht allein für einen Serverumzug. Für diesen Restore gilt weiterhin die Bestätigung `WIEDERHERSTELLEN`.

Web-Push-Erinnerungen werden pro Gerät und Familienprofil über die Erinnerungsglocke im Kopfbereich aktiviert. Der Browser fragt einmalig nach Erlaubnis und FamilyHub sendet anschließend eine verschlüsselte Testnachricht. Auf iPhone und iPad funktioniert Web Push nur mit einer zum Home-Bildschirm hinzugefügten PWA; Desktop-Browser und Android können die Freigabe direkt erteilen. Die Einstellung lässt sich auf demselben Gerät jederzeit wieder ausschalten.

Lokale Termine können im Kalender mehrere Vorlaufzeiten erhalten. Der optionale ruhige Signalton wird nur im geöffneten Wandmodus, außerhalb der persönlichen Ruhezeit und je Erinnerungsstufe höchstens einmal abgespielt. Abhängig vom Browser ist zuvor eine Interaktion mit dem Board nötig, damit Audio freigegeben ist. Erinnerungen externer Google- oder iCal-Termine bleiben beim jeweiligen Kalenderanbieter.

Damit zeitabhängige Erinnerungen auch ohne offenen Browser ausgelöst werden, zeigt die Administration eine geheime Scheduler-URL. Trage sie im Hosting-Kundenmenü als URL-Cronjob mit einem Intervall von fünf Minuten ein. Ein manueller Durchlauf über **Jetzt prüfen** testet dieselbe Verarbeitung. Die URL enthält einen zufälligen 256-Bit-Schlüssel und muss wie ein Passwort behandelt werden. Sie darf weder in Git noch in öffentliche Monitoring-Dienste eingetragen werden.

FamilyHub erzeugt das VAPID-Schlüsselpaar selbstständig. Push-Endpunkte, Browser-Schlüssel und der private VAPID-Schlüssel werden verschlüsselt gespeichert. Die eigentliche Nachricht ist zusätzlich für den jeweiligen Browser Ende-zu-Ende verschlüsselt. Ein Serverumzug über das portable Familienarchiv übernimmt Datenbank und Anwendungsschlüssel gemeinsam, sodass vorhandene Push-Konfigurationen erhalten bleiben.

### Anrufe von unterwegs

Im selben WLAN klappen Anrufe ohne Einrichtung. Damit sich Geräte auch im Mobilfunknetz finden, braucht FamilyHub einen Vermittler (TURN). Unterstützt wird Cloudflare Realtime:

1. Im [Cloudflare-Dashboard](https://dash.cloudflare.com/?to=/:account/realtime/turn) unter **Realtime → TURN Server** einen Schlüssel erstellen. Eine App unter „Serverless SFU“ passt nicht.
2. Schlüssel-ID und Geheimnis unter **Administration → Anrufe** eintragen. Das Geheimnis zeigt Cloudflare nur einmal.

FamilyHub prüft den Schlüssel, speichert ihn verschlüsselt und gibt an die Geräte nur kurzlebige Zugänge weiter. Preise und Freimenge stehen in der [Cloudflare-Dokumentation](https://developers.cloudflare.com/realtime/pricing/). Der Server muss `rtc.live.cloudflare.com` über HTTPS erreichen und braucht die PHP-Erweiterung `curl`.

**Kostensperre:** Cloudflare verlangt unter Umständen eine Zahlungsart und bietet für TURN keine eigene Kostengrenze, nur Warnungen per E-Mail. Deshalb begrenzt FamilyHub selbst: Jeder Zugang wird vor der Ausgabe mit 2 GB je Stunde bis zu seinem Ablauf gebucht, viel mehr als die App braucht. Nach dem Auflegen wird er widerrufen, dann zählt nur die Zeit bis dahin. Würden in 31 Tagen mehr als 900 GB zusammenkommen, gibt es keine Zugänge mehr, bis wieder etwas frei wird. Das gilt nur für diese FamilyHub-Installation. Den Schlüssel deshalb nirgends sonst benutzen, im selben Konto kein weiteres Realtime-Produkt verwenden und nach dem Einspielen einer älteren Sicherung bedenken, dass der Verbrauch seitdem nicht mitzählt.

### Automatischer Wandmodus

Über **Familienboard einrichten** im Profilmenü werden Installation und Display-Verhalten des aktuellen Geräts gemeinsam konfiguriert. Der Assistent erkennt, ob FamilyHub bereits im App-Modus läuft, bietet die native PWA-Installation an oder zeigt eine zum Browser passende manuelle Anleitung.

### Ein Familienhandy verbinden

Ein Erwachsener öffnet **Familie → Handy verbinden**, wählt das gewünschte Profil und scannt den QR-Code mit dem neuen Gerät. Der Freigabelink ist zehn Minuten gültig, nur einmal verwendbar und meldet ausschließlich das ausgewählte Profil an. Anschließend führt FamilyHub direkt durch App-Installation und Push-Test. Administratoren können verlorene oder nicht mehr verwendete Geräte unter **Administration → Verbundene Geräte** abmelden.

Nach der gewählten Ruhezeit kann FamilyHub selbstständig zur Familienanzeige wechseln. Ein großer Button führt mit einem Tipp zurück an die zuvor geöffnete Stelle. Unterstützte Browser können den Bildschirm im Wandmodus über die Screen Wake Lock API eingeschaltet halten. Wird diese Freigabe blockiert oder nach einem Tabwechsel beendet, zeigt der Wandmodus den tatsächlichen Zustand und bietet eine erneute bewusste Aktivierung an.

Die gesamte Konfiguration wird nur in diesem Browser gespeichert und ist deshalb besonders für ein festes Küchen- oder Flurdisplay geeignet. Offene Dialoge und aktive Eingaben unterbrechen die Automatik; den Browser-Vollbildmodus muss eine Person aus Sicherheitsgründen einmal bewusst antippen. Systemeinstellungen für Helligkeit und Energieverwaltung können Browserfunktionen weiterhin überstimmen.

Optional kann im selben Assistenten eine tägliche Betriebszeit festgelegt werden. Außerhalb dieses Fensters reduziert FamilyHub die Anzeige auf eine dunkle Uhr, gibt den Screen Wake Lock frei und schont damit Display und Stromverbrauch. Zum Beginn der Betriebszeit kehrt das geöffnete Board automatisch zur Tagesansicht zurück. Bei Bedarf lässt sich die Tagesansicht nachts für 30 Minuten einblenden; der gespeicherte Zeitplan bleibt dabei unverändert. Eine installierte PWA oder Browserseite muss für automatische Übergänge geöffnet bleiben.

## 8. Optional: Google-Termine direkt bearbeiten

Der iCal-Link benötigt keine weitere Infrastruktur und bleibt die empfohlene read-only Grundeinstellung. Für Erstellen, Bearbeiten und Löschen direkt in FamilyHub öffnet ein Admin unter `/admin` den Assistenten „Google direkt verbinden“.

Einmalig erforderlich; der Assistent verlinkt jeden genannten Google-Bereich direkt und stellt alle längeren Werte kopierbar bereit:

1. in der Google Cloud Console ein Projekt auswählen oder erstellen,
2. die Google Calendar API aktivieren,
3. unter „Google Auth Platform → Branding“ App-Name und Supportkontakt eintragen,
4. unter „Zielgruppe“ bei privaten Google-Konten „Extern“ wählen und im Testmodus die Familienkonten als Testnutzer eintragen,
5. unter „Data Access“ die im Assistenten angezeigten beiden Kalenderberechtigungen hinzufügen,
6. eine OAuth-Client-ID vom Typ „Webanwendung“ erstellen,
7. die im FamilyHub-Assistenten angezeigte Callback-URL exakt als autorisierte Weiterleitungs-URI eintragen,
8. Client-ID und Secret in FamilyHub speichern und „Mit Google anmelden“ wählen.

Im Google-Testmodus können Refresh-Tokens nach sieben Tagen ablaufen. Für dauerhaften Betrieb den Zustimmungsbildschirm in den Produktionsstatus versetzen und Googles Hinweise für sensible Kalenderberechtigungen beachten. Self-Hoster verwenden ihren eigenen OAuth-Client; das Repository enthält keine Betreiber-Secrets. Optional kann der Webserver die kanonische Anwendungsadresse über `FAMILYHUB_PUBLIC_URL=https://example.org/apps/familyhub` vorgeben. Ohne Variable erkennt FamilyHub sie aus der HTTPS-Anfrage.

Nach der Verbindung fasst **Verbindung prüfen** den tatsächlichen Betriebszustand zusammen: gültige Google-Anmeldung, Anzahl aktiver Kalender, mindestens ein beschreibbarer Kalender und erfolgreiche Live-Synchronisierung. Der Test liest und aktualisiert ausschließlich den lokalen Kalendercache; er erstellt keinen Termin bei Google.
