import type { SupabaseClient } from '@supabase/supabase-js';
import { COA_CATALOG, isAccountEnabledForTemplate } from './coa-catalog';
import { DEFAULT_MAPPINGS } from './default-mappings';
import type { InstitutionTemplate } from './types';
import { INSTITUTION_TEMPLATES } from './types';

type Admin = SupabaseClient;

const COST_CENTERS = [
  ['ADMIN', 'Administration'],
  ['ENG', 'English Department'],
  ['CS', 'Computer Science Department'],
  ['IELTS', 'IELTS Program'],
  ['TOEFL', 'TOEFL Program'],
  ['DEL', 'DEL Program'],
  ['ACAD', 'Academic Department'],
  ['HR', 'HR Department'],
  ['FIN', 'Finance Department'],
  ['LIB', 'Library'],
  ['LAB', 'Laboratory'],
  ['KIT', 'Kitchen'],
] as const;

export function assertTemplate(value: string): InstitutionTemplate {
  if (!INSTITUTION_TEMPLATES.includes(value as InstitutionTemplate)) {
    throw new Error('Choose a valid institution accounting template.');
  }
  return value as InstitutionTemplate;
}

export async function initializeTenantAccounting(
  admin: Admin,
  tenantId: string,
  userId: string,
  template: InstitutionTemplate
) {
  const now = new Date().toISOString();
  const { data: existing, error: existingError } = await admin
    .from('accounts')
    .select('id, account_code, name')
    .eq('tenant_id', tenantId);
  if (existingError) throw new Error(existingError.message);
  const existingRows = (existing ?? []) as { id: string; account_code: string | null; name?: string }[];
  const existingByCode = new Map(
    existingRows.filter((row) => row.account_code).map((row) => [String(row.account_code), row.id])
  );

  const toInsert = COA_CATALOG.filter((account) => !existingByCode.has(account.code)).map((account, index) => ({
    tenant_id: tenantId,
    account_code: account.code,
    name: account.name,
    name_dr: account.nameDr,
    account_type: account.accountClass,
    account_class: account.accountClass,
    account_group: account.accountGroup,
    subtype: account.accountType,
    normal_balance: account.normalBalance,
    description: account.description,
    is_system: true,
    is_active: isAccountEnabledForTemplate(account, template),
    is_group_account: account.isGroup,
    is_posting_account: account.isPosting,
    allow_reconciliation: account.allowReconciliation,
    currency_code: account.currencyCode,
    institution_types: account.templates === 'all' ? [...INSTITUTION_TEMPLATES] : account.templates,
    display_order: Number(account.code) || index * 10,
    created_at: now,
    updated_at: now,
  }));

  if (toInsert.length) {
    const { error } = await admin.from('accounts').insert(toInsert);
    if (error) throw new Error(error.message);
  }

  const { data: accounts, error: accountsError } = await admin
    .from('accounts')
    .select('id, account_code, name')
    .eq('tenant_id', tenantId);
  if (accountsError) throw new Error(accountsError.message);
  const accountRows = (accounts ?? []) as { id: string; account_code: string | null; name: string }[];
  const idByCode = new Map(
    accountRows.filter((row) => row.account_code).map((row) => [String(row.account_code), row.id])
  );
  const nameByCode = new Map(
    accountRows.filter((row) => row.account_code).map((row) => [String(row.account_code), row.name])
  );

  for (const account of COA_CATALOG) {
    const id = idByCode.get(account.code);
    const parentId = account.parentCode ? idByCode.get(account.parentCode) ?? null : null;
    if (!id) continue;
    if (nameByCode.get(account.code) !== account.name) continue;
    await admin
      .from('accounts')
      .update({
        parent_account_id: parentId,
        is_group_account: account.isGroup,
        is_posting_account: account.isPosting,
        allow_reconciliation: account.allowReconciliation,
        account_class: account.accountClass,
        account_group: account.accountGroup,
        name_dr: account.nameDr,
        currency_code: account.currencyCode,
        updated_at: now,
      })
      .eq('id', id)
      .eq('tenant_id', tenantId);
  }

  const mappingRows = DEFAULT_MAPPINGS.map((mapping) => ({
    tenant_id: tenantId,
    module: mapping.module,
    transaction_type: mapping.transactionType,
    category: mapping.category,
    debit_account_id: idByCode.get(mapping.debitCode) ?? null,
    credit_account_id: idByCode.get(mapping.creditCode) ?? null,
    debit_account_code: mapping.debitCode,
    credit_account_code: mapping.creditCode,
    institution_type: template,
    currency_policy: mapping.currencyPolicy,
    is_active: true,
    description: mapping.description,
    created_at: now,
    updated_at: now,
  })).filter((row) => row.debit_account_id && row.credit_account_id);

  for (const row of mappingRows) {
    const { data: current } = await admin
      .from('account_mappings')
      .select('id')
      .eq('tenant_id', tenantId)
      .eq('module', row.module)
      .eq('transaction_type', row.transaction_type)
      .maybeSingle();
    if (!current) {
      const { error } = await admin.from('account_mappings').insert(row);
      if (error) throw new Error(error.message);
    }
  }

  for (const [code, name] of [
    ['AFN', 'Afghan Afghani'],
    ['USD', 'United States Dollar'],
  ] as const) {
    const { data: currency } = await admin
      .from('finance_currencies')
      .select('id')
      .eq('tenant_id', tenantId)
      .eq('code', code)
      .maybeSingle();
    if (!currency) {
      await admin.from('finance_currencies').insert({
        tenant_id: tenantId,
        code,
        name,
        symbol: code === 'USD' ? '$' : 'AFN',
        decimal_precision: code === 'USD' ? 2 : 0,
        display_format: code === 'USD' ? '$#,##0.00' : '#,##0 AFN',
        is_active: true,
        is_default: code === 'AFN',
        is_base: code === 'AFN',
      });
    }
  }

  for (const [code, name] of COST_CENTERS) {
    const { data: center } = await admin
      .from('cost_centers')
      .select('id')
      .eq('tenant_id', tenantId)
      .eq('code', code)
      .maybeSingle();
    if (!center) {
      await admin.from('cost_centers').insert({ tenant_id: tenantId, code, name, is_active: true });
    }
  }

  const bankSeeds = [
    { code: 'CASH-AFN', name: 'Cash in Hand – AFN', account: '1010', currency: 'AFN', kind: 'cash' },
    { code: 'CASH-USD', name: 'Cash in Hand – USD', account: '1011', currency: 'USD', kind: 'cash' },
    { code: 'BANK-AFN', name: 'Main Bank – AFN', account: '1020', currency: 'AFN', kind: 'bank' },
    { code: 'BANK-USD', name: 'Main Bank – USD', account: '1021', currency: 'USD', kind: 'bank' },
  ];
  for (const bank of bankSeeds) {
    const { data: existingBank } = await admin
      .from('finance_bank_accounts')
      .select('id')
      .eq('tenant_id', tenantId)
      .eq('code', bank.code)
      .maybeSingle();
    if (!existingBank && idByCode.get(bank.account)) {
      await admin.from('finance_bank_accounts').insert({
        tenant_id: tenantId,
        code: bank.code,
        name: bank.name,
        gl_account_id: idByCode.get(bank.account),
        currency_code: bank.currency,
        account_kind: bank.kind,
        is_active: true,
      });
    }
  }

  const funds = [
    { code: 'GEN', name: 'General Institutional Fund', account: '3100', restricted: false },
    { code: 'EDU', name: 'Restricted Education Fund', account: '3110', restricted: true },
    { code: 'SCH', name: 'Scholarship Fund', account: '3120', restricted: true },
    { code: 'DON', name: 'Donations Fund', account: '3130', restricted: false },
    { code: 'ZAK', name: 'Zakat Fund', account: '3140', restricted: true },
    { code: 'WAQF', name: 'Waqf Fund', account: '3150', restricted: true },
  ];
  for (const fund of funds) {
    if (template !== 'MADRASA' && (fund.code === 'ZAK' || fund.code === 'WAQF')) continue;
    const { data: existingFund } = await admin
      .from('finance_funds')
      .select('id')
      .eq('tenant_id', tenantId)
      .eq('code', fund.code)
      .maybeSingle();
    if (!existingFund) {
      await admin.from('finance_funds').insert({
        tenant_id: tenantId,
        code: fund.code,
        name: fund.name,
        gl_account_id: idByCode.get(fund.account) ?? null,
        is_restricted: fund.restricted,
        is_active: true,
      });
    }
  }

  await admin.from('tenant_accounting_settings').upsert({
    tenant_id: tenantId,
    template_code: template,
    initialized_at: now,
    initialized_by: userId,
    require_journal_approval: false,
    updated_at: now,
  });

  await admin.from('accounting_audit_logs').insert({
    tenant_id: tenantId,
    actor_id: userId,
    action: 'accounting_initialized',
    entity_type: 'tenant',
    entity_id: tenantId,
    details: { template, createdAccounts: toInsert.length },
  });

  return { createdAccounts: toInsert.length, totalAccounts: idByCode.size, template };
}
