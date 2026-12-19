# Familienalbum / Erinnerungen

Das Erinnerungsmodul ordnet Fotos und Videos einem Familien-Event zu. Es ist für eine kuratierte Familienablage gedacht, nicht als vollständiger Handy-Backup-Dienst.

Die Galerie bietet eine Lightbox mit Vor-/Zurück-Navigation, Tastatursteuerung und Wischgeste. Fotos und Videos lassen sich getrennt filtern. Erwachsene Familienprofile können ein Bild als Titelbild setzen; es wird auf der Eventkarte und im Albumkopf verwendet. Wird das Titelbild gelöscht, fällt FamilyHub automatisch auf die neutrale Darstellung zurück.

Erwachsene können ein Album als reinen Leselink freigeben. Links sind standardmäßig sieben Tage gültig, können unbegrenzt oder für 24 Stunden beziehungsweise 30 Tage angelegt werden, optional mit vier- bis achtstelliger PIN geschützt und jederzeit widerrufen werden. Der rohe Link wird aus Sicherheitsgründen nur beim Erstellen angezeigt. Angehörige benötigen keinen FamilyHub-Account und erhalten keinen Schreibzugriff.

Für Familien und Angehörige gibt es zusätzlich zentrale Familienalbum-Links. Ein Link kann alle aktuellen und zukünftig angelegten Erinnerungs-Events oder nur eine ausgewählte Gruppe von Alben enthalten; die Mediendaten eines Events werden erst beim Öffnen geladen. Freigaben lassen sich im Verwaltungsdialog bearbeiten, verlängern, mit einer neuen PIN versehen, erneut kopieren oder widerrufen. So genügt für Eltern und Großeltern ein dauerhaft verwaltbarer Link.

## Sicherung

Admins sichern alle nicht gelöschten Fotos und Videos unter **Administration → Datensicherung** in ZIP-Teilen. Das Komplettarchiv enthält nur die Alben selbst, nicht ihre Dateien. Beide zusammen stellen das Familienalbum auf einem leeren Server wieder her.

## Sicherheitsmodell

- Alle Event- und Medien-Endpunkte verlangen eine aktive FamilyHub-Sitzung.
- Events anlegen, bearbeiten und löschen dürfen nur Admins und Elternprofile.
- Medien werden unter `storage/memories/` mit zufälligen Dateinamen gespeichert. Der Ordner liegt hinter der bestehenden Storage-Sperre und wird nur über die autorisierte API ausgeliefert.
- Dateityp wird serverseitig über Fileinfo geprüft; Originaldateinamen werden nicht als Pfad verwendet.
- Beim Löschen werden Metadaten, gespeicherte Dateien und Vorschaubilder entfernt.

## Speicherstrategie

Originaldateien bleiben unverändert erhalten. Für die Ansicht liefert der Server kleine WebP-Vorschaubilder:

- **480 px** (lange Seite) für Raster, Albumstapel, Bildstreifen und die Übersicht
- **1600 px** für Banner, Rückblick und Vollbild
- Das Vorschaubild entsteht beim ersten Abruf und liegt danach unter `storage/memory-previews/`, getrennt von den Originalen. Es ist weder in der Sicherung noch im Archiv und entsteht nach einer Wiederherstellung neu.
- Die Drehung aus der Kamera (EXIF) wird angewendet; Standort und Kameradaten kommen nicht ins Vorschaubild.
- Fehlt GD mit WebP, reicht der Speicher nicht oder schlägt das Verkleinern fehl, kommt das Original. Videos und GIFs bleiben immer Original.
- Wird das Original ersetzt, entsteht beim nächsten Abruf ein neues Vorschaubild. Keine Datenbankänderung.

Unterstützt werden JPEG, PNG, WebP, GIF sowie MP4, QuickTime und WebM. Bilder sind zunächst auf 25 MB, Videos auf 256 MB begrenzt. Die effektiven Grenzen des Hosters (`upload_max_filesize`, `post_max_size` und Laufzeit) müssen bei der Installation geprüft werden.

## API

- `GET /api/v1/memory-events`
- `GET /api/v1/memory-events/{id}`
- `POST /api/v1/memory-events`
- `PUT /api/v1/memory-events/{id}`
- `DELETE /api/v1/memory-events/{id}`
- `POST /api/v1/memory-events/{id}/media`
- `GET /api/v1/memory-media/{id}`
- `DELETE /api/v1/memory-media/{id}`
- `PUT /api/v1/memory-events/{id}/cover` – Titelbild setzen oder mit `{"mediaId": null}` entfernen
- `GET /api/v1/memory-events/{id}/shares` – Freigabelinks des Events für Erwachsene
- `POST /api/v1/memory-events/{id}/shares` – reinen Leselink mit `expiresIn` (`1d`, `7d`, `30d`, `never`) und optionaler `pin` anlegen
- `DELETE /api/v1/memory-events/{id}/shares/{shareId}` – Freigabelink widerrufen
- `GET /api/v1/memory-shares/{token}` – öffentliche Albumdaten laden
- `POST /api/v1/memory-shares/{token}/unlock` – PIN-geschützte Freigabe öffnen
- `GET /api/v1/memory-shares/{token}/media/{mediaId}` – freigegebene Mediendatei ausliefern
- `GET /api/v1/memory-album-shares` – zentrale Album-Links für Erwachsene verwalten
- `POST /api/v1/memory-album-shares` – zentralen Link mit `scope` (`ALL` oder `SELECTED`), `eventIds`, `expiresIn` und optionaler `pin` anlegen
- `PUT /api/v1/memory-album-shares/{shareId}` – Auswahl, Gültigkeit und PIN einer aktiven oder abgelaufenen (nicht widerrufenen) Freigabe ändern
- `DELETE /api/v1/memory-album-shares/{shareId}` – zentralen Link widerrufen
- `GET /api/v1/memory-album-shares/{token}` – öffentliche Übersicht aller freigegebenen Events laden
- `POST /api/v1/memory-album-shares/{token}/unlock` – PIN-geschützte zentrale Freigabe öffnen
- `GET /api/v1/memory-album-shares/{token}/events/{eventId}` – ein Event lazy laden
- `GET /api/v1/memory-album-shares/{token}/media/{mediaId}` – freigegebene zentrale Mediendatei ausliefern

Die Datenbankmigrationen sind `031_memories.sql`, `032_memory_covers.sql`, `033_memory_shares.sql`, `034_memory_album_shares.sql` und `035_memory_album_share_scopes.sql`. Laufzeitdateien und Testbilder gehören nicht ins Repository.

## Bewusste Grenzen der ersten Version

Serverseitiges Video-Transcoding, Gesichtserkennung, Schreibzugriff über Freigabelinks und eine Offline-Upload-Warteschlange sind bewusst noch nicht enthalten. Freigabelinks bleiben in dieser Version strikt lesend.
