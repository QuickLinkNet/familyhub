import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { joinQuantity, scaleQuantity, splitQuantity } from '../src/features/meals/utils/quantity.ts';
import { shelfFor } from '../src/features/meals/utils/shelves.ts';

const cases = JSON.parse(readFileSync(new URL('../api/tests/fixtures/quantities.json', import.meta.url), 'utf8')) as { quantity: string; factor: number; expected: string }[];

test('quantities scale exactly like on the server', () => {
  for (const { quantity, factor, expected } of cases) assert.equal(scaleQuantity(quantity, factor), expected, `${quantity} × ${factor}`);
});

test('splitting and joining keeps every old value', () => {
  assert.deepEqual(splitQuantity('500 g'), { amount: '500', unit: 'g' });
  assert.deepEqual(splitQuantity('500g'), { amount: '500', unit: 'g' });
  assert.deepEqual(splitQuantity('3–4 Stück'), { amount: '3–4', unit: 'Stück' });
  assert.deepEqual(splitQuantity('Prise'), { amount: '', unit: 'Prise' });
  assert.deepEqual(splitQuantity('2 Gläser'), { amount: '2 Gläser', unit: 'ohne' });
  assert.deepEqual(splitQuantity('1 Handvoll'), { amount: '1 Handvoll', unit: 'ohne' });
  assert.deepEqual(splitQuantity(null), { amount: '', unit: 'ohne' });
  for (const value of ['500 g', '6', '', 'Prise', '2 Gläser', 'nach Geschmack', '1 1/2 EL', '1 kl. Dose']) {
    const { amount, unit } = splitQuantity(value);
    assert.equal(joinQuantity(amount, unit), value);
  }
});

test('ingredients find their shelf', () => {
  const expected = {
    Mehl: 'PANTRY', Zwiebeln: 'PRODUCE', Eier: 'DAIRY', Mineralwasser: 'DRINKS', Butter: 'DAIRY', 'Emmentaler, gerieben': 'DAIRY', Muskat: 'PANTRY',
    Apfelsaft: 'DRINKS', Äpfel: 'PRODUCE', Kokosmilch: 'PANTRY', 'Passierte Tomaten': 'PANTRY', Tomaten: 'PRODUCE', Reis: 'PANTRY', Eis: 'FROZEN',
    Hackfleisch: 'MEAT', 'TK Erbsen': 'FROZEN', Brötchen: 'BAKERY', Kartoffelbrei: 'OTHER', Seife: 'OTHER',
  };
  for (const [name, shelf] of Object.entries(expected)) assert.equal(shelfFor(name), shelf, name);
});
