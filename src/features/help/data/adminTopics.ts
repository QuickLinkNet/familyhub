import {
  AccessTimeRounded, AddRounded, AutoAwesomeOutlined, BeachAccessOutlined, CheckRounded, ContentCopyRounded, FileDownloadOutlined, FileUploadOutlined,
  GppGoodOutlined, Google, HomeOutlined, Inventory2Outlined, KeyOutlined, LinkRounded, LocalMoviesOutlined, LockOutlined, MapOutlined, NotificationsNoneRounded,
  SearchRounded, SyncRounded, TuneRounded, UndoRounded,
} from '@mui/icons-material';
import type { HelpTopic } from '../types/help';

/** Anleitungen nur für Admins. Wer eine Funktion ändert, prüft hier auch ihren Text. */
export const adminTopics: HelpTopic[] = [
  {
    id: 'google-calendar', adminOnly: true, title: 'Google Kalender verbinden', summary: 'Einmal einrichten, dann laufen Termine in beide Richtungen.', icon: Google, action: { label: 'Google öffnen', to: '/admin?feld=google' },
    steps: [
      { title: 'Bei Google vorbereiten', text: 'Der Assistent führt dich durch sechs kurze Schritte.', picture: { frame: 'desk', icon: TuneRounded, badge: Google } },
      { title: 'Zugang eintragen', text: 'Client-ID und Secret kopieren. Beides wird verschlüsselt gespeichert.', picture: { frame: 'sheet', icon: KeyOutlined, badge: ContentCopyRounded } },
      { title: 'Anmelden und wählen', text: 'Mit Google anmelden und die gewünschten Kalender einschalten.', picture: { frame: 'calendar', icon: SyncRounded, badge: CheckRounded } },
    ],
  },
  {
    id: 'holidays', adminOnly: true, title: 'Ferien und Feiertage', summary: 'Bundesland wählen, den Rest macht FamilyHub.', icon: BeachAccessOutlined, action: { label: 'Ferien öffnen', to: '/admin?feld=ferien' },
    steps: [
      { title: 'Bundesland wählen', text: 'Ferien und manche Feiertage sind überall anders.', picture: { frame: 'sheet', icon: MapOutlined, badge: CheckRounded } },
      { title: 'Vorschau prüfen', text: 'Du siehst die Termine, bevor etwas gespeichert wird.', picture: { frame: 'calendar', icon: BeachAccessOutlined, badge: SearchRounded } },
      { title: 'Läuft von allein', text: 'Ist der Anbieter nicht erreichbar, bleibt der letzte Stand stehen.', picture: { frame: 'calendar', icon: SyncRounded, badge: AccessTimeRounded } },
    ],
  },
  {
    id: 'push', adminOnly: true, title: 'Nachrichten aufs Handy', summary: 'Erinnerungen kommen an, auch wenn die App zu ist.', icon: NotificationsNoneRounded, action: { label: 'Nachrichten öffnen', to: '/admin?feld=nachrichten' },
    steps: [
      { title: 'Am Handy erlauben', text: 'In den Einstellungen „Auf diesem Gerät melden“ einschalten.', picture: { frame: 'phone', icon: NotificationsNoneRounded, badge: CheckRounded } },
      { title: 'Wecker stellen', text: 'Die geheime Adresse beim Hosting eintragen, alle fünf Minuten.', picture: { frame: 'server', icon: AccessTimeRounded, badge: LinkRounded } },
      { title: 'Ausprobieren', text: 'Mit „Jetzt prüfen“ siehst du sofort, ob etwas ankommt.', picture: { frame: 'phone', icon: AutoAwesomeOutlined, badge: CheckRounded } },
    ],
  },
  {
    id: 'cinema-source', adminOnly: true, title: 'Filmdatenbank verbinden', summary: 'Einmal einrichten, dann kommen Plakate und Trailer von allein.', icon: LocalMoviesOutlined, action: { label: 'Heimkino öffnen', to: '/cinema' },
    steps: [
      { title: 'Konto anlegen', text: 'Bei themoviedb.org, kostenlos. In den Kontoeinstellungen den Bereich „API“ öffnen.', picture: { frame: 'desk', icon: LocalMoviesOutlined, badge: AddRounded } },
      { title: 'Schlüssel kopieren', text: 'Einen Zugang für private Nutzung anfordern und den Schlüssel kopieren.', picture: { frame: 'sheet', icon: KeyOutlined, badge: ContentCopyRounded } },
      { title: 'Im Heimkino einfügen', text: 'Oben rechts auf die Regler, dann „Filmdatenbank“. Er wird verschlüsselt gespeichert.', picture: { frame: 'server', icon: LockOutlined, badge: CheckRounded } },
    ],
  },
  {
    id: 'backups', adminOnly: true, title: 'Daten sichern', summary: 'Damit nichts verloren geht, wenn mal etwas schiefläuft.', icon: GppGoodOutlined, action: { label: 'Sicherung öffnen', to: '/admin?feld=sicherung' },
    steps: [
      { title: 'Regelmäßig sichern', text: 'Am besten einmal im Monat und vor größeren Änderungen.', picture: { frame: 'server', icon: GppGoodOutlined, badge: AddRounded } },
      { title: 'Kopie mitnehmen', text: 'Lade die Sicherung herunter und lege sie woanders ab.', picture: { frame: 'desk', icon: FileDownloadOutlined, badge: HomeOutlined } },
      { title: 'Zurückholen', text: 'Vorher wird der heutige Stand automatisch gesichert.', picture: { frame: 'server', icon: UndoRounded, badge: CheckRounded } },
    ],
  },
  {
    id: 'archive', adminOnly: true, title: 'Umzug auf einen neuen Server', summary: 'Das Komplettarchiv packt euren Familienstand in eine Datei.', icon: Inventory2Outlined, action: { label: 'Sicherung öffnen', to: '/admin?feld=sicherung' },
    warning: 'Albumfotos und Videos stecken nicht im Archiv. Lade dafür zusätzlich ihre Teile herunter.',
    steps: [
      { title: 'Archiv laden', text: 'Darin sind Familiendaten, Wand- und Rezeptfotos. Album-Medien lädst du als Teile.', picture: { frame: 'server', icon: Inventory2Outlined, badge: FileDownloadOutlined } },
      { title: 'Gut verwahren', text: 'Behandle die Datei wie ein Passwort.', picture: { frame: 'sheet', icon: LockOutlined, badge: KeyOutlined } },
      { title: 'Neu einspielen', text: 'Erst das Archiv hochladen und bestätigen, dann die Teile.', picture: { frame: 'server', icon: FileUploadOutlined, badge: CheckRounded } },
    ],
  },
];
