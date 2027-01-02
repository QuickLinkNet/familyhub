# Changelog

Alle wesentlichen Änderungen werden hier dokumentiert. Das Projekt orientiert sich an [Keep a Changelog](https://keepachangelog.com/de/1.1.0/) und semantischer Versionierung.

## [0.68.0] - 2027-01-02

### Hinzugefügt

- Rücksitz-Quiz: 100 neue Fragen, jetzt 200. Neben Knobeleien auch Tiere, Weltall, Dinos, Länder und „Früher“
- Fünf Stufen nach Alter: ab 5, ab 7, ab 9, ab 12 („Harte Nuss“) und Erwachsene. Für 9-Jährige gibt es mit 50 Fragen den größten Stapel

### Geändert

- Alle bisherigen Fragen geprüft: 32 sitzen jetzt in einer passenderen Stufe, 20 sind klarer formuliert. Was sich ausrechnen lässt, rechnet ein Test nach
- Schon gespielte Fragen kommen erst wieder, wenn gut die Hälfte der Stufe durch ist, auch über mehrere Partien hinweg

## [0.67.0] - 2027-01-02

### Hinzugefügt

- „Unsere Woche“: der magnetische Wochenplaner vom Kühlschrank als zweite Seite der Tafel. Sieben Tage mit Vormittag, Nachmittag und Abend, darüber Wetter, Ferien und Geburtstage
- Magnetkasten mit 119 Bildmagneten in acht Farbgruppen, dazu eigene Magnete. Auf den Tag ziehen oder antippen, „Klack!“, hängt. Umhängen und Abnehmen mit „Rückgängig“
- Jeder Magnet ist ein echter Termin, Haushaltsmagnete werden Aufgaben. Was schon im Kalender steht, hängt von selbst im Planer und bekommt ein passendes Bild
- „Wer ist wo?“: Arbeit, Zuhause, Kita oder Urlaub je Person, auf Wunsch jede Woche. Der Schulschluss kommt aus dem Stundenplan
- Überraschungen: Kinder und der Wandbildschirm sehen nur „Überraschung“, Eltern den Inhalt
- Die Woche hängt auch am Wandbildschirm, dort nur zum Ansehen
- Kalender: Bei Serien lässt sich ein einzelner Tag ausfallen, ohne die ganze Serie zu löschen
- Vorerst nur für Erwachsene. Bei den Kindern ändert sich nichts

### Behoben

- Ganztägige Wochentermine lagen einen Tag zu spät, und wöchentliche Uhrzeiten verschoben sich nach der Zeitumstellung um eine Stunde. Serien rechnen jetzt in der Zeitzone des Haushalts

## [0.66.0] - 2026-12-31

### Geändert

- Windinsel Golf: Richtung und Stärke sind getrennt. Wischen nach links oder rechts zielt, langsam ganz fein und schnell weit herum. Wie stark geschlagen wird, stellen nur noch der Kraftbalken links und der Schläger ein, auch beim Putten
- Ein anderer Schläger behält die Kraft und trägt weiter oder kürzer, statt die Kraft nachzustellen
- Der Kraftbalken ist länger und springt beim Anfassen nicht mehr
- „Sicher“ und „Mutig“ stellen weiterhin alles mit einem Tipp ein. Wer auf die Bahn tippt, bekommt vom Tierchen einen kurzen Hinweis

## [0.65.0] - 2026-12-31

### Hinzugefügt

- Android-App als Probe unter `android/`: FamilyHub im eigenen Fenster ohne Browser. Mikrofon und Kamera fragt sie für sich selbst, es klingelt auch bei geschlossener App und gesperrtem Gerät, und Gespräche laufen im Hintergrund weiter
- `npm run android:install` bringt die App über das Kabel auf ein Gerät, auf Wunsch auch in Kinderprofile
- In der App nimmt „Annehmen“ in der Meldung den Anruf mit einem Tipp an, und die Geräteliste nennt sie „FamilyHub-App“
- Die App ist noch nicht im Einsatz. FamilyHub im Browser und auf dem Home-Bildschirm bleibt, wie es ist

## [0.64.1] - 2026-12-30

### Behoben

- Anrufe: Auf breiteren Handys lag der Knopf „Mikrofon und Kamera verwenden“ über dem Text. Er steht jetzt darunter
- Die Schritte für die Handy-Einstellungen sagen dazu, dass andere Seiten trotzdem einzeln fragen müssen

## [0.64.0] - 2026-12-30

### Hinzugefügt

- Zahlenfunken hat eine zweite Spielart: „Verliebte Zahlen“. Zielzahl von 5 bis 10 aussuchen, zwei Nachbarn finden, die sie ergeben, und alles darüber rutscht nach. Drei Feldgrößen bis 10 × 10, Herzen zum Sammeln für jede Zahl
- Jedes Feld lässt sich ganz leer räumen. Passt nichts mehr, wird von selbst gemischt
- Vorerst nur für Erwachsene. Kinder spielen Zahlenfunken wie bisher

### Geändert

- Ein Spielstand darf bis zu 40 Rekorde haben

## [0.63.1] - 2026-12-30

### Behoben

- Anrufen: „Erlauben“ tat nichts, wenn das Handy selbst dem Browser Mikrofon oder Kamera sperrt. Jetzt fragt der Knopf des Browsers, und „Klappt nicht?“ zeigt den Weg durch die Einstellungen des Handys
- Wer von dort zurückkommt, muss die Seite nicht neu laden

## [0.63.0] - 2026-12-30

### Hinzugefügt

- Kostensperre für Anrufe von unterwegs: FamilyHub bucht jeden Zugang zu Cloudflare mit dem höchsten möglichen Verbrauch und vermittelt ab 900 GB in 31 Tagen nicht mehr, bevor die Freimenge von 1.000 GB erreicht ist. Im WLAN klappen Anrufe weiter
- Administration → Anrufe zeigt, wie viel höchstens verbraucht ist

### Geändert

- Zugänge zum Vermittler gibt es nur noch für einen laufenden Anruf, erst beim Annehmen, höchstens für vier Stunden. Nach dem Auflegen werden sie widerrufen
- Lehnt Cloudflare den Schlüssel ab, sagt FamilyHub jetzt, ob die ID oder das Geheimnis nicht stimmt

## [0.62.0] - 2026-12-30

### Hinzugefügt

- Erwachsene erlauben Mikrofon und Kamera direkt in der App: Auch nach einem früheren „Nein“ fragt ein Knopf im Anruf und im Scanner noch einmal, danach geht es gleich weiter (Chrome ab Version 151). Unter „Anrufen“ fragt FamilyHub schon vor dem ersten Klingeln. Für Kinder bleibt alles wie bisher

### Behoben

- Ist Mikrofon oder Kamera gesperrt, nennt die installierte Android-App in älteren Browsern jetzt den richtigen Weg. Bisher zeigte sie auf eine Adresszeile, die es dort nicht gibt

## [0.61.0] - 2026-12-30

### Hinzugefügt

- Anrufen von App zu App mit Ton und Bild: Kinder tippen auf „Mein Tag“ auf Mama oder Papa, Erwachsene rufen unter „Anrufen“ oder von der Familienseite aus an, auch die Tablets der Kinder. Das Gespräch ist verschlüsselt und läuft zu Hause direkt zwischen den Geräten
- Anrufe von unterwegs: Mit einem eigenen Zugang zu Cloudflare (Administration → Anrufe) klappt es auch im Mobilfunknetz. Wechselt das Handy das Netz, sucht sich das Gespräch selbst einen neuen Weg
- Klingeln auf jeder Seite, auch im Spiel und im Wandmodus. Bei geschlossener App kommt eine Nachricht aufs Handy, in der Ruhezeit nicht
- Bild und Rufname je Person, damit Kinder „Mama“ sehen statt des Vornamens
- „Zuletzt“ zeigt verpasste Anrufe, ein Tipp ruft zurück

### Geändert

- Das eigene Frontend darf neben der Kamera auch das Mikrofon benutzen

## [0.60.1] - 2026-12-30

### Geändert

- Der Bereich „Erinnerungen“ heißt jetzt „Fotoalben“, im Menü, auf der Startseite und in der Hilfe. „Erinnerungen“ meint nur noch die Glocke

### Behoben

- Der Scanner bekommt die Kamera auch auf Servern, die sie für alle Seiten sperren

## [0.60.0] - 2026-12-30

### Hinzugefügt

- Windinsel Golf ohne Zielhilfe: Der Bogen zeigt den Schlag bei Windstille, auf dem Grün rollt die Linie gerade. Wind und Gefälle schätzt man selbst, dafür zählen Münzen für die Bahn und für Kunststücke doppelt. Jede Person stellt das für sich ein, vor der Runde oder mit dem fünften runden Knopf auf der Bahn
- Kunststücke bringen sofort Münzen, die durchs Bild zur eigenen Figur fliegen: langer Putt, Riesenputt, direkt eingelocht, zurück ins Loch, über Bande, aus dem Sand gerettet und haarscharf an der Fahne
- Familien-Bestenliste je Bahn, dazu der weiteste Schlag und der längste Putt. Wer jemand anderen von Platz eins verdrängt, bekommt Münzen
- Auf dem Grün laufen helle Punkte bergab und zeigen, wohin der Ball rollt
- Das Caddie-Tierchen sagt ohne Zielhilfe die Richtung an und nach dem Schlag, wie weit Wind oder Gefälle den Ball geschoben haben
- Vier neue Erfolge und eine Tagesaufgabe rund um Kunststücke und Spielen ohne Hilfe

### Geändert

- Der Windpfeil zeigt die Richtung so, wie man sie von der Figur aus sieht
- Im Hochformat stehen die runden Knöpfe in zwei Spalten am Rand, die Fahne bleibt frei

### Behoben

- Kurzer Hänger beim Wechsel zum nächsten Schlag: Der Rasen wurde vorbereitet und dann doch neu gerechnet

## [0.59.0] - 2026-12-29

### Hinzugefügt

- Windinsel Golf hat ein Caddie-Tierchen: Es läuft mit, gibt vor dem Schlag einen Tipp zu Wind, Lage oder Gefälle, flitzt zum Ball und jubelt oder leidet mit. Pieks, der Igel, gehört allen
- Vier weitere Tierchen im Laden: Krabbe, Fuchs, Pinguin und Drache
- Drei eigene Schwünge (Lässig, Donnerschlag, Wirbelwind) und vier Siegerposen (Verbeugung, Flieger, Disco, Luftgitarre) im Laden. Sie sehen nur anders aus, getroffen wird bei allen zur selben Zeit
- Grüßen in der Online-Runde: Winken, Lachen, Klatschen, Staunen oder Ärgern, auch wenn gerade andere dran sind
- Die Anprobe zeigt Schwünge und Siegerposen in Bewegung

### Geändert

- Der Laden zeigt alle Regale auf einen Blick, am Handy bleibt die Figur beim Blättern sichtbar

## [0.58.0] - 2026-12-29

### Hinzugefügt

- Windinsel Golf feiert perfekte Treffer: Zeitlupe, Lichtblitz und Jubelruf. Wer mehrmals hintereinander perfekt trifft, baut eine Serie auf und bekommt dafür Münzen
- Bei Spezialschlägen springt die eigene Figur groß ins Bild. Jeder Schlag hat seinen eigenen Schweif und Einschlag, der Tomahawk eine Druckwelle
- Vier neue Spezialschläge: Power-Drall springt auf dem Grün weit zurück, Kurve links und Kurve rechts fliegen im großen Bogen um Mühle und Bäume, der Eisschuss rutscht übers Wasser
- Zeitlupe, wenn der Ball knapp ans Loch rollt, und eine Wiederholung nach einem Hole-in-one
- Zwei neue Erfolge, „Goldener Lauf“ und „Eiskalt“, dazu eine Tagesaufgabe für zwei perfekte Treffer hintereinander

### Geändert

- Die Auswahl der Spezialschläge zeigt zu jedem Schlag ein Symbol und steht im Querformat in zwei Spalten

## [0.57.0] - 2026-12-29

### Hinzugefügt

- Windinsel Golf hat drei Bahnen: Riesenmühle (Par 3), Ballonküste (Par 5) und Mühlenbucht (Par 4), einzeln oder alle drei hintereinander. Mühlenflügel und Heißluftballons bewegen sich und lassen den Ball abprallen
- Turbo: Gute Treffer laden eine Leiste. Damit fliegt der Ball weiter oder als Tomahawk, Cobra oder Spike ganz anders, dafür wird die Trefferzone kleiner
- Profi-Schwung mit drei Tipps für Start, Kraft und Treffen. Umschalten geht jederzeit, der einfache Schwung bleibt
- „Nah ran“: ein Ball je Bahn, der näher an der Fahne gewinnt
- Vier Helfer für einzelne Schläge: Turbo-Saft, Windstille, Zielwasser und Glücksklee. Zum Start liegen je zwei im Beutel
- Münzen fürs Spielen, dazu drei Tagesaufgaben und zwölf Erfolge. Im Laden gibt es Hüte, Kleidung und Ballschweife mit Anprobe in 3D, die Mitspieler sehen sie in der Online-Runde
- Online-Runden gehen über mehrere Bahnen mit Zwischenstand

### Geändert

- Jede Bahn hat ihren eigenen Rekord, der bisherige gilt für die Mühlenbucht weiter
- Im Flug verschwindet die Ziellinie, damit der Ballschweif zu sehen ist
- Offene Golfrunden aus der alten Version werden beim Update beendet

## [0.56.0] - 2026-12-29

### Hinzugefügt

- Windinsel Golf: eine 3D-Bahn über die Bucht mit vier Figuren, Wind, Drall, Tag- und Abendstimmung. Der Rekord und die Figur gehören zum Profil
- Online-Runden für zwei bis vier Personen, jede am eigenen Gerät: Lobby mit offenen Spielen, Warteraum, Rangliste und „Nochmal“. Nach einem Netzausfall oder Neuladen geht es an derselben Stelle weiter
- Spiele zum Verdienen: Windinsel Golf ist für Kinder gesperrt, bis Eltern es unter „Familie → Spielstände“ freischalten. Erwachsene spielen sofort

### Geändert

- Alle Kacheln der Spielebibliothek nutzen denselben Baustein

## [0.55.0] - 2026-12-28

### Hinzugefügt

- Eigenes Symbol für Kinder: Nach der PIN am Tablet oder nach „Handy verbinden“ zeigt FamilyHub, wie das Kind sich ein Symbol mit seinem Namen auf den Startbildschirm legt. Es öffnet immer direkt das eigene Profil, ganz ohne PIN, auch wenn der Browser alles vergessen hat
- Die Geräteliste zeigt, welches Gerät so ein Symbol hat. Abmelden oder eine neue PIN macht es ungültig

### Geändert

- „Profil wechseln“ fragt bei Kindern vorher nach. Bisher meldete schon ein Tipp auf das eigene Bild ab

### Behoben

- Kinder-Navigation auf hochkant gehaltenen Tablets: Ziele am Rand waren abgeschnitten. Die Leiste zeigt jetzt so viele, wie bequem passen, der Rest steht unter „Mehr“
- „Mehr“ klappt über der Leiste auf und verdeckt sie nicht mehr
- Aufgaben auf schmalen Tablets: „Jetzt“ ragte in die nächste Tageszeit
- Neu geladene Spiele hießen im Browser-Tab „Seite nicht gefunden“

## [0.54.1] - 2026-12-28

### Hinzugefügt

- Verbundene Geräte zeigen, in welchem Browser FamilyHub dort läuft

## [0.54.0] - 2026-12-28

### Hinzugefügt

- Musik: Kinder spielen ihre eigenen Lieder selbst ab. Ein Plattenspieler mit Titelbild, großen Tasten, Sprung im Lied und „Immer wieder“, dazu die Liste mit ihren Liedern
- Die Musik läuft beim Blättern weiter. Eine kleine Leiste zeigt das Lied auf jeder Seite, Sperrbildschirm und Kopfhörer steuern mit. In Spielen macht sie Pause, beim Abmelden hört sie auf
- „Mein Tag“ beginnt mit „Meine Musik“: ein Tipp, und das erste Lied spielt
- Eltern laden mehrere Lieder auf einmal hoch (MP3, M4A oder WAV), etwa aus Suno, und legen fest, für welches Kind sie sind. Titel und Bild kommen aus der MP3

### Geändert

- Album und Musik nutzen dieselbe Ablage beim Hochladen
- „Mein Tag“ am PC: Zwischen 1200 und 1439 px Breite stehen die Karten in zwei Spalten, vorher überlappten sich Texte. Acht Menüpunkte und „Profil wechseln“ passen auch auf kleinere Bildschirme

## [0.53.1] - 2026-12-28

### Behoben

- Sternhafen, Wolkenwerft und Zahlenfunken: Der Spielstand gehört jetzt zum Profil und liegt auf dem Server. Vorher lag er nur im Browser des Geräts und ging mit den Browserdaten verloren. Auf jedem Gerät geht es am selben Level weiter
- Geschaffte Level und Rekorde können nur noch mehr werden, auch wenn ein anderes Gerät einen älteren Stand schickt. Ohne Netz geht das Spiel weiter, der Stand wird nachgereicht
- Vorhandene Stände auf einem Gerät werden beim nächsten Öffnen des Spiels übernommen

### Hinzugefügt

- Familie: Eltern sehen beim Kind unter „Spielstände“, wie weit es ist, und können fehlende Level nachtragen

## [0.53.0] - 2026-12-28

### Geändert

- Zahlenfunken spielt sich jetzt wie das klassische Zettelspiel: Zwei gleiche Zahlen oder zwei, die zusammen 10 ergeben, werden durchgestrichen. Paare gehen waagerecht, senkrecht, schräg, über Durchgestrichenes hinweg und vom Reihenende zum nächsten Reihenanfang
- Leere Reihen verschwinden. Passt nichts mehr, schreibt das Plus alle übrigen Zahlen noch einmal unten an, fünfmal pro Runde
- Punkte und Rekord: 1 für ein nahes Paar, 4 für ein weites, 10 für eine leere Reihe, 150 für das ganze Feld. Danach folgt die nächste Runde
- Drei Felder: Klein mit Zahlen bis 5 für die Jüngsten, Mittel mit sieben und Groß mit neun Spalten. Jedes merkt sich Spielstand und Rekord auf dem Gerät
- Jedes neue Feld lässt sich ohne Plus lösen

### Entfernt

- Zahlenfunken: die 30 Level mit Schieben und Laternen samt ihrem Fortschritt

## [0.52.1] - 2026-12-28

### Geändert

- Spiele: Wer beim Spielen danebentippt oder zurückwischt, landet nicht mehr sofort auf der Übersicht. Es erscheint „Weiterspielen?“ mit einem großen Knopf zurück ins Spiel. Wer ein Spiel nur kurz öffnet, kommt ohne Frage wieder heraus

## [0.52.0] - 2026-12-28

### Geändert

- Alle Seiten haben denselben schlanken Kopf: Titel links, Glocke und drei Punkte rechts, immer an derselben Stelle. Die zusätzliche Leiste darüber ist weg, am Handy bleiben so rund 70 Pixel mehr für den Inhalt
- Kalender, Essensplan und Schule nutzen dafür denselben Baustein wie alle anderen Seiten. Breite Werkzeuge wie Ansicht oder Woche stehen unter dem Titel, wenn es eng wird
- Seltene Aktionen stehen am Handy in den drei Punkten: „Geteilte Links“ unter Erinnerungen, „Handy verbinden“ unter Familie
- Kürzere Titel am Handy, damit sie in eine Zeile passen
- „Aufgaben“ zeigt jetzt auch die Glocke
- Anmeldung: zehn statt fünf Fehlversuche, danach zwei statt fünf Minuten Sperre

### Behoben

- Karten in „Schule“ füllen am Handy wieder die ganze Breite
- Grüne Karten in Quiz, Memory und Kalender sind im Abend- und Nachtmodus wieder lesbar

## [0.51.3] - 2026-12-28

### Geändert

- Sternhafen: höchstens zwei Tipps pro Runde. Die Glühbirne zeigt, wie viele noch da sind, danach ist sie aus. Neue Tipps gibt es erst mit „Level neu starten“. Die Anleitung in den ersten drei Leveln bleibt

## [0.51.2] - 2026-12-28

### Behoben

- „Heute“ und „Aufgaben“ hatten am Handy und Tablet kein Profilmenü, Abmelden ging dort nicht. Die drei Punkte stehen jetzt auch dort oben rechts, unter „Aufgaben“ zusammen mit den Routinen

### Geändert

- Das Profilmenü ist überall dasselbe (`ProfileMenu`), am Handy und Tablet jetzt auch mit Hilfe und Administration

## [0.51.1] - 2026-12-28

### Geändert

- Haustür am Handy: Der Name wird nicht mehr getippt. Unter „Ich bin …“ steht jedes Profil als kleiner runder Buchstabe, ein Tipp schreibt den Namen in den Satz. Der Pfeil am Namen wechselt das Profil
- „Lieber mit Passwort“ und „Aufschließen“ zeigen immer zuerst alle Profile, auch nach dem Abmelden. Das Handy merkt sich keinen Namen mehr, und „Zurück“ führt vom Passwort zur Auswahl
- Begrüßung an der Tür mit Vornamen statt mit vollem Namen

## [0.51.0] - 2026-12-28

### Hinzugefügt

- „Die Haustür“ (Spec 08, Abschnitt 9): neuer Login am Handy. Finger auf die Tür, sie geht auf, die Übersicht ist da. Keine Personenauswahl, keine Karten
- Mit Passwort oder PIN reicht ein Satz: „Ich bin Jonas, mein Passwort ist …“. Er bleibt über der Tastatur, und das Handy kann das gespeicherte Passwort vorschlagen
- „Angemeldet bleiben“ auf allen Geräten: ein widerrufbarer Geräteschlüssel, der ein Jahr ab der letzten Nutzung gilt (Migration `045_front_door.sql`)
- Fingerabdruck als Passkey, einzurichten nach der ersten Anmeldung, nach „Handy verbinden“ oder in den Einstellungen unter „Haustür“. Endpunkte unter `/auth/passkeys`
- Hilfe-Thema „Die Haustür“

### Geändert

- Ein neues Passwort oder eine neue PIN meldet alle anderen Geräte dieser Person ab
- Wer ein Gerät in der Geräteliste abmeldet, entfernt auch dessen Fingerabdruck. Abgemeldete Geräte mit Fingerabdruck bleiben sichtbar, bis man sie entfernt

## [0.50.2] - 2026-12-27

### Behoben

- Die untere Leiste am Handy hat wieder auf jeder Seite denselben Aufbau, auch im Querformat: Heute, Kalender, Plus in der Mitte, Aufgaben und Mehr. „Tafel“ steht am Handy unter „Mehr“. Am Tablet zeigt „Mehr“ nur noch, was nicht schon in der Leiste liegt

## [0.50.1] - 2026-12-26

### Behoben

- Etwa jede 130. Push-Nachricht scheiterte beim Verschlüsseln, weil OpenSSL führende Nullen im Schlüssel weglässt. Derselbe Fehler konnte das Anlegen der Push-Schlüssel abbrechen

## [0.50.0] - 2026-12-26

### Hinzugefügt

- „Geteilte Links“ (Spec 27, `/memories/links`): alle Familien- und Albumlinks an einem Ort, mit Fotostapel, Gültigkeit, PIN und „Zuletzt geöffnet“. Kopieren, ändern, beenden und abgelaufene Links unter derselben Adresse verlängern. Endpunkte `GET /memory-shares` und `PUT /memory-events/{uuid}/shares/{shareUuid}`
- Links für ein einzelnes Album lassen sich später erneut kopieren. Die Adresse liegt dafür verschlüsselt in der Datenbank, wie schon bei Familienlinks (Migration `044_memory_share_token.sql`)

### Geändert

- Die App sucht auch dann nach einer neuen Version, wenn sie aus dem Hintergrund zurückkommt, am Wandtablet stündlich. Sie lädt still neu, sobald es niemanden stört, spätestens beim nächsten Seitenwechsel

### Behoben

- Familienlinks mit einem inzwischen gelöschten Album ließen sich nicht mehr ändern

## [0.49.0] - 2026-12-26

### Behoben

- App-Symbol auf dem Handy: Das installierte FamilyHub hat jetzt echte PNG-Symbole (192/512), ein eigenes Vollflächen-Symbol für runde und eckige Android-Masken und ein `apple-touch-icon` fürs iPhone. Vorher nutzte das Manifest nur SVG mit „any maskable“, dadurch wurde das Logo auf Android abgeschnitten oder ersetzt. Manifest mit `id`, `lang`, `categories`; Benachrichtigungen nutzen das PNG-Symbol

### Hinzugefügt

- „Leer? Piep!“ (Spec 26): Strichcode mit dem Handy scannen, und das Produkt steht mit Bild auf der Einkaufsliste. Zweiter Modus zum Abhaken im Laden, Mengen und Rückgängig am Ende der Runde, Scannen ohne Netz mit späterem Nachtragen. Namen und Bilder kommen von Open Food Facts, Unbekanntes lernt FamilyHub mit Foto und Namen. Am großen Bildschirm steht, wer gerade scannt und was oft leer geht. Endpunkte `/scanner`, `/scans`, `/products`, Migration `043_products.sql`
- „Rezept-Magnet“ (Spec 25): Rezept-Link einfügen oder am Android-Handy an FamilyHub teilen, Foto, Zeit, Schritte und nach Ladenbereich sortierte Zutaten kommen von allein. Sperrt eine Seite, genügt der kopierte Text. Endpunkte unter `/recipe-magnet`, Migration `042_recipe_magnet.sql`
- „Was essen wir?“: Alle wischen am eigenen Gerät durch die Lieblingsgerichte, der Sieger kommt in den Essensplan und seine Zutaten auf die Einkaufsliste. Bei Gleichstand entscheiden die Eltern. Endpunkte unter `/meal-poll`
- Anleitung „In einer Minute startklar“ (`/help/startklar`) mit Probe-Code, der auf den echten Scan reagiert, und geprüften Rezeptseiten
- Alben ohne eigenes Titelbild zeigen ihre neuesten Fotos
- „Heimkino“ (Spec 24): gemeinsame Merkliste für Filme und Serien, nur für zwei Erwachsene. Titel eintippen, Plakat, Trailer, Handlung, Besetzung und Anbieter kommen von TMDB und JustWatch, die Quellen samt Logo stehen in der Hilfe. Dringlichkeit in Flammen, Top 10 je Person und gemeinsam, Filme und Serien getrennt. Dazu Folgenstand für Serien, verdeckte Noten mit Aufdecken, Kommentare, Kinoabend zum Wischen mit Treffer und neutralem Kalendereintrag sowie ein Rückblick. Ohne Zugang zur Filmdatenbank lassen sich Titel von Hand eintragen
- Menügruppe „Freizeit“ mit Spielen und Heimkino; Hilfe und Administration stehen dafür im Profilmenü
- „Die Tafel“ (Spec 23 §12) ersetzt die Magnettafel am Kühlschrank: Wochenraster mit einem eigenen Magneten je Kind, Schildern mit Sternestand und nächstem Wunsch, „Klack!“ mit Rückgängig und einem großen Moment, wenn das Ziel erreicht ist. Dazu ein Kartenkasten mit 127 Karten in sieben Farbgruppen, eigene Karten, Starter-Set, Ziehen oder Antippen und eigene Tage je Kind. Regel-Karten („Darauf achten wir“) setzen nur Eltern, Abzüge gibt es nicht. Vertrauliche Karten sehen nur Eltern und das betroffene Kind, nie die Wand oder Geschwister. Ansichten für Desktop, Tablet, Handy und Wandmodus (`/board`, `/wall/board`), Karten von heute stehen auch in „Mein Tag“. Neue Endpunkte unter `/board`, Migration `040_family_board.sql`
- Rücksitz-Quiz: 100 neue Fragen in vier getrennten Schwierigkeitsstufen, mit Logik, Rechenwegen und Detektivfällen. Bei kniffligen und schweren Fragen lassen sich die Antworten nach dem Überlegen aufdecken. Bewertungen und gestrichene Fragen bleiben auf dem Spielgerät gespeichert.
- Zahlenfunken mit 30 Zahlenrätseln, Zählpunkten, Zehnerpaaren und einem Modus für zwei Personen am selben Gerät. Steine lassen sich auf freie Nachbarfelder schieben, und Funkenwege zünden Waldlaternen an. Eine Hand zeigt die ersten Züge auf dem Brett. Animierte Beispiele lassen sich jederzeit erneut abspielen.
- Wolkenwerft mit 18 Fallblock-Missionen, sichtbarer Landehilfe und wechselnden Zügen für zwei Personen am selben Gerät.
- Sternhafen: 60 Weltraum-Schieberätsel in einer illustrierten Spielzeug-Raumwerft mit Holzrakete, farbigen Rovern und nummerierter Levelroute. Animierte Starthilfe und visuelles Feedback beim Ziehen. Angefangene Rätsel werden einzeln gespeichert und sind direkt wählbar.
- Ballon-Bande: Werkstatt für 27 Quatschtier-Kombinationen und drei Spielplatz-Stationen mit eigenen Reaktionen pro Körperteil. Solo und zu zweit am selben Gerät spielbar, mit Soundeffekten ohne Stimmen. Die Ballonjagd bleibt im Spielmenü erreichbar.
- Ballon-Spaß als Ballonjagd mit drei Symbolrunden, zwei Tempostufen, Goldballons und Teamspiel für zwei Kinder am selben Gerät. Mit abschaltbaren Soundeffekten und ohne Sprachausgabe.
- Umfangreiches FamilyHub-Memory mit vier Kartensätzen, 12 bis 30 Karten, lokalem Mehrspieler für bis zu vier Personen, Zug- und Paarwertung, automatischem Fortsetzen und abschaltbaren Soundeffekten ohne Sprachausgabe.
- Zahlen-Safari „Kito und der Sternenbaum“: sechs illustrierte, vertonte Lernkapitel, Ziehen und Antippen, acht Spielsterne je Profil, Tier-Memory ab drei und Ballon-Spaß ab sechs Sternen, Safari-Finale. Neue Spieleübersicht und Kinder-Navigation. API `GET /games/safari`, `POST /games/safari/chapters/{chapter}/complete`, Migration `039_safari_progress.sql`.

- Wunschanfragen (Spec 22 §12 E2): Kinder lösen Wünsche nicht mehr direkt ein, sondern fragen an – im Wunschregal und mit „Wunsch anfragen“ im Sternenglas von „Mein Tag“. Erst wenn ein Elternteil oder Admin genehmigt, gehen die Sterne ab und die Einlösung steht im Sternenbuch; Ablehnen geht mit kurzer Begründung. Eltern sehen offene Anfragen oben in den Schätzen und im Erinnerungscenter, Kinder sehen „Angefragt ⏳“ und können zurückziehen. Neue Endpunkte `POST /rewards/{uuid}/requests` und `POST /reward-requests/{uuid}/withdraw|approve|decline`, Migration `038_reward_requests.sql`
- „Mein Tag“: Kinder (Rolle `CHILD`) sehen unter `/` eine eigene Startseite mit ihren Aufgaben und Routinen zum Abhaken (Toast „Super! +N Sterne“ mit Rückgängig, kleines Konfetti), eigenem Sternenglas mit nächstem Wunsch, Tagesplan mit maskierten privaten Elternterminen, Schule, Essen und Familienziel; ab 18 Uhr Abendmodus. Dazu ein Kinder-Menü (Heute, Aufgaben, Sterne, Schule, auf Desktop und Tablet Album) ohne Familie, Einstellungen und Administration. Eltern und Admins sehen weiter ihre Übersicht
- Albumfotos und Videos lassen sich in Teilen sichern und wieder einspielen, mit Prüfsumme je Datei, Größenangabe und Hinweis auf fehlende Dateien
- `npm run deploy` setzt einen abgebrochenen Upload an derselben Stelle fort und prüft danach alle Dateigrößen
- `npm run check:php` findet PHP-Syntax und Funktionen über PHP 8.0; `npm run deploy` bricht dann vor dem Upload ab und fragt nach dem Upload `/api/v1/health` ab
- Die Qualitätsprüfung auf GitHub testet die API zusätzlich mit PHP 8.0
- Aufrufe über HTTP werden auf HTTPS umgeleitet, dazu HSTS; `localhost` und Heimnetz-Adressen bleiben ohne Zertifikat erreichbar
- Familienalbum lädt kleine WebP-Vorschaubilder (480 und 1600 px) statt der Originale, auch in beiden öffentlichen Freigaben; Originale bleiben unverändert

### Entfernt

- die alten Designs „Klassisch“ und „Morgenruhe“ samt Umschalter in der Administration; Atelier ist das einzige Design

### Geändert

- Einkaufsliste: Jeder Artikel zeigt ein Bild, antippen öffnet das Bearbeiten samt Löschen, abgehakt wird rechts
- Admin-Profile und die Rolle „Admin“ verwaltet nur ein Admin; mindestens ein aktiver Admin bleibt immer bestehen
- die Ersteinrichtung verlangt einen Admin

### Behoben

- private Termine: Titel, Beschreibung, Ort und Erinnerungen gehen nur noch an das Profil, das den Termin angelegt hat. Alle anderen – auch Eltern und Admins – erhalten serverseitig nur „Termin von …“ mit Zeitraum, Kalender und Beteiligten und können ihn weder bearbeiten noch löschen (`403`). Gilt auch für Serien, Erinnerungen sowie abonnierte iCal- und Google-Termine
- fehlender Import der Foto-Klasse in `api/index.php`, der die API nach dem Update auf 0.48.0 blockierte; ein neuer Test prüft die Importe
- das Einspielen von Album-Teilen nutzte `ini_parse_quantity()`, das es erst ab PHP 8.2 gibt
- Mindestversion korrigiert: FamilyHub läuft ab PHP 8.0 (bisher stand 8.2 in der Dokumentation)

## [0.48.0] - 2026-12-17

### Hinzugefügt

- alle Seiten im Atelier-Design, von der Ersteinrichtung über geteilte Alben bis zur 404-Seite
- Rezeptansicht mit Foto, Portionsrechner und nummerierten Schritten
- Rezeptfotos: Hochladen, Ersetzen und Entfernen, enthalten in Sicherung und Archiv (Migration 037)
- Einheiten als Kachelmenü und automatische Zuordnung der Zutaten zum passenden Ladenbereich

### Geändert

- Spannen und Brüche wie „3–4 Stück“ oder „1/2 TL“ werden bei anderer Portionszahl richtig umgerechnet
- Passwort-Vorschläge am Login werden so weit unterdrückt, wie Browser und Passwort-Manager es zulassen
- die Farbe der Browserleiste folgt der gewählten Darstellung

### Qualität

- wiederverwendbarer visueller Acceptance-Agent mit Report-Fix-Recheck für responsive Layouts
- fluides Atelier-Shell-Layout ohne starre Inhaltsbreite, inklusive full-bleed Wandmodus

## [0.47.0] - 2026-12-10

### Hinzugefügt

- Atelier als neues Standard-Theme mit Papier-/Glasflächen, Light-, Dark- und Nachtmodus
- lokale Instrument-Serif-, Nunito-Sans- und Caveat-Schriften
- neue FamilyHub-Markenmarke und öffentliche Atelier-Design-Spezifikation
- responsive Markenintegration in Navigation und Anmeldung

## [0.46.0] - 2026-12-09

### Hinzugefügt

- zentrale Familienalbum-Links können auf ausgewählte Alben begrenzt werden
- Verwaltungsdialog zum Bearbeiten, Erweitern, PIN-Ändern, erneuten Kopieren und Widerrufen
- verschlüsselte Token-Aufbewahrung für das erneute Kopieren neu erstellter Links

## [0.45.0] - 2026-12-09

### Hinzugefügt

- zentraler Familienalbum-Link für alle aktuellen und zukünftigen Erinnerungs-Events
- separate Verwaltungsansicht zum Erstellen, Kopieren und Widerrufen zentraler Album-Links
- öffentliche Albumübersicht mit lazy geladenen Event-Galerien für schnelle Nutzung bei vielen Alben

## [0.44.0] - 2026-12-08

### Hinzugefügt

- sichere Album-Freigabelinks mit optionalem Ablaufdatum und PIN-Schutz
- read-only öffentliche Albumansicht mit derselben Lightbox und Foto-/Video-Filterung
- Widerruf, PIN-Fehlversuchssperre und geschützte Medienauslieferung pro Freigabe

## [0.43.0] - 2026-12-08

### Hinzugefügt

- klickbare Familienalbum-Galerie mit barrierearmer Lightbox, Tastatursteuerung und Wischgeste
- Foto-/Video-Filter mit Medienzählern
- auswählbare Titelbilder pro Erinnerungs-Event, sichtbar auf Karten und im Albumkopf
- serverseitig validierte Titelbild-Zuordnung mit automatischer Bereinigung beim Löschen

## [0.42.0] - 2026-12-08

### Hinzugefügt

- erstes Familienalbum-Modul mit geschützten Erinnerungs-Events
- responsive Event-Übersicht, Event-Detailansicht und mobile Upload-Auswahl für Fotos und Videos
- sichere Medienablage außerhalb der öffentlichen Webroot mit rollenbasiertem Zugriff
- neue SQLite-Migration und dokumentierte Erinnerungs-API

### Qualität

- Originaldateien bleiben unverändert erhalten; Uploads werden serverseitig typgeprüft und mit zufälligen Dateinamen gespeichert
- Events und Medien werden beim Löschen inklusive Laufzeitdateien bereinigt

## [0.41.0] - 2026-11-29

### Hinzugefügt

- globaler Sprunglink zum Hauptinhalt für Tastaturnutzung
- verständliche Seitentitel, Seitenwechsel-Ansage und Fokusübergabe im SPA-Routing
- öffentliche Dokumentation des Barrierefreiheitsstands und der Abnahmekriterien

### Verbessert

- semantische Header-, Hauptinhalt- und Navigations-Landmarks auf Desktop und Mobilgeräten
- sichtbare aktuelle Seite über `aria-current` sowie Statusansagen der Systembereitschaft
- konsistente H1-Hierarchie auf Fachseiten, Anmeldung, Einrichtung und Geräteverbindung
- zugängliche Namen für alle beim Audit gefundenen reinen Icon-Schaltflächen

### Qualität

- zentrale Light-, Dark- und Nachtfarben erfüllen in den geprüften Text-/Flächenkombinationen mindestens WCAG AA
- reduzierte Bewegung und der gut sichtbare zentrale Fokusring bleiben systemweit wirksam

## [0.40.3] - 2026-11-29

### Hinzugefügt

- automatische GitHub-Release-Pipeline für versionierte `v*`-Tags
- installationsfertiges Release-ZIP mit zugehöriger SHA-256-Prüfsumme
- sicher wiederholbare manuelle Veröffentlichung eines vorhandenen Tags

### Qualität

- Release-Tags, Frontend- und API-Version werden vor der Veröffentlichung abgeglichen
- Produktionsbuild, Deployment-Prüfung, PHP-Lint und Backend-Smoke-Tests laufen vor jedem Release

## [0.40.2] - 2026-11-29

### Hinzugefügt

- vollständiger Lizenztext der GNU Affero General Public License v3.0 only
- wiederverwendbarer Quellcode- und Lizenzhinweis in Anmeldung, Einrichtung und Hilfe

### Geändert

- FamilyHub wird als freie Software unter `AGPL-3.0-only` veröffentlicht
- das vollständige Deployment-Paket enthält die Lizenzdatei

## [0.40.1] - 2026-11-29

### Geändert

- kompaktere, semantische Oberflächenradien im zentralen Theme und im Wandmodus
- MUI-Radiusbasis korrigiert, damit numerische Komponentenradien nicht mehr übermäßig groß dargestellt werden

### Dokumentation

- GitHub-Präsentation mit klarer Produktpositionierung und aktuellem, anonymisiertem Hilfe-Einblick geschärft
- öffentliche Abnahmecheckliste für Produktwirkung, Datenschutz und Installationsweg ergänzt

## [0.40.0] - 2026-11-28

### Hinzugefügt

- zentrale, rollenbewusste Hilfe-Seite mit kompakten Anleitungen für Alltag und Administration
- jederzeit erreichbarer Hilfe-Einstieg im App-Kopf und in der Desktop-Navigation
- direkte Hilfelinks bei Google Kalender, Ferien, Push, verbundenen Geräten, Datensicherung und Familienarchiv

### Qualität

- statische, datensparsame Hilfe ohne Tracking, neue API oder zusätzliche Abhängigkeit
- responsive Themenkarten mit semantischer Überschriften- und Listenstruktur
- vorhandene Funktionen und Berechtigungen bleiben unverändert

## [0.39.0] - 2026-11-28

### Hinzugefügt

- geführter Ferien- und Feiertagsassistent mit Auswahl aller deutschen Bundesländer
- getrennt aktivierbare Schulferien und gesetzliche Feiertage mit Vorschau vor dem Speichern
- serverseitige Synchronisierung über die offene OpenHolidays-API mit lokalem, ausfallsicherem Termincache

### Qualität

- automatisch verwaltete Kalenderquellen bleiben von manuellen iCal-Quellen getrennt
- keine neue Frontend- oder PHP-Laufzeitabhängigkeit
- bestehende Kalenderdaten und echte Familiendaten werden durch Einrichtung und Vorschau nicht verändert

## [0.38.0] - 2026-11-21

### Hinzugefügt

- rollierende 5-Tage-Ansicht einschließlich Wochenenden
- visuelle Tages-Timeline mit Stundenraster, Ganztagsbereich und aktueller Uhrzeit
- responsive Ansichtssteuerung mit fünf Kalenderperspektiven

### Qualität

- frühe, späte, mehrtägige und überschneidende Termine bleiben vollständig erreichbar
- Timeline und 5-Tage-Ansicht lassen sich als profilbezogener Standard speichern
- bestehende Suche, Filter, Rechte und Terminbearbeitung werden unverändert wiederverwendet

## [0.37.0] - 2026-11-21

### Hinzugefügt

- sofortige Textsuche in den Terminen des sichtbaren Tages, der Woche oder des Monats
- Suche nach Titel, Ort, Beschreibung, Kalender und beteiligten Familienprofilen
- zugängliche Trefferanzeige und eigener Nulltreffer-Zustand

### Qualität

- Suchbegriff sowie Personen- und Kalenderfilter lassen sich kombinieren und gemeinsam zurücksetzen
- der temporäre Suchbegriff verändert den gespeicherten Kalenderstandard nicht
- keine zusätzliche API-Abfrage oder Laufzeitabhängigkeit

## [0.36.0] - 2026-11-21

### Hinzugefügt

- keine, eine oder mehrere Vorlaufzeiten pro lokalem Kalendertermin
- kompakte Schnellwahl von „zum Start“ bis „einen Tag vorher“
- optionaler ruhiger Signalton im Wandmodus, der persönliche Ruhezeiten respektiert

### Qualität

- bestehende lokale Termine behalten den bisherigen Standard von zwei Stunden Vorlauf
- Google-, iCal- und Geburtstagsereignisse erzeugen keine zusätzlichen FamilyHub-Terminerinnerungen
- jede Erinnerungsstufe besitzt eine eigene Zustellkennung und löst nicht wiederholt aus

## [0.35.0] - 2026-11-20

### Hinzugefügt

- frei kombinierbare Wochentage für wöchentliche lokale Kalendertermine
- Schnellwahl für Werktage, Wochenende und den Starttag einer Serie
- verständliche Rückmeldung für typische Rhythmen wie jedes zweite Wochenende

### Qualität

- bestehende Wochenserien ohne gespeicherte Wochentage verwenden weiterhin ihren ursprünglichen Starttag
- neue Wochentagsregeln werden serverseitig normalisiert und validiert
- fokussierter Smoke-Test deckt mehrtägige zweiwöchentliche Serien ab

## [0.34.0] - 2026-11-19

### Hinzugefügt

- profilbezogene Standardansicht für Tag, Woche oder Monat im Familienkalender
- aktuelle Personen- und Kalenderfilter können bewusst als persönlicher Standard gespeichert werden
- Kalenderabschnitt im vorhandenen Dialog „Ansicht & Ruhezeiten“

### Qualität

- bestehende Profile erhalten per Migration die Wochenansicht ohne aktive Filter
- Ansichten und Filterlisten werden serverseitig begrenzt und validiert
- temporäres Filtern löst keine stillen Schreibzugriffe aus

## [0.33.0] - 2026-11-19

### Hinzugefügt

- lokale Kalendertermine können einem oder mehreren aktiven Familienprofilen zugeordnet werden
- kombinierte Profilfarben, Profilbilder und Namen machen gemeinsame Termine sofort erkennbar
- schnelle, kombinierbare Personen- und Kalenderfilter für Tag, Woche und Monat
- Datenmigration mit sicherer Standardzuordnung für bereits vorhandene Termine

### Sicherheit und Qualität

- private Termine verbergen gegenüber Kinderprofilen auch ihre beteiligten Personen
- Google- und iCal-Termine bleiben ohne künstliche Profilzuordnung kompatibel
- fokussierter Repository-Smoke-Test für Erstellen, Ändern und Auslesen von Mehrpersonen-Terminen

## [0.32.0] - 2026-11-19

### Hinzugefügt

- profilbezogene Auswahl und Reihenfolge der Karten auf Übersicht und Wandmodus
- gemeinsamer Dialog „Ansicht & Ruhezeiten“ im Profilmenü
- individuelle, geräteübergreifend gespeicherte Benachrichtigungs-Ruhezeiten

### Geändert

- Browser- und serverseitige Web-Push-Zustellung pausieren während der persönlichen Ruhezeit
- der Wandmodus blendet den Familienradar während der Ruhezeit aus
- Profilwechsel trennen den persönlichen Einstellungscache konsequent

### Geprüft

- fokussierter Preferences-Smoke-Test für Defaults, Speicherung, Validierung und Ruhefenster über Mitternacht
- Production-Typecheck, PHP-Lint, Build und responsive Browser-Abnahme

## [0.31.0] - 2026-11-19

### Hinzugefügt

- vollständige Rezeptpflege mit Portionen, Kategorien und geordneten Zubereitungsschritten
- Bearbeitung vorhandener Lieblingsgerichte ohne Löschen und Neuanlage
- portionsbasierte Zutatenübernahme in vorhandene Einkaufslisten
- erweiterte Rezeptkarten mit Zeit, Portionen, Kategorie, Zutaten- und Schrittzahl

### Geändert

- numerische Mengenangaben werden beim Einkaufsübertrag serverseitig skaliert; freie Angaben bleiben kompatibel erhalten
- Rezept-Routen sind aus dem zentralen API-Einstieg in ein eigenes Routenmodul verschoben

### Geprüft

- fokussierter Meal-Smoke-Test für Anlage, Bearbeitung, Zubereitungsschritte, Planung und Portionsskalierung
- Production-Typecheck, PHP-Lint, Build und responsive Browser-Abnahme

## [0.30.0] - 2026-11-19

### Hinzugefügt

- universelle Listen für Reise, Projekte, Haushalt, Ideen und eigene Anwendungsfälle
- familienweite, nur für Erwachsene sichtbare und vollständig private Listen
- Zuweisung von Listenpunkten an Familienmitglieder sowie Notizen, Bearbeitung und nachvollziehbarer Abschluss
- responsive Touch-Oberfläche mit Fortschritt, Schnellerfassung und gesammelt aufräumbaren Erledigungen

### Sicherheit

- Sichtbarkeit privater und erwachsener Listen wird serverseitig bei jeder Lese- und Schreiboperation erzwungen
- alle schreibenden Endpunkte erfordern authentifizierte Sitzungen und CSRF-Schutz

### Geprüft

- fokussierter Listen-Smoke-Test für Sichtbarkeit, Zuweisung, Abschluss und Aufräumen
- Production-Typecheck, PHP-Lint, Build und responsive Browser-Abnahme

## [0.29.0] - 2026-11-19

### Hinzugefügt

- öffentliche README-Galerie mit datenschutzsicheren Screenshots für Dashboard, Kalender, Wandmodus und Mobilansicht
- kurzlebige, einmalig verwendbare QR-/Freigabelinks für einzelne Familienprofile
- geführte Handy-Einrichtung mit PWA-Installation und verschlüsseltem Push-Test
- Adminübersicht für aktive Familiengeräte mit gezieltem Sitzungswiderruf
- serverseitige Gerätebindung für reguläre und per Einladung gestartete Anmeldungen

### Sicherheit

- Freigabeschlüssel werden mit 256 Bit Entropie erzeugt und ausschließlich als SHA-256-Hash gespeichert
- Links laufen nach zehn Minuten ab, werden bei Neuausstellung ersetzt und können nur einmal eingelöst werden
- widerrufene Geräte verlieren bei der nächsten API-Anfrage unmittelbar ihre Sitzung

### Geprüft

- gezielter Companion-Smoke-Test für Ausstellung, Vorschau, Einlösung und Wiederverwendungsschutz
- Production-Typecheck, PHP-Lint, Build und responsive Browser-Abnahme

## [0.28.0] - 2026-11-17

### Hinzugefügt

- professionelle GitHub-Automation für Frontend-Build, PHP-Lint und Backend-Smoke-Tests
- strukturierte Vorlagen für Fehlerberichte, Funktionswünsche und Pull Requests
- öffentliches Support-Dokument mit klaren Datenschutz- und Sicherheitswegen

### Geändert

- Produktname in Anwendung, PWA, Dokumentation, Paketmetadaten und PHP-Namespace einheitlich auf **FamilyHub** umgestellt
- README als kompakte Produkt-, Installations- und Architekturübersicht neu aufgebaut
- Backend-Version und externe User-Agents zentralisiert, damit veröffentlichte Versionen konsistent bleiben
- Beitrags- und Sicherheitsdokumentation für ein öffentliches Repository präzisiert

### Geprüft

- Production-Typecheck und Frontend-Build
- vollständiger PHP-Lint und alle Backend-Smoke-Tests nach Namespace-Umstellung
- Desktop- und Mobilansicht mit sichtbarem FamilyHub-Branding
- öffentliche Dateien auf private Domains, Namen, Secrets und Laufzeitdaten

## [0.27.1] - 2026-11-16

### Hinzugefügt

- Administrationseinstellung für das gerätebezogene Umschalten zwischen „FamilyHub Classic“ und „Morgenruhe“
- direkt auswählbare System-, Hell-, Dunkel- und Nachtmodi mit sofortiger Vorschau und lokaler Speicherung

### Geprüft

- Theme-Wechsel sowie Rückkehr zum Ausgangsdesign
- Desktop- und 390×844-Mobilansicht ohne horizontalen Überlauf oder Konsolenfehler

## [0.27.0] - 2026-11-16

### Hinzugefügt

- erweiterbare MUI-Theme-Engine mit austauschbaren Presets und typisierten semantischen Design-Tokens
- getrennte Light-, Dark- und Nachtfarbschemata sowie eigener Präsentationskontext für den Wandmodus
- öffentliche Design-Library mit versioniertem Screen-Lebenszyklus von Review bis visueller Abnahme
- repo-lokale, nur explizit aufrufbare Codex-Skills für Designübergaben und die Umsetzung freigegebener Screens

### Geändert

- bestehendes Erscheinungsbild als kompatibles Standard-Preset erhalten; das neue Preset „Morgenruhe“ ist vorbereitet, aber noch nicht als Redesign aktiviert
- providerneutrales FTP-/FTPS-Deployment mit frei konfigurierbarem, sicher validiertem Zielpfad
- neutrale Beispielkonfiguration ohne installations- oder anbieterspezifische Infrastrukturwerte

### Geprüft

- Production-Typecheck und Frontend-Build
- formale Validierung beider Codex-Skills
- Desktop- und Mobilansicht sowie Wand- und Nachtmodus im eingebauten Browser

## [0.26.0] - 2026-11-12

### Hinzugefügt

- privater Terminmodus für lokale, per iCal importierte und direkt verbundene Google-Termine
- rollenabhängige Kalenderdarstellung: Kinder sehen bei privaten Terminen ausschließlich die belegte Zeit
- echte, verschlüsselte Web-Push-Erinnerungen auch bei geschlossener PWA oder Browserseite
- gerätebezogene Push-Aktivierung je Familienprofil mit Testnachricht und sicherem Abmelden
- Admin-Karte mit kopierbarer Scheduler-URL, Gerätestatus und manuellem Erinnerungsdurchlauf
- geführter Google-Livecheck für Anmeldung, aktive Kalender, Schreibrechte und erfolgreiche Synchronisierung

### Sicherheit und Betrieb

- Push-Endpunkte und Browser-Schlüssel werden AES-256-GCM-verschlüsselt in SQLite gespeichert
- selbst erzeugtes VAPID-Schlüsselpaar; der private Schlüssel wird ausschließlich verschlüsselt abgelegt
- Web-Push-Nutzlasten werden serverseitig per ECDH, HKDF und AES-128-GCM für genau den Zielbrowser verschlüsselt
- Push-Ziele müssen öffentlich auflösbare HTTPS-Endpunkte auf Port 443 sein; interne Netze und Redirects sind ausgeschlossen
- Scheduler-Zugriff verwendet einen zufälligen 256-Bit-Schlüssel und liefert ausschließlich Zustellungszähler
- bereits zugestellte Reminder-Fingerprints verhindern Wiederholungsspam und werden automatisch bereinigt

### Geprüft

- Kalender-Privatmodus einschließlich iCal-Import und Kindermaskierung
- VAPID-Schlüsselerzeugung, JWT-Signatur und Web-Push-Payload-Verschlüsselung
- alle Datenbankmigrationen, Production-Typecheck, vollständiger PHP-Lint und alle Smoke-Tests
- Desktop- und 390×844-Mobilansicht, persönlicher Push-Status, Admin-Scheduler und Live-API 0.26.0

## [0.25.0] - 2026-11-12

### Hinzugefügt

- portables `.familyhub`-Komplettarchiv mit konsistenter SQLite-Kopie, aktiven Wandfotos und vorhandenen Verbindungsschlüsseln
- Ein-Klick-Download und geführter Archiv-Import direkt in der Administration
- lesbares Archivmanifest mit Format- und App-Version, Exportzeitpunkt, Dateigrößen und SHA-256-Prüfsummen
- eigene, klar vom technischen SQLite-Schnappschuss getrennte Oberfläche für Serverumzug und Notfallkopie

### Datensicherheit

- Import akzeptiert ausschließlich freigegebene Archivpfade und begrenzt Dateianzahl, Einzel- und Gesamtgröße
- SQLite-Integrität, FamilyHub-Pflichttabellen, Fotoreferenzen, Bild-MIME-Typen und jede Manifest-Prüfsumme werden vor der Aktivierung geprüft
- der aktuelle Datenbankstand wird automatisch gesichert; Datenbank, Fotos und Schlüssel werden erst beim nächsten Request mit Rollback-Schutz gemeinsam aktiviert
- manipulierte, unvollständige, fremde oder zu große Archive werden vor jeder Änderung abgelehnt
- die Oberfläche kennzeichnet das Komplettarchiv deutlich als vertrauliche Datei

### Geprüft

- vollständiger Archiv-Roundtrip mit Datenbank, Foto und beiden Schlüsseldateien
- Ablehnung eines nachträglich manipulierten Archivs
- bestehender SQLite-Backup-/Restore-Pfad bleibt unverändert funktionsfähig
- Desktop- und Mobilansicht, Production-Build, vollständiger PHP-Lint, alle Smoke-Tests und Live-API

## [0.24.0] - 2026-11-11

### Hinzugefügt

- optionale lokale Betriebszeiten für jedes Familienboard
- stark gedimmte Nachtuhr außerhalb der gewählten Tageszeit mit dezenter Positionsverschiebung gegen dauerhaft statische Anzeige
- automatische Rückkehr zur vollständigen Tagesansicht am Beginn der Betriebszeit
- vorübergehende Tagesansicht für 30 Minuten per Berührung, ohne den gespeicherten Zeitplan zu verändern
- sichtbarer Betriebszeit-Status und Zeitfelder direkt im Geräte-Assistenten

### Display-Schutz

- Bildschirm-Wachhalten wird im Nachtmodus automatisch freigegeben und erst in der Tagesansicht wieder angefordert
- gleiche Start- und Endzeit werden als ungültige Konfiguration verhindert
- gespeicherte Zeitwerte werden beim Lesen validiert; beschädigte lokale Einstellungen fallen auf sichere Standardwerte zurück
- Zeitplan, Nachtansicht und temporäre Freigabe bleiben vollständig lokal auf dem jeweiligen Gerät

### Geprüft

- Zeitplan-Konfiguration, Nachtansicht, temporäre Tagesansicht und Rückkehr im echten Browser
- Desktop- und Mobilansicht der Nachtuhr und des erweiterten Geräte-Assistenten
- Production-Build, vollständiger PHP-Lint, alle Smoke-Tests und Live-API

## [0.23.0] - 2026-11-11

### Hinzugefügt

- zentraler Geräte-Assistent „Familienboard einrichten“ im Profilmenü
- verständlicher PWA-Installationsstatus mit direktem Installationsdialog, sofern der Browser ihn anbietet, und passender manueller Anleitung als Rückfall
- optionales Bildschirm-Wachhalten im Wandmodus über die standardisierte Screen Wake Lock API
- Live-Gerätestatus für App-Modus, Browser-Unterstützung und Leerlauf-Automatik
- direkter Wandmodus-Test mit sicherer Rückkehr an die zuvor geöffnete Stelle

### Robuste Display-Nutzung

- Wake Lock wird beim erneuten Sichtbarwerden des Wandmodus automatisch neu angefordert
- blockierte Browserfreigaben werden sichtbar und können per bewusster Berührung erneut aktiviert werden
- nicht unterstützte Browser erhalten eine klare Erklärung statt eines wirkungslosen Schalters
- alle Display-Optionen bleiben lokal auf dem jeweiligen Gerät und benötigen keine neuen Familiendaten

### Geprüft

- Gerätestatus, Einstellungswechsel, Wandmodus-Test und Rückkehr im echten Browser
- Desktop- und Mobilansicht sowie blockierter Wake-Lock-Zustand
- Production-Build, vollständiger PHP-Lint, alle Smoke-Tests und Live-API

## [0.22.0] - 2026-11-11

### Hinzugefügt

- gerätebezogener automatischer Wechsel in den Wandmodus nach 1, 2, 5, 10, 15 oder 30 Minuten Ruhezeit
- leicht erreichbare Display-Automatik im Profilmenü mit verständlicher Erklärung und sicherer Standardkonfiguration
- große Ein-Tipp-Rückkehr vom automatisch gestarteten Wandmodus an die zuvor geöffnete Stelle

### Bedien- und Datensicherheit

- offene Dialoge, Menüs, Auswahlfelder und aktive Texteingaben verhindern einen unerwarteten Seitenwechsel
- inaktive Browser-Tabs pausieren den Timer und beginnen erst bei erneuter Sichtbarkeit wieder von vorn
- die Einstellung bleibt ausschließlich im lokalen Browser des jeweiligen Wanddisplays und verändert keine Familiendaten
- Rückkehrziele werden auf interne FamilyHub-Pfade beschränkt; ein externer Redirect ist ausgeschlossen

### Geprüft

- automatischer Wechsel, Ein-Tipp-Rückkehr und Dialogschutz im echten Browser
- Desktop- und Mobilansicht einschließlich schmaler Wandmodus-Rückkehr
- Production-Build, vollständiger PHP-Lint, alle Smoke-Tests und Live-API

## [0.21.0] - 2026-11-11

### Hinzugefügt

- freiwillige Browser-Benachrichtigungen direkt im persönlichen Familienradar
- verständlicher Berechtigungsdialog mit Status, Testbenachrichtigung und gerätebezogenem Ausschalter
- Navigation aus einer Systembenachrichtigung direkt zum betroffenen FamilyHub-Modul

### Fokus und Datenschutz

- nur neue kritische oder zeitnahe Hinweise aus dem bereits rollenabhängigen Familienradar werden gemeldet
- normale Informationen bleiben in der App; nicht kritische Wiederholungen werden für 30 Minuten gebündelt
- Benachrichtigungsstatus und bereits gemeldete Hinweise bleiben lokal pro Familienprofil auf dem jeweiligen Gerät
- kein externer Pushanbieter, kein zusätzliches Nutzertracking und keine neue personenbezogene Serverspeicherung
- Systembenachrichtigungen erscheinen bevorzugt bei geöffneter PWA im Hintergrund, während im Vordergrund die vorhandene Erinnerungsglocke genügt

### Geprüft

- Berechtigungszustände, Sicherheitsdialog, deaktivierte Ausführung sowie Desktop- und Mobilansicht im Browser
- Production-Build, vollständiger PHP-Lint, alle Smoke-Tests und Live-API

## [0.20.0] - 2026-11-11

### Hinzugefügt

- zentrale Datensicherung im Adminbereich mit Übersicht, Zeitstempel, Größe und SHA-256-Prüfsumme
- manuelle SQLite-Sicherungen sowie geschützter Download für eine externe, selbst verwaltete Kopie
- kontrollierte Wiederherstellung aus einer vorhandenen oder hochgeladenen `.sqlite`-Datei
- verständlicher Sicherheitsdialog mit bewusster Texteingabe vor jeder Wiederherstellung

### Datensicherheit

- konsistente Online-Snapshots über SQLite `VACUUM INTO` statt Kopieren einer geöffneten Datenbank
- Integritäts-, Format- und FamilyHub-Strukturprüfung vor der Annahme einer Sicherung
- automatische Rückfallsicherung unmittelbar vor jeder Wiederherstellung
- atomarer Datenbanktausch beim nächsten Request, bevor PHP die SQLite-Verbindung öffnet
- ausschließlich Adminzugriff, CSRF-Schutz, strikte Dateinamenprüfung und Upload-Limit von 200 MB

### Geprüft

- isolierter Sicherungs-, Auflistungs-, Wiederherstellungs- und Manipulations-Smoke-Test
- Production-Build, vollständiger PHP-Lint, alle Smoke-Tests, Live-API sowie Desktop- und Mobil-Browser-QA

## [0.19.0] - 2026-11-11

### Hinzugefügt

- persönlicher Familienradar aus Kalender, Aufgaben, Eltern-Checks, Schule und Tagesroutinen
- rollenabhängige Hinweise: Kinder sehen nur eigene Pflichten, Erwachsene den relevanten Familienüberblick
- dauerhaft erreichbare Erinnerungsglocke mit Dringlichkeitszähler und direkten Sprüngen zum jeweiligen Modul
- großzügiger „Heute wichtig“-Bereich auf dem Dashboard sowie ruhige Kurzfassung im Wandmodus

### Fokus statt Benachrichtigungsflut

- nur überfällige, heute oder sehr zeitnah relevante Einträge werden aufgenommen
- Dringlichkeit, Fälligkeit und Bedeutung bestimmen die Reihenfolge; die Ausgabe ist auf zwölf Hinweise begrenzt
- Erinnerungen werden live aus vorhandenen Daten berechnet und benötigen weder Cloud-Dienst noch zusätzliche personenbezogene Speicherung

### Architektur

- zentrale Reminder-Planung mit getrenntem Orchestrierungsservice und isoliert testbarer Entscheidungslogik
- Admin-Routen aus dem API-Einstiegspunkt in ein eigenes Routenmodul verschoben; `api/index.php` liegt wieder unter 500 Zeilen

### Geprüft

- isolierter Rollen-, Sichtbarkeits- und Dringlichkeits-Smoke-Test
- Production-Build, vollständiger PHP-Lint, alle Smoke-Tests, Live-API sowie Desktop- und Mobil-Browser-QA

## [0.18.0] - 2026-11-11

### Hinzugefügt

- gemeinsame Familienziele mit Symbol, Farbe, Beschreibung, Zielgröße und optionalem Wunschtermin
- Touch-Aktion für kleine Fortschrittsschritte durch jedes angemeldete Familienmitglied
- motivierende Wochenhighlights mit Beiträgen, beteiligten Profilen und erreichten Zielen
- eigene Zielseite sowie kompakte Fortschrittskarten auf Dashboard und Wandmodus

### Rechte und Datenintegrität

- Admins und Eltern verwalten Familienziele; Kinder und Erwachsene tragen gleichermaßen Fortschritt bei
- Beiträge werden unveränderlich mit Person, Zeitpunkt und Schrittzahl protokolliert
- der letzte benötigte Beitrag wird atomar begrenzt und schließt das Ziel exakt bei 100 Prozent ab

### Geprüft

- isolierter Workflow für Anlage, Beiträge, Begrenzung, Abschluss, Validierung und Löschen
- Production-Build, vollständiger PHP-Lint, alle Smoke-Tests, Live-API sowie Desktop- und 390-Pixel-Browser-QA

## [0.17.0] - 2026-11-11

### Hinzugefügt

- Wandmodus 2.0 mit großem Zeit-/Datumsfokus, persönlichem Familiengruß und hochwertiger Präsentationsfläche
- aktuelles Wetter sowie Drei-Tage-Vorschau über Open-Meteo ohne API-Schlüssel
- bis zu acht selbst gehostete Familienfotos mit geschützter Auslieferung und automatischer 15-Sekunden-Rotation
- zentrale Adminoberfläche für Gruß, Wetterort, Foto-Upload und Fotoverwaltung

### Datenschutz und Robustheit

- Wetter wird nur bei aktivierter Option und nur anhand der gespeicherten Ortskoordinaten abgefragt
- Fotos liegen im vor direktem HTTP-Zugriff geschützten Storage und werden ausschließlich an angemeldete Profile ausgeliefert
- bei nicht erreichbarem Wetterdienst bleiben Uhrzeit, Familieninfos und Wandmodus vollständig nutzbar

### Geprüft

- isolierter Settings- und Präsentationsworkflow, Production-Build, vollständiger PHP-Lint und alle Smoke-Tests
- Desktop- und 390-Pixel-Mobilansicht, Admin-Dialog, Live-API und Browserkonsole ohne Änderung echter Familiendaten

## [0.16.0] - 2026-11-11

### Hinzugefügt

- gemeinsamer Haushaltsplan für Putzen, Müll, Pflanzen, Wäsche, Tiere und weitere Handgriffe
- einmalige, tägliche, wöchentliche, zweiwöchentliche und monatliche Wiederholungen
- klare Zuständigkeit, Fälligkeit, Überfälligkeit und Touch-Abschluss je Aufgabe
- jüngste Erledigungen mit ausführender Person sowie eigene Haushaltskarte auf dem Dashboard

### Rechte und Datenintegrität

- Admins und Eltern verwalten den Haushaltsplan; Kinder erledigen ausschließlich eigene zugewiesene Aufgaben
- jeder Abschluss wird historisch protokolliert und verschiebt eine Serie atomar auf die nächste Fälligkeit
- einmalige Aufgaben verlassen nach dem Abschluss den aktiven Plan, ohne ihre Historie zu verlieren

### Geprüft

- isolierter Workflow für Anlage, Rechte, Wiederholung, Einzelabschluss, Bearbeitung und Löschung
- Production-Build, vollständiger PHP-Lint, alle Smoke-Tests, Live-API und Browser-QA

## [0.15.2] - 2026-11-09

### Behoben

- JSON-Objektprüfung von der erst ab PHP 8.1 verfügbaren Funktion `array_is_list()` entkoppelt
- Login und alle schreibenden API-Controller bleiben damit auch bei einer abweichenden Hosting-Laufzeit kontrolliert erreichbar

### Geprüft

- eigene Listenform-Prüfung, vollständiger PHP-Lint, alle Smoke-Tests und datenfreier Live-Login-Validierungstest

## [0.15.1] - 2026-11-09

### Behoben

- Produktionsbuild standardmäßig auf den Root-Pfad einer eigenen FamilyHub-Subdomain umgestellt
- fehlerhafte JavaScript- und CSS-Auslieferung durch den bisherigen fest verdrahteten Unterpfad beseitigt
- Deployment-Beispiele und Betriebsdokumentation auf den Subdomain-Betrieb abgestimmt

### Geprüft

- Production-Build, vollständiger PHP-Lint, alle Smoke-Tests, Live-API, ausgelieferte Frontend-Assets und fehlerfreie Browserkonsole

## [0.15.0] - 2026-11-08

### Hinzugefügt

- gemeinsame Schulübersicht mit Wochenstundenplan für jedes aktive Schulkind
- farbige Unterrichtsstunden mit Fach, Uhrzeit, Raum und optionaler Lehrkraft
- Hausaufgaben und Tests mit Fach, Termin, Notiz, Personenzuordnung und Abschlussstatus
- eigene Schulkarten auf Dashboard und Wandmodus für den schnellen Familienüberblick
- isolierter Smoke-Test für Stundenplan, Kinderrechte, Abschluss, Bearbeitung und Löschung

### Rechte und Bedienung

- Admins und Eltern verwalten den strukturellen Wochenstundenplan
- Kinder dürfen eigene Hausaufgaben und Tests anlegen, bearbeiten und abhaken
- Erwachsene verwalten alle Schuleinträge; fremde Kinderprofile bleiben serverseitig geschützt
- Wochenwechsel, Personenfilter, Leer-, Lade- und Fehlerzustände sind touch- und mobilfreundlich

### Geprüft

- vollständiger Schulworkflow und Rollenprüfung in einer isolierten SQLite-Datenbank
- Desktop- und 390-Pixel-Mobilansicht, Formulare, Dashboard und Wandmodus ohne Änderung echter Familiendaten
- Production-Build, PWA, vollständiger PHP-Lint, sämtliche Smoke-Tests, Live-API und Browserkonsole

## [0.14.0] - 2026-11-07

### Hinzugefügt

- gemeinsame Familienpinnwand für kurze Hinweise und liebe Nachrichten
- frei wählbare Symbole und Farben, Wichtig-Markierung sowie optionales Ablaufdatum
- eigene Pinnwand-Karte auf dem Dashboard und ruhige Hinweise im Wandmodus
- automatische Ausblendung abgelaufener Zettel ohne Löschung der Historie
- isolierter Smoke-Test für Anlage, Erwachsenenmoderation, Kinderrechte und Löschung

### Rechte und Bedienung

- jedes angemeldete Familienmitglied darf einen Zettel anpinnen
- Kinder bearbeiten und entfernen ausschließlich ihre eigenen Hinweise
- Admins und Eltern dürfen die gesamte Pinnwand moderieren
- Leer-, Lade- und Fehlerzustände sowie Touch-Ziele sind für Desktop und Mobil ausgelegt

### Geprüft

- leere Pinnwand, Anlage- und Bearbeitungsdialog ohne Speicherung echter Familiendaten
- vollständiger Rechteablauf in einer isolierten SQLite-Datenbank
- Produktionsbuild, vollständiger PHP-Lint, sämtliche Smoke-Tests und Live-API-Health

## [0.13.0] - 2026-11-07

### Hinzugefügt

- mehrstufige Routinen mit 2 bis 12 frei sortierbaren Schritten
- eigener Tageslauf mit Fortschrittsbalken, Schrittstatus und vollständigem Abschluss
- Serienverwaltung zum Bearbeiten, Pausieren, Fortsetzen und Löschen von Routinen
- automatische, idempotente Erzeugung genau eines Tageslaufs je Vorlage und geplantem Datum
- isolierter Workflow-Smoke-Test für Anlage, 50-/100-Prozent-Fortschritt, Serienänderung und Löschung

### Rechte und Datenintegrität

- Kinder dürfen ausschließlich Schritte ihrer eigenen zugewiesenen Routine erledigen
- Vorlagenänderungen gelten für neue Tagesläufe; ein bereits begonnener Ablauf bleibt historisch stabil
- gelöschte Vorlagen werden weich gelöscht, vorhandene Tagesläufe und Schrittstände bleiben nachvollziehbar
- die vier neuen Tabellen trennen Vorlage, Vorlagenschritt, Tageslauf und Tageslaufschritt sauber voneinander

### Geprüft

- Routine- und Verwaltungsdialog auf Desktop und Mobil ohne Änderung echter Familiendaten
- vollständiger Workflow in SQLite inklusive Rollenprüfung und Fortschrittsberechnung
- Produktionsbuild, vollständiger PHP-Lint, sämtliche Smoke-Tests und Live-API-Health

## [0.12.0] - 2026-11-07

### Hinzugefügt

- ruhige Tagesansicht mit Ganztagsbereich, Zeitachse und direkter Terminanlage
- tägliche, wöchentliche, monatliche und jährliche Wiederholungen für lokale Termine samt optionalem Enddatum
- optionale Geburtsdaten in bearbeitbaren Familienprofilen und automatisch erzeugte Geburtstagsereignisse
- zentrale Design-Tokens für Farben, Radien, Schatten, Oberflächen und Touch-Ziele
- seitenweises Code-Splitting und getrennte Vendor-Bündel für einen deutlich kleineren initialen App-Download
- isolierter Kalender-Smoke-Test für Monatsendserien und Geburtstagsereignisse

### Architektur und Datenintegrität

- Serien bleiben als einzelner Datensatz gespeichert und werden nur für den abgefragten Zeitraum expandiert
- Bearbeiten und Löschen einer Wiederholung wirkt ausdrücklich auf die gesamte lokale Serie
- Geburtstage sind virtuelle, nicht versehentlich editierbare Kalenderereignisse und benötigen keine duplizierten Jahresdatensätze
- Frontend-Dateien bleiben entlang von Atomic Design und Fachgrenzen deutlich unter 500 Zeilen

### Geprüft

- Tages-, Wochen- und Monatsansicht sowie Termin- und Familienformulare auf Desktop und Mobil
- Wiederholungsformular und Geburtstagsfeld ohne Änderung echter Familiendaten
- Produktionsbuild, vollständiger PHP-Lint, sämtliche Smoke-Tests und Live-API-Health

## [0.11.0] - 2026-11-07

### Hinzugefügt

- Wochenplan mit sieben Tagen und eigenen Slots für Frühstück, Mittag- und Abendessen
- freie Gerichte sowie wiederverwendbare Lieblingsgerichte mit Symbol, Farbe und Zubereitungszeit
- strukturierte Zutaten mit Menge und passendem Einkaufsbereich
- direkte, atomare Übernahme sämtlicher Rezeptzutaten in eine gewählte Einkaufsliste
- Wochenwechsel, Heute-Rücksprung, Dashboard-Karte und eigener Mobilzugang
- isolierter Meal-Smoke-Test für Rezept, Planung, Einkaufstransfer und Löschung

### Rechte und Datenintegrität

- Wochenplan und Rezeptverwaltung bleiben serverseitig Erwachsenen vorbehalten
- eindeutige aktive Slots verhindern doppelte Mahlzeiten desselben Typs am selben Tag
- erneutes Planen ersetzt den vorhandenen Slot kontrolliert
- der Einkaufstransfer schreibt alle Zutaten gemeinsam oder bei einem Fehler keine

### Geprüft

- Produktionsbuild, vollständiger PHP-Lint und alle In-Memory-Migrationen
- Rezeptanlage, Wochenplanung, transaktionale Zutatenübernahme und Löschabläufe
- Wochenplan sowie Rezept- und Planungsdialoge auf Desktop und Mobil ohne Änderung echter Familiendaten

## [0.10.0] - 2026-11-07

### Hinzugefügt

- mehrere gemeinsame Einkaufslisten mit eigenem Namen, Symbol und Farbe
- touch-optimierte Schnell-Eingabe für Artikel, Mengen, Ladenbereiche und Dringlichkeit
- automatische Gruppierung in zehn Ladenbereiche sowie eigener „Im Wagen“-Bereich
- gemeinsames Hinzufügen, Abhaken, Wiederöffnen und Entfernen durch alle Familienprofile
- Fortschrittsanzeige, Dashboard-Karte und prominenter Mobilzugang
- isolierter Shopping-Smoke-Test für den vollständigen Listen- und Artikelablauf

### Rechte und Datenintegrität

- Listen anlegen, vollständig leeren oder löschen ist serverseitig Erwachsenen vorbehalten
- die API protokolliert Hinzufüger und abhakendes Profil
- Listenlöschung entfernt enthaltene Artikel gemeinsam in einer SQLite-Transaktion
- sämtliche Listen- und Artikeldatensätze verwenden UUIDs und vorbereitete Statements

### Geprüft

- Produktionsbuild, vollständiger PHP-Lint und alle In-Memory-Migrationen
- Listenanlage, Artikeländerung, Abhaken, Leeren und Löschen im isolierten Smoke-Test
- leere Einkaufsansicht und Listendialog auf Desktop- und Mobilbreite ohne Änderung echter Familiendaten

## [0.9.0] - 2026-11-06

### Hinzugefügt

- touch-optimierte Schatzkiste mit persönlichen Sternenguthaben, Wunschregal und Sternenbuch
- frei konfigurierbare Belohnungen mit Symbol, Farbe, Beschreibung und Sternepreis
- Aufgabensterne für einmalige und wiederkehrende Aufgaben
- Bonusvergabe durch Admins und Eltern sowie sichere Einlösung für Kinder und Erwachsene
- Dashboard-Karte und eigene Hauptnavigation für den schnellen Einstieg
- isolierter Reward-Smoke-Test für Vergabe, Einlösung und unzureichendes Guthaben

### Sicherheit und Datenintegrität

- append-only Punktejournal statt manipulierbarer Guthabenzähler
- eindeutige Aufgaben-ID verhindert doppelte Sternegutschriften
- prüfpflichtige Aufgaben vergeben Sterne erst nach Elternbestätigung
- Einlösungen werden transaktional gegen den aktuellen Saldo geprüft und können kein negatives Guthaben erzeugen
- Katalog- und Bonusverwaltung wird serverseitig auf Erwachsene beschränkt

### Geprüft

- Produktionsbuild, vollständiger PHP-Lint und In-Memory-Migrationen
- Aufgabenpunkte, Elternfreigabe, wiederkehrende Punkte und Belohnungsjournal
- Schatzkiste und Formulardialoge auf Desktop- und Mobilbreite ohne Änderung echter Familiendaten

## [0.8.0] - 2026-11-06

### Hinzugefügt

- wiederkehrende Aufgaben mit frei wählbaren Wochentagen und automatisch erzeugter nächster Ausführung
- touch-optimierte Morgen-, Nachmittags- und Abendroutinen mit eigenen Tagesgruppen
- Schnellwahl für werktägliche und tägliche Wiederholungen
- Elternbestätigung als vollständiger API- und UI-Ablauf für prüfpflichtige Aufgaben
- isolierte In-Memory-Smoke-Tests für alle Migrationen sowie den Routine- und Elternprüfungsablauf

### Geändert

- Aufgabenbereich, Dashboard und Wandmodus berücksichtigen nur aktuell fällige Aufgaben und Routinen
- abgeschlossene Aufgaben werden kompakt als jüngste Historie angezeigt
- Dashboard-Fortschritt bezieht sich auf den aktuellen Tag statt auf die gesamte Aufgabenhistorie

### Sicherheit und Datenintegrität

- die nächste Routine wird gemeinsam mit dem endgültigen Abschluss in einer SQLite-Transaktion angelegt
- eine prüfpflichtige Routine erzeugt ihre nächste Ausführung erst nach der Elternbestätigung

### Geprüft

- Routine- und Aufgabendialog auf Desktop und Mobil ohne Speicherung echter Familiendaten
- Wochentagsauswahl, Pflichtzustände, Migrationsfolge und automatische Folgeausführung

## [0.7.1] - 2026-11-06

### Geändert

- die Google-OAuth-Einrichtung führt jetzt in sechs klaren Schritten durch API-Aktivierung, Branding, Zielgruppe, Berechtigungen, Webclient und Zugangsdaten
- jeder Schritt verlinkt direkt den passenden Bereich der aktuellen Google Auth Platform
- Callback-URL und beide benötigten Google-Berechtigungen lassen sich einzeln kopieren
- Feldbeispiele, Sicherheitshinweise und der abschließende Testablauf erklären die Einrichtung ohne externe Vorkenntnisse
- der Assistent ist auf schmalen Touchscreens besser lesbar und verhindert das Speichern unvollständiger Zugangsdaten

### Geprüft

- Desktop- und Mobilansicht des Einrichtungsassistenten sowie Kopier- und Formularzustände ohne Änderung echter Google- oder Kalenderdaten

### Behoben

- Produktionsbuilds verwenden unabhängig von lokalen Entwicklungsvariablen zuverlässig die API innerhalb des konfigurierten FamilyHub-Basispfads

## [0.7.0] - 2026-11-06

### Hinzugefügt

- optionale native Google-OAuth-Verbindung ohne Service-Account oder Composer-Abhängigkeit
- geführte Einrichtung im Adminbereich mit kopierbarer Callback-URL und offiziellen Google-Einstiegen
- Auswahl der am Familienboard sichtbaren Google-Kalender samt Zugriffsstatus
- direktes Erstellen, Bearbeiten und Löschen von Terminen in beschreibbaren Google-Kalendern
- verschlüsselter Speicher für OAuth-Client-Secret, Access- und Refresh-Token mit separatem Schlüssel

### Sicherheit

- kurzlebiger, einmal verwendbarer und nur gehasht gespeicherter OAuth-State schützt den Callback vor CSRF
- minimale Google-Berechtigungen für Termine und lesenden Zugriff auf die Kalenderliste
- OAuth-Geheimnisse und externe Kalenderkennungen werden nie an das Frontend oder Repository ausgegeben

### Kompatibilität

- vorhandene iCal-Quellen bleiben unverändert als wartungsfreier read-only Weg verfügbar
- Installationen ohne Google-OAuth-Konfiguration funktionieren ohne Einschränkung weiter

## [0.6.1] - 2026-11-05

### Geändert

- neue und geänderte Google-iCal-Adressen werden vollständig geprüft, bevor FamilyHub sie speichert
- der Verbindungsdialog verlinkt die offizielle Google-Anleitung und warnt direkt vor öffentlichen statt geheimen iCal-Adressen
- die Linkeingabe löst keinen Passwortmanager mehr aus
- der Wandmodus zeigt bei zeitgebundenen Terminen Start- und Endzeit
- neutrale Kalendertexte ersetzen personenbezogene Beispieltexte und eignen sich damit für allgemeine Self-Hosting-Installationen
- lesende API-Aufrufe überbrücken kurze Netzwerk- und Hosting-Aussetzer mit begrenzten Wiederholungen

### Behoben

- ein ungültiger Ersatzlink kann eine funktionierende Kalenderquelle nicht mehr überschreiben
- Google-Ablehnungen, Zeitüberschreitungen und öffentliche Links liefern unterscheidbare Hilfetexte

### Geprüft

- bestehender Google-Kalender mit echten Terminen in Wochenkalender, Adminbereich und Wandmodus
- Dialogzustände für geheime und öffentliche iCal-Adressen ohne Speicherung von Testdaten

## [0.6.0] - 2026-11-05

### Hinzugefügt

- geschützter Adminbereich für externe Kalenderquellen
- read-only Google-Kalender über die geheime iCal-Adresse mit manueller und automatischer Synchronisation
- AES-256-GCM-verschlüsselte Linkablage mit separatem Schlüssel im geschützten Storage
- nativer iCal-Parser für Termine, Ganztagstermine, Ausnahmen und gängige Wiederholungen
- eigenständiger responsiver Wandmodus mit Uhr, nächsten Terminen, offenen Aufgaben und Familienprofilen
- direkte Einstiege für Wandmodus und Google-Kalender auf dem Dashboard

### Geändert

- unfertige Module werden in der normalen Präsentationsoberfläche nicht mehr als Hauptnavigation beworben
- externe Termine werden klar als read-only behandelt und bleiben ausschließlich in Google bearbeitbar

### Sicherheit

- Google-Feeds sind auf direkte HTTPS-iCal-Ziele bei `calendar.google.com` begrenzt
- DNS-Ziele, Redirects, Downloadgröße und Zeitlimits werden serverseitig kontrolliert

### Geprüft

- iCal-Parser-Smoke-Test und wiederholbarer Migrationslauf
- Admin-, Rollen-, Kalender- und Wandmodus-Regression auf Desktop und Mobil

## [0.5.1] - 2026-11-05

### Geändert

- Frontend konsequent in gemeinsame Atome, Moleküle und Organismen sowie fachlich gekapselte Komponenten gegliedert
- App-Shell, Dashboard, Kalender, Aufgaben, Familie, Anmeldung und Einrichtung in kleine Komponenten mit klarer Verantwortung zerlegt
- wiederkehrende Seitenköpfe, Leerzustände und Familienavatare zentral wiederverwendbar gemacht
- größte Frontenddatei von 280 auf rund 110 Zeilen reduziert; alle TypeScript-Dateien bleiben deutlich unter 500 Zeilen

### Geprüft

- TypeScript-Kompilierung nach jeder Refactoring-Etappe
- unveränderte Rollenrechte und Formulardialoge ohne Schreibzugriff auf Familiendaten

## [0.5.0] - 2026-11-05

### Hinzugefügt

- umschaltbare Wochen- und Monatsansicht im Familienkalender
- vollständiges Monatsraster mit Kalenderfarben und kompakten Terminübersichten auf Desktopbreite
- touchoptimierte Monatsauswahl mit Tagesagenda auf Smartphone und Tablet

### Geprüft

- Monatswechsel, Tagesauswahl, Heute-Rücksprung und Rückwechsel zur Wochenansicht
- Desktop- und Mobilbreite sowie schreibgeschützte Kinderansicht

## [0.4.1] - 2026-11-05

### Behoben

- vollständige Familiennamen bleiben auf schmalen Mobilansichten lesbar
- unbekannte URLs zeigen eine klare Nicht-gefunden-Seite statt eines Modul-Platzhalters

### Geprüft

- Desktop- und Mobilansichten für Dashboard, Familie, Aufgaben und Kalender
- Kalender-Wochenwechsel sowie getrennte Admin- und Kinderrechte

## [0.4.0] - 2026-11-04

### Hinzugefügt

- Kalendertermine mit Beschreibung, Ort, Uhrzeit und Ganztagsoption
- responsive Wochenansicht für gemeinsamen und persönliche Kalender
- Terminverwaltung für Admins und Eltern; schreibgeschützte Kinderansicht
- echte Kalender-, Aufgaben- und Familiendaten auf dem Dashboard
- persönlicher Kalender für nachträglich angelegte Familienmitglieder

### Geändert

- Dashboard-Platzhalter für spätere Module sind klar als Roadmap gekennzeichnet
- Kalender- und Dashboard-Abfragen verwenden ausschließlich die Live-API

## [0.3.0] - 2026-11-04

### Hinzugefügt

- Touch-Anmeldung über Familienprofile
- sichere PHP-Sessions mit HttpOnly-Cookie und CSRF-Schutz
- Login-Sperre nach wiederholten Fehlversuchen
- Login-, Logout-, Profil- und Session-Endpunkte
- rollenbasierte API-Rechte für Familie und Aufgaben
- Profilanzeige und Logout in der App-Shell

### Geändert

- Familienprofile unterstützen sichere Erwachsenenpasswörter und optionale Kinder-PINs
- Kinder können nur eigene zugewiesene Aufgaben abschließen
- lokale Frontend-Entwicklung verwendet Cookie-Sessions ausschließlich mit der Live-API
- fehlerhafte UTF-8-Texte in berührten Oberflächen und Services bereinigt

## [0.2.0] - 2026-11-04

### Hinzugefügt

- einmaliger Einrichtungsassistent für Haushalt und bis zu zwölf Personen
- Admin-/Elternpasswörter und optionale Kinder-PINs als sichere Hashes
- gemeinsamer Familienkalender und persönlicher Kalender pro Person
- Setup-Status- und Installationsendpunkte
- Setup-Gate und Hosting-taugliches Router-Basename
- Installations-, Sicherheits- und Beitragsdokumentation

### Geändert

- Dokumentation vollständig UTF-8-bereinigt
- Roadmap auf den Vergleich mit digitalen Familienkalendern ausgerichtet

## [0.1.0] - 2026-11-04

### Hinzugefügt

- React-/Vite-/Material-UI-PWA mit responsiver App-Shell
- native PHP-/SQLite-API mit Migrationen, Backups, Logging und Health
- Familienmitglieder und Aufgaben als erste End-to-End-Slices
- FTP-Deployment mit geschütztem Storage
