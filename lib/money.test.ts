import test from 'node:test';
import assert from 'node:assert/strict';
import { addDecimal8, formatCurrencyAmount, multiplyDecimal8 } from './money.ts';

test('decimal helpers avoid floating point drift', () => {
  assert.equal(addDecimal8(['0.1', '0.2']), '0.3');
  assert.equal(multiplyDecimal8('19.99', '3'), '59.97');
});

test('AFN hides decimals and USD keeps two display digits', () => {
  assert.equal(formatCurrencyAmount('7000.4', 'AFN'), '7,000 AFN');
  assert.equal(formatCurrencyAmount('1250.5', 'USD'), '$1,250.50');
});
