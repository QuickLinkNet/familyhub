import type { MagnetGroupKey, PlaceKey, TrayMagnet } from '../types/planner';

/** Bild und Text. Ein „+“ vor dem Text macht daraus eine Aufgabe im FamilyHub. */
const entries: Record<Exclude<MagnetGroupKey, 'alltag'>, string> = {
  termine: '🩺 Arzt|🦷 Zahnarzt|💇 Friseur|🗣️ Logopädie|🧩 Ergotherapie|🤸 Physiotherapie|💬 Therapie|🎸 Musikunterricht|✏️ Nachhilfe|🍼 Babysitter|🏫 Elternabend|📅 Termin',
  sport: '👟 Sport|⚽ Fußball|🏀 Basketball|🎾 Tennis|🏊 Schwimmkurs|🤸 Turnen|💃 Tanzen|🩰 Ballett|🐴 Reiten|🚲 Fahrrad fahren|🛼 Inliner fahren|⛸️ Schlittschuh laufen|🛹 Skateboard|🎽 Training|🧗 Klettern',
  freizeit: '🛝 Spielplatz|🎨 Malen|✂️ Basteln|🏊 Schwimmen|🦁 Zoo|🧁 Backen|🍦 Eis essen|📚 Bücherei|🍿 Filmabend|🎲 Spieleabend|🎬 Kino|🌳 Park|🥾 Wandern|🚶 Spaziergang|🌲 Wald|🚴 Fahrradtour|🎒 Ausflug|🧺 Picknick|⛺ Zelten|🍖 Grillen|🪁 Drachen steigen|🐐 Streichelzoo|🎢 Freizeitpark|🎪 Zirkus|🎭 Theater|🏛️ Museum|🐠 Aquarium|🎳 Bowling|⛳ Minigolf|📸 Stadt anschauen|🛍️ Shoppen|🍝 Restaurant|🍕 Essen bestellen|👩‍🍳 Kochen|📖 Vorlesen|🃏 Karten spielen|🎮 Konsole|📺 Medienzeit|🧚 Verkleiden|🟣 Kneten|🎶 Musik machen|🎤 Singen|🤳 Telefonieren|🛏️ Übernachten|🧑‍🤝‍🧑 Freunde treffen|🎉 Fest|🏰 Indoorspielplatz|🚌 Schulausflug|⛪ Kirche|🕌 Moschee|🪂 Freizeit|❓ Überraschung',
  familie: '👵 Oma und Opa|🫂 Onkel und Tante|👧 Cousins|👨‍👩‍👧‍👦 Familienzeit|🥳 Familienfest|🏡 Familie treffen|💜 Mamatag|💙 Papatag',
  aufgaben: '🧹 +Haushalt helfen|🧸 +Aufräumen|🗑️ +Müll rausbringen|🛒 +Einkaufen|🐕 +Gassi gehen|🛁 Baden|💶 Taschengeld|🚗 Autofahrt|🚆 Zugfahrt|🚌 Busfahrt',
  feste: '🎂 Geburtstag|🎈 Geburtstagsparty|🐣 Ostern|🎃 Halloween|🏮 Martinstag|🧦 Nikolaus|🎄 Weihnachten|🎆 Silvester|💐 Muttertag|👔 Vatertag',
  besonders: '🎉 Wochenende|🕯️ Adventssonntag|👋 Besuch|🎒 Erster Schultag|🏁 Letzter Schultag|✏️ Hausaufgaben',
};

/** „Wer ist wo?“ liegt nicht im Kalender. Schule und Ferien kommen von selbst. */
const placeEntries: [PlaceKey, string, string][] = [
  ['WORK', '💼', 'Arbeit'], ['HOME', '🏠', 'Homeoffice'], ['KITA', '🧸', 'Kita'], ['NAP', '😴', 'Mittagsschlaf'], ['HOLIDAY', '🏖️', 'Urlaub'], ['SICK', '🤒', 'Krank'],
];

export const magnetCatalogue: TrayMagnet[] = [
  ...Object.entries(entries).flatMap(([group, list]) => list.split('|').map(entry => {
    const space = entry.indexOf(' ');
    const title = entry.slice(space + 1);
    return { group: group as MagnetGroupKey, icon: entry.slice(0, space), title: title.replace('+', ''), ...(title.startsWith('+') && { asTask: true }) };
  })),
  ...placeEntries.map(([place, icon, title]) => ({ group: 'alltag' as const, icon, title, place })),
];
