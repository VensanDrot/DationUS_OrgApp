import test from 'node:test';
import assert from 'node:assert/strict';
import { cardBrandKey, cardBrandAsset } from '../src/lib/cardBrands.ts';

test('card brands normalize provider spellings and aliases', () => {
  for (const [input, expected] of [['VISA','visa'],['Master Card','mastercard'],['american_express','amex'],['Diners Club','diners'],['UnionPay','unionpay'],['JCB','jcb']]) {
    assert.equal(cardBrandKey(input), expected);
    assert.match(cardBrandAsset(input), /^<svg /);
  }
});
test('missing and unrecognized brands keep a generic card without remote lookups', () => {
  for (const input of [null, undefined, '', 'unknown', '__proto__', 'constructor', 'https://example.com/card.svg']) {
    assert.equal(cardBrandKey(input), 'generic');
    assert.equal(cardBrandAsset(input), cardBrandAsset('generic'));
  }
});
