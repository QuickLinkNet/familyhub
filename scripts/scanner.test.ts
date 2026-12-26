import assert from 'node:assert/strict';
import test from 'node:test';
import type { Product, ScanAnswer } from '../src/features/scanner/types/scan.ts';
import { looksLikeRecipeLink, onlyLink, siteName } from '../src/features/recipe-magnet/utils/links.ts';
import { addToBasket, countThings, takeFromBasket, wasListed } from '../src/features/scanner/utils/basket.ts';
import { cleanCode, testCode } from '../src/features/scanner/utils/codes.ts';
import { eanBars, eanModules } from '../src/features/scanner/utils/ean.ts';
import { noticeText } from '../src/features/scanner/utils/notice.ts';
import { countable } from '../src/features/scanner/utils/quantity.ts';

const product = (code: string): Product => ({ code, name: code, brand: null, amount: null, category: 'PANTRY', photoId: null, source: 'family' });
const answer = (code: string, scanId: string, quantity: string, result: ScanAnswer['result'] = 'added'): ScanAnswer => ({ result, code, scanId, product: product(code), item: { id: `item-${code}`, quantity } });

test('Codes: 13 oder 8 Ziffern mit richtiger Prüfziffer', () => {
  assert.equal(cleanCode('4006381333931'), '4006381333931');
  assert.equal(cleanCode('4006 3813 33931'), '4006381333931');
  assert.equal(cleanCode('4006381333932'), null);
  assert.equal(cleanCode('96385074'), '96385074');
  assert.equal(cleanCode('12345'), null);
  assert.equal(cleanCode(testCode), testCode);
});

test('Codes: UPC-A bekommt eine führende Null, UPC-E wird ausgeschrieben', () => {
  assert.equal(cleanCode('036000291452', 'UPC-A'), '0036000291452');
  assert.equal(cleanCode('04252614', 'upc_e'), '0042100005264');
  assert.equal(cleanCode('04252614', 'UPCE'), '0042100005264');
});

test('Probe-Code: 95 Module mit Rand- und Mittelzeichen', () => {
  const modules = eanModules(testCode);
  assert.equal(modules.length, 95);
  assert.ok(modules.startsWith('101') && modules.endsWith('101') && modules.slice(45, 50) === '01010');
  assert.equal(eanBars(testCode).length, 30);
  assert.equal(eanBars(testCode).filter(bar => bar.isGuard).length, 6);
  assert.equal(eanModules('4006381333931'), '10100011010100111010111101111010001001011001101010100001010000101000010111010010000101100110101');
});

test('Mengen: Stück lassen sich zählen, Gewichte nicht', () => {
  assert.deepEqual(countable('2 Stück'), { count: 2, unit: 'Stück' });
  assert.deepEqual(countable('3 Dosen'), { count: 3, unit: 'Dosen' });
  assert.deepEqual(countable('6'), { count: 6, unit: 'Stück' });
  assert.deepEqual(countable(null), { count: 1, unit: 'Stück' });
  for (const quantity of ['500 g', '1 kg', '1,5 l', 'ein paar']) assert.equal(countable(quantity), null, quantity);
});

test('Runde: ein Produkt bleibt eine Zeile und merkt sich den Anfang', () => {
  const first = addToBasket([], answer('a', 's1', '1 Stück'));
  const second = addToBasket(first, answer('b', 's2', '3 Stück', 'raised'));
  const third = addToBasket(second, answer('a', 's3', '2 Stück', 'raised'));
  assert.deepEqual(third.map(entry => [entry.product.code, entry.quantity, wasListed(entry), entry.scanIds]), [['a', '2 Stück', false, ['s1', 's3']], ['b', '3 Stück', true, ['s2']]]);
  assert.deepEqual(takeFromBasket(third, 'item-a', first[0]).map(entry => entry.quantity), ['1 Stück', '3 Stück']);
  assert.deepEqual(takeFromBasket(second, 'item-b', undefined).map(entry => entry.product.code), ['a']);
  assert.deepEqual([countThings(1), countThings(6)], ['1 Sache', '6 Sachen']);
});

test('Karte: sagt in einem Satz, was passiert ist', () => {
  assert.equal(noticeText(answer('a', 's1', '1 Stück'), 'Wocheneinkauf').text, 'Steht auf „Wocheneinkauf“');
  assert.equal(noticeText(answer('a', 's1', '2 Stück', 'raised'), 'Wocheneinkauf').text, 'Stand schon drauf, jetzt 2 Stück');
  assert.equal(noticeText(answer('a', 's1', '2 Stück', 'missing'), 'Drogerie').tone, 'plain');
});

test('Rezept-Links: auch aus einem geteilten Satz', () => {
  assert.ok(looksLikeRecipeLink('Schau mal: https://topfgucker.example/lasagne'));
  assert.ok(!looksLikeRecipeLink('topfgucker.example'));
  assert.equal(onlyLink('Lecker! https://topfgucker.example/lasagne von Alex'), 'https://topfgucker.example/lasagne');
  assert.equal(siteName('www.topfgucker.example/lasagne?x=1'), 'topfgucker.example');
});
