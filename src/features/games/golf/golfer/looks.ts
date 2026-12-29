/** Aussehen als reine Daten: neue Figuren oder Kleidung brauchen keinen neuen Code. */
export type Mood = 'focus' | 'smile' | 'cheer';
export interface Look {
  name: string; size: number; skin: [string, string]; cheek: string; iris: string;
  hair: [string, string]; style: 'pony' | 'messy' | 'buns' | 'bowl'; hat: 'visor' | 'bucket' | 'cap' | 'crown' | 'ears' | 'party' | 'none'; hatTone: [string, string];
  top: [string, string]; trim: string; bottom: [string, string]; skirt: boolean; shoes: string; accent: string;
  /** Eigener Schwung und eigene Siegerpose. Ohne Angabe gilt, was alle können. */
  swing?: SwingId; joy?: JoyId;
  /** Unterscheidet Verkleidungen derselben Figur (wardrobe.ts). */
  key?: string;
}
export type SwingId = 'laessig' | 'wirbel' | 'donner';
export type JoyId = 'verbeugung' | 'flieger' | 'disco' | 'gitarre';
export type PetId = 'igel' | 'krabbe' | 'fuchs' | 'pinguin' | 'drache';
/** Die vier Figuren zum Aussuchen. Dieselben Namen prüft der Server (GolfRules::LOOKS). */
export type Who = 'miriam' | 'jonas' | 'paul' | 'lina';
export const LOOKS: Record<Who, Look> = {
  miriam: { name: 'Miriam', size: 1, skin: ['#f3b58e', '#ffd9b8'], cheek: '#ffab96', iris: '#4f9a5b', hair: ['#a8432a', '#e07a3c'], style: 'pony', hat: 'visor', hatTone: ['#ffffff', '#ff5d6c'],
    top: ['#ff5d6c', '#ff8a86'], trim: '#ffffff', bottom: ['#ffffff', '#f0f4ff'], skirt: true, shoes: '#ff5d6c', accent: '#ffd23e' },
  jonas: { name: 'Jonas', size: 1.12, skin: ['#e9a77c', '#fbcfa6'], cheek: '#f8a78a', iris: '#3b7fc4', hair: ['#4a2c20', '#82502f'], style: 'messy', hat: 'none', hatTone: ['#ffffff', '#ffffff'],
    top: ['#2f7fd1', '#56b0f0'], trim: '#ffd23e', bottom: ['#f3dfb8', '#fff0d0'], skirt: false, shoes: '#ffffff', accent: '#ffd23e' },
  paul: { name: 'Paul', size: 0.88, skin: ['#f0b48c', '#ffdcbc'], cheek: '#ffae98', iris: '#8a5a2c', hair: ['#d99a34', '#ffd169'], style: 'bowl', hat: 'cap', hatTone: ['#2fae76', '#5fd59a'],
    top: ['#ffc52e', '#ffe06a'], trim: '#2fae76', bottom: ['#2b8a86', '#3fb0a6'], skirt: false, shoes: '#ff7a3c', accent: '#ff7a3c' },
  lina: { name: 'Lina', size: 0.82, skin: ['#b87850', '#dc9f74'], cheek: '#d97f62', iris: '#6a3f9c', hair: ['#2d1c2b', '#5b3a52'], style: 'buns', hat: 'none', hatTone: ['#ffffff', '#ffffff'],
    top: ['#9a6bea', '#c3a0ff'], trim: '#ffffff', bottom: ['#7a4fd0', '#a883f0'], skirt: true, shoes: '#ffd23e', accent: '#ffd23e' },
};
export const WHOS = Object.keys(LOOKS) as Who[];
