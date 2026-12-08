# Familienalbum / Erinnerungen

Das Erinnerungsmodul ordnet Fotos und Videos einem Familien-Event zu. Es ist für eine kuratierte Familienablage gedacht, nicht als vollständiger Handy-Backup-Dienst.

Die Galerie bietet eine Lightbox mit Vor-/Zurück-Navigation, Tastatursteuerung und Wischgeste. Fotos und Videos lassen sich getrennt filtern. Erwachsene Familienprofile können ein Bild als Titelbild setzen; es wird auf der Eventkarte und im Albumkopf verwendet. Wird das Titelbild gelöscht, fällt FamilyHub automatisch auf die neutrale Darstellung zurück.

## Sicherheitsmodell

- Alle Event- und Medien-Endpunkte verlangen eine aktive FamilyHub-Sitzung.
- Events anlegen, bearbeiten und löschen dürfen nur Admins und Elternprofile.
- Medien werden unter `storage/memories/` mit zufälligen Dateinamen gespeichert. Der Ordner liegt hinter der bestehenden Storage-Sperre und wird nur über die autorisierte API ausgeliefert.
- Dateityp wird serverseitig über Fileinfo geprüft; Originaldateinamen werden nicht als Pfad verwendet.
- Beim Löschen werden Metadaten und gespeicherte Dateien entfernt.

## Speicherstrategie

Originaldateien bleiben unverändert erhalten. Die erste Version lädt sie nur bei Bedarf in der Galerie; Vorschaubilder, adaptive Größen und blockweise Uploads sind der nächste Performance-Slice. So entsteht kein Qualitätsverlust und die Galerie kann später ohne Datenmigration optimiert werden.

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

Die Datenbankmigrationen sind `031_memories.sql` und `032_memory_covers.sql`. Laufzeitdateien und Testbilder gehören nicht ins Repository.

## Bewusste Grenzen der ersten Version

Serverseitiges Video-Transcoding, Gesichtserkennung, öffentliche Freigabelinks und eine Offline-Upload-Warteschlange sind bewusst noch nicht enthalten. Sie werden erst nach dem stabilen Upload- und Galerie-Slice ergänzt.
