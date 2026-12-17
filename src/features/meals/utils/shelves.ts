import type { ShoppingCategory } from '../../shopping/types/shopping';

/** Kleine Wörterliste, kein Lexikon. Das längste passende Wort gewinnt: „Kokosmilch“ schlägt „Milch“. */
const words: Partial<Record<ShoppingCategory, string>> = {
  PRODUCE: 'apfel äpfel birne birnen banane bananen beere beeren erdbeeren trauben zitrone zitronen limette limetten orange orangen mandarinen kiwi mango ananas melone pflaumen kirschen pfirsich pfirsiche avocado avocados zwiebel zwiebeln schalotten knoblauch lauch porree tomate tomaten gurke gurken paprika karotte karotten möhre möhren kartoffel kartoffeln süßkartoffel süßkartoffeln kürbis zucchini aubergine auberginen brokkoli blumenkohl rosenkohl rotkohl weißkohl kohl kohlrabi spinat salat rucola feldsalat sellerie fenchel radieschen rettich spargel champignons pilze ingwer chili mais bohnen erbsen petersilie schnittlauch basilikum dill minze koriander rosmarin thymian salbei kräuter suppengrün',
  BAKERY: 'brot brote brötchen baguette toast toastbrot ciabatta brezel brezeln fladenbrot croissant croissants',
  DAIRY: 'milch butter margarine sahne schmand quark joghurt skyr käse emmentaler gouda mozzarella feta parmesan bergkäse frischkäse mascarpone ricotta halloumi camembert fraîche fraiche ei eier eigelb eiweiß hefe tofu buttermilch blätterteig pizzateig',
  MEAT: 'fleisch hackfleisch hack gehacktes rind rindfleisch schwein schweinefleisch hähnchen hähnchenbrust hähnchenbrustfilet huhn pute putenbrust gulasch schnitzel steak speck schinken wurst würstchen salami bratwurst chorizo fisch lachs forelle kabeljau garnelen',
  PANTRY: 'mehl zucker puderzucker vanillezucker salz pfeffer muskat muskatnuss zimt kümmel curry currypulver paprikapulver oregano gewürz öl olivenöl essig nudeln spaghetti penne makkaroni lasagneplatten pasta reis couscous bulgur linsen kichererbsen kidneybohnen haferflocken müsli grieß stärke speisestärke backpulver natron trockenhefe kakao schokolade kuvertüre honig marmelade sirup nüsse haselnüsse walnüsse mandeln rosinen kerne sonnenblumenkerne tomatenmark ketchup senf mayonnaise sojasauce sojasoße brühe gemüsebrühe brühwürfel kokosmilch erdnussbutter thunfisch oliven kapern semmelbrösel paniermehl tortillas wraps zwieback kekse lorbeerblatt lorbeerblätter dosentomaten',
  FROZEN: 'eis pommes fischstäbchen eiswürfel',
  DRINKS: 'wasser mineralwasser saft limo limonade cola bier wein weißwein rotwein sekt tee kaffee espresso',
};
const phrases: [string, ShoppingCategory][] = [['tk ', 'FROZEN'], ['tiefkühl', 'FROZEN'], ['tiefgekühlt', 'FROZEN'], ['gefroren', 'FROZEN'], ['passierte tomaten', 'PANTRY'], ['gehackte tomaten', 'PANTRY'], ['getrocknete tomaten', 'PANTRY'], ['saure sahne', 'DAIRY']];

const shelves = new Map(Object.entries(words).flatMap(([shelf, list]) => list.split(' ').map(word => [word, shelf as ShoppingCategory] as const)));
/** Kurze Wörter wie „ei“ oder „eis“ stecken in zu vielen anderen. */
const shortestEnding = 4;

export function shelfFor(name: string): ShoppingCategory {
  const text = `${name.toLocaleLowerCase('de-DE').trim()} `;
  const phrase = phrases.find(([start]) => text.includes(start));
  if (phrase) return phrase[1];
  for (const word of text.split(/[^\p{L}]+/u).filter(Boolean)) {
    const exact = shelves.get(word);
    if (exact) return exact;
    const ending = [...shelves.keys()].filter(key => key.length >= shortestEnding && word.endsWith(key)).sort((a, b) => b.length - a.length)[0];
    if (ending) return shelves.get(ending)!;
  }
  return 'OTHER';
}
