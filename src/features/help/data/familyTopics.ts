import {
  AccessTimeRounded, AddRounded, ArrowBackRounded, ArrowForwardRounded, CalendarTodayOutlined, CheckBoxOutlined, CheckRounded, ConfirmationNumberOutlined, DeleteOutlineRounded,
  EditOutlined, FormatListBulletedRounded, LocalFireDepartmentRounded, LocalMoviesOutlined, SearchRounded, HelpOutlineRounded, HomeOutlined, KeyOutlined, LockOutlined, MoreHorizRounded, PeopleOutlined, PhotoCameraOutlined, PushPinOutlined,
  QrCode2Rounded, SmartphoneOutlined, StarBorderRounded, TuneRounded, UndoRounded,
} from '@mui/icons-material';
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
    id: 'cinema', adultsOnly: true, title: 'Das Heimkino', summary: 'Eure Merkliste für Filme und Serien. Kinder sehen sie nicht.', icon: LocalMoviesOutlined, action: { label: 'Zum Heimkino', to: '/cinema' },
    credits: { logo: 'atelier/tmdb-logo.svg', text: 'Filmdaten und Bilder: TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB. „Läuft bei“: JustWatch.', label: 'themoviedb.org', href: 'https://www.themoviedb.org' },
    steps: [
      { title: 'Titel eintippen', text: 'Plakat, Trailer und Handlung kommen von allein.', picture: { frame: 'desk', icon: SearchRounded, badge: AddRounded } },
      { title: 'Flammen vergeben', text: 'Jeder sagt, wie dringend es ist. Daraus entstehen eure Top 10.', picture: { frame: 'phone', icon: LocalFireDepartmentRounded, badge: PeopleOutlined } },
      { title: 'Kinoabend', text: 'Beide wischen am eigenen Gerät. Sagt ihr beide Ja, geht der Vorhang auf.', picture: { frame: 'phone', icon: ConfirmationNumberOutlined, badge: CheckRounded } },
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
