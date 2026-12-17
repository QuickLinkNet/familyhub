import type { ReactNode } from 'react';

interface GoogleSetupStep {
  title: string;
  text: ReactNode;
  link?: { label: string; href: string };
  /** Werte zum Kopieren, `callback` ist die eigene Rückkehradresse. */
  copy?: { label: string; value: string }[] | 'callback';
  hint?: string;
  warning?: string;
}

/** Sechs Schritte bei Google. Der letzte ist das Formular für die Zugangsdaten. */
export const googleSetupSteps: GoogleSetupStep[] = [
  {
    title: 'Projekt und Calendar API',
    text: 'Wähle in Google Cloud ein bestehendes Projekt oder erstelle ein neues. Aktiviere anschließend die Google Calendar API.',
    link: { label: 'Calendar API öffnen', href: 'https://console.cloud.google.com/apis/library/calendar-json.googleapis.com' },
    hint: 'Diese Einrichtung ist nur einmal nötig.',
  },
  {
    title: 'App-Angaben',
    text: <>Trage unter <b>Branding</b> zum Beispiel „FamilyHub“ als App-Namen und deine eigene E-Mail als Supportkontakt ein.</>,
    link: { label: 'Branding öffnen', href: 'https://console.cloud.google.com/auth/branding' },
  },
  {
    title: 'Zielgruppe und Testnutzer',
    text: <>Wähle für normale private Google-Konten <b>Extern</b>. Im Testmodus musst du alle Google-Konten der Familie als Testnutzer hinzufügen.</>,
    link: { label: 'Zielgruppe öffnen', href: 'https://console.cloud.google.com/auth/audience' },
    warning: 'Im Testmodus läuft die Anmeldung nach sieben Tagen ab. Stelle die App für den dauerhaften Betrieb später auf „Produktion“.',
  },
  {
    title: 'Berechtigungen',
    text: <>Füge unter <b>Data Access</b> genau diese beiden Berechtigungen hinzu. FamilyHub kann damit Termine bearbeiten und die Kalenderliste anzeigen.</>,
    link: { label: 'Data Access öffnen', href: 'https://console.cloud.google.com/auth/scopes' },
    copy: [
      { label: 'Termine lesen und bearbeiten', value: 'https://www.googleapis.com/auth/calendar.events' },
      { label: 'Kalenderliste lesen', value: 'https://www.googleapis.com/auth/calendar.calendarlist.readonly' },
    ],
  },
  {
    title: 'Schlüssel erstellen',
    text: <>Lege bei Google unter <b>Clients</b> einen neuen Client vom Typ <b>Webanwendung</b> an. Trage dort genau diese Adresse als Weiterleitungs-URI ein:</>,
    link: { label: 'Clients bei Google öffnen', href: 'https://console.cloud.google.com/auth/clients' },
    copy: 'callback',
    hint: '„Autorisierte JavaScript-Quellen“ darf leer bleiben.',
  },
  {
    title: 'Zugangsdaten eintragen',
    text: 'Kopiere Client-ID und Client-Secret aus Google in die beiden Felder. Danach meldest du dich mit Google an.',
  },
];
