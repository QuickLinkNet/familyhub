/**
 * Mengen aus Rezepten: „500 g“, „1/2 TL“, „1 1/2 EL“, „3–4 Stück“.
 * Gegenstück am Server: api/core/QuantityScaler.php, beide prüft api/tests/fixtures/quantities.json.
 */
const number = String.raw`\d+\s+\d+\s*\/\s*\d+|\d+\s*\/\s*\d+|\d+(?:[.,]\d+)*`;
const amountPattern = new RegExp(`^(${number})(?:(\\s*[–-]\\s*)(${number}))?(.*)$`, 'u');
const fractions: Record<string, string> = { '½': '1/2', '¼': '1/4', '¾': '3/4', '⅓': '1/3', '⅔': '2/3' };

function parseNumber(text: string): number | null {
  const fraction = /^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/.exec(text);
  if (fraction) return Number(fraction[3]) === 0 ? null : Number(fraction[1] ?? 0) + Number(fraction[2]) / Number(fraction[3]);
  // „1.500“ ist eintausendfünfhundert, „0.125“ ein Achtel.
  if (/^[1-9]\d{0,2}(?:\.\d{3})+$/.test(text)) return Number(text.replaceAll('.', ''));
  const value = Number(text.replaceAll(',', '.'));
  return Number.isNaN(value) ? null : value;
}

const formatNumber = (value: number) => String(Math.round(Number((value * 100).toPrecision(12))) / 100).replace('.', ',');

export function scaleQuantity(quantity: string, factor: number): string {
  if (Math.abs(factor - 1) < 0.0001) return quantity;
  const match = amountPattern.exec(quantity.replace(/[½¼¾⅓⅔]/gu, sign => ` ${fractions[sign]}`).trim());
  if (!match) return quantity;
  const [, from, separator, to, rest] = match;
  const first = parseNumber(from);
  const second = to === undefined ? null : parseNumber(to);
  if (first === null || (to !== undefined && second === null)) return quantity;
  return `${formatNumber(first * factor)}${second === null ? '' : `${separator}${formatNumber(second * factor)}`}${rest}`;
}

export const noUnit = 'ohne';
export const units = ['g', 'kg', 'ml', 'l', 'Stück', 'EL', 'TL', 'Prise', 'Bund', 'Packung', 'Dose', 'Becher', 'Zehe', 'Scheibe', noUnit];
export const maxQuantityLength = 30;

/** „500 g“ wird zu 500 und g. Was keine bekannte Einheit hat, bleibt unverändert in der Menge stehen. */
export function splitQuantity(quantity: string | null): { amount: string; unit: string } {
  const text = (quantity ?? '').trim();
  const unit = units.find(item => item !== noUnit && (text === item || (text.endsWith(item) && /[\d\s½¼¾⅓⅔]$/u.test(text.slice(0, -item.length)))));
  return unit ? { amount: text.slice(0, -unit.length).trim(), unit } : { amount: text, unit: noUnit };
}

export const joinQuantity = (amount: string, unit: string) => [amount.trim(), unit === noUnit ? '' : unit].filter(Boolean).join(' ');
