# FamilyHub für Android und Fire OS

Eine dünne Hülle um FamilyHub. Alles, was man sieht, kommt weiter vom eigenen Server: eine neue Version der Seite ist
sofort in der App, ohne Installation. Die Hülle macht nur, was ein Browser nicht kann.

Stand: fertige Probe, noch nicht im Einsatz. FamilyHub im Browser braucht sie nicht. Eine App für iPhone und iPad gibt es
nicht, dort läuft FamilyHub vom Home-Bildschirm.

| Aufgabe | Wo |
| --- | --- |
| Eigenes Fenster ohne Adresszeile, fremde Links im Browser | `MainActivity`, `web/` |
| Mikrofon, Kamera und Fotos mit eigener Erlaubnis | `web/PermissionDesk`, `web/FileDesk` |
| Klingeln bei geschlossener App und gesperrtem Gerät | `calls/CallWatchService`, `calls/CallNotices` |
| Gespräch und Musik laufen im Hintergrund weiter | `calls/CallWatchService`, `web/PageRest` |
| Nach dem Anruf ist der Sperrbildschirm wieder zu | `calls/LockScreenPass` |
| Neue Hülle vom eigenen Server | `update/` |

## Wie es klingelt

Die Hülle fragt den Server alle sechs Sekunden, ob jemand anruft, mit der Anmeldung aus dem Fenster. Kein Google- oder
Amazon-Dienst ist dazwischen, deshalb geht es auch auf Fire-Tablets. Dafür bleibt das Gerät etwas wacher, Android zeigt
das mit „Bereit für Anrufe“ an. In der Ruhezeit aus dem Profil bleibt es still. Ohne Anmeldung schläft die Hülle.

## Bauen

Nötig sind JDK 17 und das Android-SDK 34.

1. `local.properties.example` nach `local.properties` kopieren und die eigene Adresse eintragen. Die Datei bleibt lokal.
2. Im Ordner `android`: `./gradlew assembleDebug testDebugUnitTest lintDebug`

Die Probe heißt „FamilyHub Probe“ und liegt neben der späteren App. Sie ist zum Testen da: Ein Computer am Kabel kann
hineinsehen. Für den Alltag gibt es später eine unterschriebene Fassung.

## Über Kabel installieren

Auf dem Gerät die Entwickleroptionen öffnen, USB-Debugging einschalten und den Computer zulassen. Dann:

```bash
npm run android:install                              # zeigt nur, was angeschlossen ist
npm run android:install -- --go                      # installiert im Elternprofil
npm run android:install -- --go --children           # auch in den Kinderprofilen
npm run android:install -- --go --updates            # darf sich danach selbst aktualisieren
npm run android:install -- --remove                  # entfernt die App wieder
```

Danach USB-Debugging wieder ausschalten.

Findet das Script unter Windows kein Gerät, obwohl USB-Debugging an ist: am Gerät die USB-Meldung antippen und einen anderen
Modus wählen, zum Beispiel „Fotos übertragen (PTP)“. Windows liest die Verbindung dann neu ein.

Was danach zu prüfen ist, steht Punkt für Punkt in der [Abnahme](ABNAHME.md).

## Neue Hülle verteilen

Unter `/app/` auf dem Server liegen die APK und `android.json`:

```json
{ "code": 2, "file": "familyhub-2.apk", "sha256": "…" }
```

Ist `code` höher als die installierte Fassung, lädt die Hülle die Datei, prüft die Summe und spielt sie ein, sobald
niemand hinsieht. Android nimmt nur an, was mit demselben Schlüssel unterschrieben ist. Ab Android 12 geht das ohne
Nachfrage, wenn das Gerät es der App einmal erlaubt hat. Bis Android 11 kommt jedes Mal eine Meldung zum Bestätigen.

Schlüssel, Kennwörter, fertige APKs und die eigene Adresse gehören nicht ins Repository.
