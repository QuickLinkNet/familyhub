import {
  AccessTimeRounded, AddRounded, ArrowBackRounded, ArrowForwardRounded, CalendarTodayOutlined, CallOutlined, CheckBoxOutlined, CheckRounded, ConfirmationNumberOutlined, DeleteOutlineRounded,
  EditOutlined, FingerprintRounded, FormatListBulletedRounded, LocalFireDepartmentRounded, LocalMoviesOutlined, MusicNoteOutlined, SearchRounded, HelpOutlineRounded, HomeOutlined, KeyOutlined, LockOutlined, MoreHorizRounded, PeopleOutlined, PhotoCameraOutlined, PushPinOutlined,
  HowToVoteOutlined, QrCode2Rounded, RestaurantRounded, ShareOutlined, ShoppingCartOutlined, SmartphoneOutlined, StarBorderRounded, SwipeOutlined, TuneRounded, UndoRounded, ViewWeekOutlined,
} from '@mui/icons-material';
import { BarcodeIcon } from '../../../components/atoms/BarcodeIcon';
import { MagnetIcon } from '../../../components/atoms/MagnetIcon';
import type { HelpTopic } from '../types/help';

/** Anleitungen für alle. Wer eine Funktion ändert, prüft hier auch ihren Text. */
export const familyTopics: HelpTopic[] = [
  {
    id: 'basics', title: 'Schnell zurechtfinden', summary: 'Wo finde ich was?', icon: HomeOutlined, action: { label: 'Zur Übersicht', to: '/' },
    steps: [
      { title: 'Alles steht links', text: 'Am Computer findest du jeden Bereich in der Leiste links.', picture: { frame: 'desk', icon: FormatListBulletedRounded, badge: ArrowBackRounded } },
      { title: 'Am Handy unten', text: 'Das Wichtigste liegt in der Leiste unten. Der Rest steckt hinter „Mehr“.', picture: { frame: 'phone', icon: MoreHorizRounded, badge: ArrowForwardRounded } },
      { title: 'Deine Ansicht', text: 'Tippe auf deinen Namen. Dort sind deine Einstellungen und „Abmelden“.', picture: { frame: 'desk', icon: PeopleOutlined, badge: TuneRounded } },
    ],
  },
  {
    id: 'calendar', title: 'Kalender gemeinsam nutzen', summary: 'Termine aller Personen auf einen Blick, oder nur die eigenen.', icon: CalendarTodayOutlined, action: { label: 'Kalender öffnen', to: '/calendar' },
    steps: [
      { title: 'Ansicht wählen', text: 'Tag, Woche oder Monat. Oben im Kalender wechselst du mit einem Tipp.', picture: 'views' },
      { title: 'Personen filtern', text: 'Tippe auf ein Familienmitglied, dann bleiben nur dessen Termine stehen.', picture: 'people' },
      { title: 'Privat bleibt privat', text: 'Kinder sehen bei privaten Terminen nur, dass die Zeit belegt ist.', picture: 'private' },
    ],
  },
  {
    id: 'board', title: 'Die Tafel', summary: 'Eure Magnettafel: Karten anheften, Magnete sammeln, Wunsch erreichen.', icon: StarBorderRounded, action: { label: 'Zur Tafel', to: '/board' },
    steps: [
      { title: 'Karten anheften', text: 'Eltern ziehen eine Karte aus dem Kartenkasten auf die Tafel oder tippen sie an.', picture: { frame: 'desk', icon: PushPinOutlined, badge: AddRounded } },
      { title: 'Klack!', text: 'Geschafft? Auf den gestrichelten Kreis tippen. Der Magnet bringt gleich die Sterne.', picture: { frame: 'phone', icon: StarBorderRounded, badge: CheckRounded } },
      { title: 'Vertrauliche Karten', text: 'Karten mit Schloss sehen nur Eltern und das Kind. An der Wand hängen sie nie.', picture: { frame: 'sheet', icon: LockOutlined, badge: PeopleOutlined } },
    ],
  },
  {
    id: 'planner', adultsOnly: true, title: 'Unsere Woche', summary: 'Der Wochenplaner vom Kühlschrank: Bilder auf den Tag hängen, fertig.', icon: ViewWeekOutlined, action: { label: 'Zur Woche', to: '/board?seite=woche' },
    steps: [
      { title: 'Magnet anheften', text: 'Auf einen Tag ziehen oder antippen. Er steht sofort auch im Kalender.', picture: { frame: 'calendar', icon: PushPinOutlined, badge: AddRounded } },
      { title: 'Wer ist wo?', text: 'Auf das Feld neben dem Namen tippen: Arbeit, Kita, Urlaub, auf Wunsch jede Woche.', picture: { frame: 'desk', icon: PeopleOutlined, badge: CheckRounded } },
      { title: 'Überraschung', text: 'Schalter an, und Kinder und die Wand sehen nur ein Fragezeichen.', picture: { frame: 'phone', icon: LockOutlined, badge: HelpOutlineRounded } },
    ],
  },
  {
    id: 'scanner', title: 'Leer? Piep!', summary: 'Strichcode scannen, und die Packung steht mit Bild auf der Einkaufsliste.', icon: BarcodeIcon, action: { label: 'In einer Minute startklar', to: '/help/startklar' },
    credits: { text: 'Namen und Bilder: Open Food Facts, eine freie Datenbank. Daten unter ODbL, Bilder unter CC BY-SA. Kamerabilder bleiben auf dem Handy.', label: 'openfoodfacts.org', href: 'https://world.openfoodfacts.org' },
    steps: [
      { title: 'Packung leer?', text: 'Im Einkauf auf „Scannen“ tippen und den Strichcode in den Rahmen halten.', picture: { frame: 'phone', icon: BarcodeIcon, badge: PhotoCameraOutlined } },
      { title: 'Unbekannt? Einmal zeigen', text: 'Foto machen, Name eintippen. Beim nächsten Mal piept es sofort.', picture: { frame: 'sheet', icon: PhotoCameraOutlined, badge: EditOutlined } },
      { title: 'Im Laden abhaken', text: 'Oben umschalten, Produkt scannen, ab in den Wagen.', picture: { frame: 'phone', icon: ShoppingCartOutlined, badge: CheckRounded } },
    ],
  },
  {
    id: 'recipe-magnet', title: 'Der Rezept-Magnet', summary: 'Aus einem Link wird ein Gericht mit Foto und Zutaten.', icon: MagnetIcon, action: { label: 'In einer Minute startklar', to: '/help/startklar' },
    steps: [
      { title: 'Rezept teilen', text: 'Android: im Browser „Teilen“, dann FamilyHub. Sonst den Link kopieren.', picture: { frame: 'phone', icon: ShareOutlined, badge: MagnetIcon } },
      { title: 'Kurz ansehen', text: 'Foto, Zutaten und Zeit kommen von allein. Name und Portionen passt du an.', picture: { frame: 'sheet', icon: RestaurantRounded, badge: CheckRounded } },
      { title: 'Einplanen', text: 'Tag wählen, und die Zutaten kommen auf Wunsch gleich auf die Einkaufsliste.', picture: { frame: 'desk', icon: CalendarTodayOutlined, badge: ShoppingCartOutlined } },
    ],
  },
  {
    id: 'meal-poll', title: 'Was essen wir?', summary: 'Alle wischen durch die Gerichte, am Ende steht der Sieger auf dem Tisch.', icon: HowToVoteOutlined, action: { label: 'Zum Essensplan', to: '/meals' },
    steps: [
      { title: 'Abstimmung starten', text: 'Im Essensplan auf „Was essen wir?“ tippen und die Mahlzeit wählen.', picture: { frame: 'desk', icon: RestaurantRounded, badge: AddRounded } },
      { title: 'Alle wischen', text: 'Rechts heißt lecker, links heißt heute nicht. Jeder am eigenen Gerät.', picture: { frame: 'phone', icon: SwipeOutlined, badge: PeopleOutlined } },
      { title: 'Der Sieger steht fest', text: 'Sobald alle fertig sind, kommt das Gericht in den Plan.', picture: { frame: 'sheet', icon: RestaurantRounded, badge: StarBorderRounded } },
    ],
  },
  {
    id: 'calls', title: 'Einander anrufen', summary: 'Mit Ton und Bild, von App zu App.', icon: CallOutlined, action: { label: 'Zum Anrufen', to: '/calls' },
    steps: [
      { title: 'Auf das Bild tippen', text: 'Kinder finden Mama und Papa auf „Mein Tag“, alle anderen unter „Anrufen“.', picture: { frame: 'phone', icon: PeopleOutlined, badge: CallOutlined } },
      { title: 'Annehmen und reden', text: 'Es klingelt überall, wo die App offen ist. Sonst kommt eine Nachricht aufs Handy.', picture: { frame: 'phone', icon: CallOutlined, badge: CheckRounded } },
      { title: 'Auch unterwegs', text: 'Zu Hause klappt es sofort. Für unterwegs richtet ein Admin einmal „Anrufe“ ein. Im Notfall immer das Telefon nehmen.', picture: { frame: 'desk', icon: HomeOutlined, badge: SmartphoneOutlined } },
    ],
  },
  {
    id: 'music', title: 'Musik für die Kinder', summary: 'Eigene Lieder auflegen, am Handy, Tablet oder PC.', icon: MusicNoteOutlined, action: { label: 'Zur Musik', to: '/music' },
    steps: [
      { title: 'Lieder holen', text: 'Eltern laden MP3-Dateien hoch, auch mehrere auf einmal, und wählen, für wen sie sind.', picture: { frame: 'sheet', icon: MusicNoteOutlined, badge: AddRounded } },
      { title: 'Antippen und hören', text: 'Auf „Mein Tag“ oder unter „Musik“. Beim Blättern spielt es weiter.', picture: { frame: 'phone', icon: MusicNoteOutlined, badge: CheckRounded } },
      { title: 'Jedem das Seine', text: 'Kinder sehen nur ihre eigenen Lieder und die für alle.', picture: { frame: 'desk', icon: PeopleOutlined, badge: MusicNoteOutlined } },
    ],
  },
  {
    id: 'cinema', adultsOnly: true, title: 'Das Heimkino', summary: 'Eure Merkliste für Filme und Serien. Kinder sehen sie nicht.', icon: LocalMoviesOutlined, action: { label: 'Zum Heimkino', to: '/cinema' },
    credits: { logo: { src: 'atelier/tmdb-logo.svg', alt: 'TMDB' }, text: 'Filmdaten und Bilder: TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB. „Läuft bei“: JustWatch.', label: 'themoviedb.org', href: 'https://www.themoviedb.org' },
    steps: [
      { title: 'Titel eintippen', text: 'Plakat, Trailer und Handlung kommen von allein.', picture: { frame: 'desk', icon: SearchRounded, badge: AddRounded } },
      { title: 'Flammen vergeben', text: 'Jeder sagt, wie dringend es ist. Daraus entstehen eure Top 10.', picture: { frame: 'phone', icon: LocalFireDepartmentRounded, badge: PeopleOutlined } },
      { title: 'Kinoabend', text: 'Beide wischen am eigenen Gerät. Sagt ihr beide Ja, geht der Vorhang auf.', picture: { frame: 'phone', icon: ConfirmationNumberOutlined, badge: CheckRounded } },
    ],
  },
  {
    id: 'shared-links', adultsOnly: true, title: 'Alben teilen', summary: 'Ein Link für Oma und Opa, ganz ohne Anmeldung.', icon: ShareOutlined, action: { label: 'Geteilte Links öffnen', to: '/memories/links' },
    steps: [
      { title: 'Link erstellen', text: 'Bei den Fotoalben auf die Kette tippen, dann „Neuer Link“. Alle Alben oder nur einzelne.', picture: { frame: 'phone', icon: ShareOutlined, badge: AddRounded } },
      { title: 'Verschicken', text: 'Kopieren und in den Chat einfügen. Eine PIN schützt zusätzlich, wenn ihr mögt.', picture: { frame: 'phone', icon: LockOutlined, badge: CheckRounded } },
      { title: 'Im Blick behalten', text: 'Unter „Geteilte Links“ seht ihr, was gilt und wann es zuletzt geöffnet wurde. Beenden geht jederzeit.', picture: { frame: 'sheet', icon: ShareOutlined, badge: AccessTimeRounded } },
    ],
  },
  {
    id: 'mobile', title: 'FamilyHub aufs Handy', summary: 'Einmal scannen, dann ist das Handy dabei.', icon: SmartphoneOutlined, action: { label: 'Zur Familie', to: '/family' },
    steps: [
      { title: 'Person wählen', text: 'Ein Elternteil öffnet „Familie“ und tippt auf „Handy verbinden“.', picture: { frame: 'desk', icon: PeopleOutlined, badge: SmartphoneOutlined } },
      { title: 'Code scannen', text: 'Mit der Handykamera. Der Code gilt nur einmal und zehn Minuten lang.', picture: { frame: 'phone', icon: QrCode2Rounded, badge: PhotoCameraOutlined } },
      { title: 'Symbol ablegen', text: 'Wähle im Browsermenü „Zum Startbildschirm“. Fertig.', picture: { frame: 'phone', icon: HomeOutlined, badge: AddRounded } },
    ],
  },
  {
    id: 'kid-icon', title: 'Kinder ohne PIN', summary: 'Ein eigenes Symbol, ein Tipp, und dein Kind ist drin.', icon: KeyOutlined, action: { label: 'Zur Familie', to: '/family' },
    steps: [
      { title: 'Einmal anmelden', text: 'Am Tablet das Kind antippen und die PIN eingeben. Oder unter „Familie“ auf „Handy verbinden“ tippen.', picture: { frame: 'desk', icon: PeopleOutlined, badge: CheckRounded } },
      { title: 'Symbol ablegen', text: 'FamilyHub zeigt gleich danach, wie es geht: im Browsermenü „Zum Startbildschirm“ wählen.', picture: { frame: 'phone', icon: HomeOutlined, badge: AddRounded } },
      { title: 'Tablet verloren?', text: 'Unter „Familie“ das Gerät abmelden. Auch eine neue PIN macht das Symbol ungültig.', picture: { frame: 'desk', icon: SmartphoneOutlined, badge: LockOutlined } },
    ],
  },
  {
    id: 'front-door', title: 'Die Haustür', summary: 'Am Handy: Finger auf die Tür, und du bist drin.', icon: FingerprintRounded, action: { label: 'Zu den Einstellungen', to: '/settings' },
    steps: [
      { title: 'Angemeldet bleiben', text: 'Mit dem Häkchen bleibt dein Gerät dabei. FamilyHub öffnet sich dann direkt.', picture: { frame: 'phone', icon: HomeOutlined, badge: CheckRounded } },
      { title: 'Finger einrichten', text: 'Nach dem ersten Anmelden einmal auflegen. Später geht es in den Einstellungen unter „Haustür“.', picture: { frame: 'phone', icon: FingerprintRounded, badge: AddRounded } },
      { title: 'Handy verloren?', text: 'Unter „Familie“ das Gerät abmelden. Dann öffnet es auch mit Finger nicht mehr.', picture: { frame: 'desk', icon: SmartphoneOutlined, badge: LockOutlined } },
    ],
  },
  {
    id: 'undo', title: 'Vertippt? Zurückholen', summary: 'Ein falscher Tipp ist kein Problem.', icon: UndoRounded,
    steps: [
      { title: 'Nach unten schauen', text: 'Nach dem Abhaken oder Löschen erscheint unten „Rückgängig“.', picture: { frame: 'phone', icon: CheckBoxOutlined, badge: UndoRounded } },
      { title: 'Kurz Zeit', text: 'Der kleine Kreis zeigt, wie viele Sekunden du noch hast.', picture: { frame: 'desk', icon: AccessTimeRounded, badge: UndoRounded } },
      { title: 'Endgültig? Wir fragen', text: 'Was sich nicht zurückholen lässt, musst du vorher bestätigen.', picture: { frame: 'sheet', icon: DeleteOutlineRounded, badge: HelpOutlineRounded } },
    ],
  },
  {
    id: 'rights', title: 'Wer darf was?', summary: 'Drei Rollen, klar verteilt.', icon: KeyOutlined, action: { label: 'Zur Familie', to: '/family' },
    steps: [
      { title: 'Kinder', text: 'haken ab, tragen ein und sammeln Sterne.', picture: { frame: 'sheet', icon: StarBorderRounded, badge: CheckRounded } },
      { title: 'Elternteile', text: 'planen, vergeben Aufgaben und verwalten die Familie.', picture: { frame: 'sheet', icon: CalendarTodayOutlined, badge: EditOutlined } },
      { title: 'Admins', text: 'kümmern sich zusätzlich um Kalender, Geräte und Sicherungen.', picture: { frame: 'sheet', icon: TuneRounded, badge: KeyOutlined } },
    ],
  },
];
