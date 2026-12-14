import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  addDecimal8,
  compareDecimal8,
  formatCurrencyAmount,
  multiplyDecimal8,
  normalizeDecimal8,
} from '../../lib/money.ts';

describe('multi-currency decimal precision', () => {
  it('normalizes and rejects values beyond eight decimal places', () => {
    assert.equal(normalizeDecimal8('000125.23000000'), '125.23');
    assert.equal(normalizeDecimal8('0.00000001'), '0.00000001');
    assert.equal(normalizeDecimal8(1e-7), '0.0000001');
    assert.equal(normalizeDecimal8(1e-9), null);
    assert.equal(normalizeDecimal8('1.123456789'), null);
    assert.equal(normalizeDecimal8('-1.00'), null);
  });

  it('multiplies amounts and exchange rates without floating-point drift', () => {
    assert.equal(multiplyDecimal8('100', '70.12345678'), '7012.345678');
    assert.equal(multiplyDecimal8('1.23456789', '70.12345678'), '86.57216808');
    assert.equal(multiplyDecimal8('0.00000001', '70.12345678'), '0.0000007');
  });

  it('adds and compares exact eight-decimal values', () => {
    assert.equal(addDecimal8(['0.1', '0.2', '0.00000001']), '0.30000001');
    assert.equal(compareDecimal8('1.00000001', '1'), 1);
    assert.equal(compareDecimal8('0.99999999', '1'), -1);
    assert.equal(compareDecimal8('1.00000000', '1'), 0);
  });

  it('formats AFN as whole amounts and USD with two decimals without losing large integers', () => {
    assert.equal(formatCurrencyAmount('1250.99', 'AFN'), 'AFN 1,251');
    assert.equal(formatCurrencyAmount('1250.5', 'USD'), 'USD 1,250.50');
    assert.equal(formatCurrencyAmount('9007199254740993.125', 'USD'), 'USD 9,007,199,254,740,993.13');
  });
});
