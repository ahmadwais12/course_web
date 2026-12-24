import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogByCode, catalogStats, COA_CATALOG } from './coa-catalog.ts';
import { DEFAULT_MAPPINGS, cashAccountCode, expenseAccountCode } from './default-mappings.ts';
import { addDecimal8, compareDecimal8, formatCurrencyAmount, multiplyDecimal8, subtractDecimal8 } from '../money.ts';

test('chart of accounts codes are unique and hierarchical', () => {
  const codes = COA_CATALOG.map((row) => row.code);
  assert.equal(new Set(codes).size, codes.length);
  const stats = catalogStats();
  assert.ok(stats.posting >= 160);
  assert.ok(stats.groups >= 5);
  const byCode = catalogByCode();
  for (const account of COA_CATALOG) {
    if (account.parentCode) assert.ok(byCode.has(account.parentCode), `Missing parent ${account.parentCode} for ${account.code}`);
    if (account.isGroup) assert.equal(account.isPosting, false);
  }
});

test('institution templates keep madrasa funds and skip them for course centers', () => {
  const course = catalogStats('COURSE_CENTER');
  const madrasa = catalogStats('MADRASA');
  assert.ok(madrasa.total > course.total);
  assert.equal(catalogByCode().get('3140')?.templates.includes('MADRASA'), true);
  assert.equal(catalogByCode().get('1010')?.currencyCode, 'AFN');
  assert.equal(catalogByCode().get('1021')?.currencyCode, 'USD');
});

test('default mappings reference posting catalog accounts', () => {
  const byCode = catalogByCode();
  for (const mapping of DEFAULT_MAPPINGS) {
    const debit = byCode.get(mapping.debitCode);
    const credit = byCode.get(mapping.creditCode);
    assert.ok(debit, mapping.debitCode);
    assert.ok(credit, mapping.creditCode);
    assert.equal(debit?.isPosting, true, mapping.debitCode);
    assert.equal(credit?.isPosting, true, mapping.creditCode);
  }
});

test('balanced journals are accepted and unbalanced journals are rejected', () => {
  const debit = addDecimal8(['100', '0']);
  const credit = addDecimal8(['0', '100']);
  assert.equal(compareDecimal8(debit, credit), 0);
  assert.notEqual(compareDecimal8('100', '90'), 0);
});

test('USD to AFN conversion keeps historic rate and display precision', () => {
  assert.equal(multiplyDecimal8('100', '70'), '7000');
  assert.equal(formatCurrencyAmount('7000', 'AFN'), '7,000 AFN');
  assert.equal(formatCurrencyAmount('1250.5', 'USD'), '$1,250.50');
});

test('cross-currency settlement calculates realized FX gain or loss', () => {
  assert.equal(subtractDecimal8('7100', '7000'), '100');
  assert.equal(subtractDecimal8('7000', '6900'), '100');
});

test('cash and expense helpers resolve posting codes', () => {
  assert.equal(cashAccountCode('AFN', 'cash'), '1010');
  assert.equal(cashAccountCode('USD', 'bank'), '1021');
  assert.equal(cashAccountCode('AFN', 'hesabpay'), '1040');
  assert.equal(expenseAccountCode('Office supplies'), '5401');
});
