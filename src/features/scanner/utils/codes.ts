/** Der Probe-Code aus der Anleitung. Er landet nie auf einer Liste. */
export const testCode = '2012345000018';

const checkDigit = (digits: string) => {
  const sum = [...digits].reverse().reduce((total, digit, index) => total + Number(digit) * (index % 2 === 0 ? 3 : 1), 0);
  return String((10 - (sum % 10)) % 10);
};
const isValid = (code: string) => checkDigit(code.slice(0, -1)) === code.slice(-1);

/** Der Kurzcode auf kleinen Packungen, ausgeschrieben als UPC-A. */
function expandUpcE(code: string): string | null {
  const [, system, body, check] = /^([01])(\d{6})(\d)$/.exec(code) ?? [];
  if (!body) return null;
  const [a, b, c, d, e, last] = body;
  const middle = Number(last) <= 2 ? `${a}${b}${last}0000${c}${d}${e}` : last === '3' ? `${a}${b}${c}00000${d}${e}` : last === '4' ? `${a}${b}${c}${d}00000${e}` : `${a}${b}${c}${d}${e}0000${last}`;
  return `${system}${middle}${check}`;
}

/** Eine Schreibweise für alle Lesegeräte: 13 oder 8 Ziffern mit richtiger Prüfziffer, sonst `null`. */
export function cleanCode(raw: string, format?: string): string | null {
  const digits = raw.replace(/[\s-]/g, '');
  const code = format && /upc.?e/i.test(format) && digits.length === 8 ? expandUpcE(digits) : digits;
  if (!code || !/^(\d{8}|\d{12,13})$/.test(code) || !isValid(code)) return null;
  return code.length === 12 ? `0${code}` : code;
}
