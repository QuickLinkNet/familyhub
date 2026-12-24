import { cardCatalogue } from './cardCatalogue';

const keys = ['selbst-anziehen', 'ranzen-packen', 'zaehne-putzen-abends', 'hausaufgaben-machen', 'tisch-decken', 'gemuese-essen', 'spielzeug-aufraeumen', 'bitte-und-danke-sagen'];

/** Acht Karten für den Anfang, quer durch den Tag. */
export const starterCards = cardCatalogue.filter(card => keys.includes(card.key));
