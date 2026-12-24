import type { SupabaseClient } from '@supabase/supabase-js';
import { multiplyDecimal8, normalizeDecimal8 } from '@/lib/money';
import { cashAccountCode } from './default-mappings';
import { assertBalanced, normalizeJournalLines } from './journal-balance';
import type { JournalLineInput, PostJournalInput } from './types';

type Admin = SupabaseClient;

type AccountRow = {
  id: string;
  account_code: string | null;
  name: string;
  is_active: boolean | null;
  is_posting_account: boolean | null;
  is_group_account: boolean | null;
  currency_code: string | null;
};

async function tenantFinanceContext(admin: Admin, tenantId: string) {
  const { data, error } = await admin
    .from('tenants')
    .select('settings, base_currency_code')
    .eq('id', tenantId)
    .maybeSingle();
  if (error || !data) throw new Error('Unable to load organization finance settings.');
  const settings = (data as { settings?: { finance?: { fiscalYears?: { startDate: string; endDate: string; status: string }[] } }; base_currency_code?: string });
  return {
    baseCurrencyCode: settings.base_currency_code || 'AFN',
    years: settings.settings?.finance?.fiscalYears ?? [],
  };
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function uuidOrNull(value: string | null | undefined) {
  return value && UUID_PATTERN.test(value) ? value : null;
}

async function writeAudit(
  admin: Admin,
  tenantId: string,
  userId: string,
  action: string,
  entityType: string,
  entityId: string | null,
  details: Record<string, unknown>
) {
  const { error } = await admin.from('accounting_audit_logs').insert({
    tenant_id: tenantId,
    actor_id: userId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    details,
  });
  if (error && !/does not exist|schema cache/i.test(error.message)) {
    throw new Error(error.message);
  }
}

export async function resolveAccountByCode(admin: Admin, tenantId: string, code: string) {
  const { data, error } = await admin
    .from('accounts')
    .select('id, account_code, name, is_active, is_posting_account, is_group_account, currency_code')
    .eq('tenant_id', tenantId)
    .eq('account_code', code)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as AccountRow | null;
}

export async function resolveMappedAccounts(
  admin: Admin,
  tenantId: string,
  module: string,
  transactionType: string,
  fallbackDebit: string,
  fallbackCredit: string
) {
  const { data } = await admin
    .from('account_mappings')
    .select('debit_account_id, credit_account_id, is_active')
    .eq('tenant_id', tenantId)
    .eq('module', module)
    .eq('transaction_type', transactionType)
    .eq('is_active', true)
    .maybeSingle();

  const mapping = data as { debit_account_id: string | null; credit_account_id: string | null } | null;
  const debit =
    mapping?.debit_account_id
      ? mapping.debit_account_id
      : (await resolveAccountByCode(admin, tenantId, fallbackDebit))?.id;
  const credit =
    mapping?.credit_account_id
      ? mapping.credit_account_id
      : (await resolveAccountByCode(admin, tenantId, fallbackCredit))?.id;
  if (!debit || !credit) {
    throw new Error(`Account mapping is incomplete for ${module}.${transactionType}. Initialize the chart of accounts.`);
  }
  return { debitAccountId: debit, creditAccountId: credit };
}

async function nextJournalNo(admin: Admin, tenantId: string, date: string) {
  const stamp = date.replaceAll('-', '');
  const { count } = await admin
    .from('journals')
    .select('id', { count: 'exact', head: true })
    .eq('tenant_id', tenantId)
    .like('journal_no', `JV-${stamp}-%`);
  const seq = String((count ?? 0) + 1).padStart(4, '0');
  return `JV-${stamp}-${seq}`;
}

export async function findExistingPosting(
  admin: Admin,
  tenantId: string,
  sourceModule: string,
  sourceDocumentId: string,
  postingKind: string
) {
  const { data } = await admin
    .from('journals')
    .select('id, journal_no, status, is_posted')
    .eq('tenant_id', tenantId)
    .eq('source_module', sourceModule)
    .eq('source_document_id', sourceDocumentId)
    .eq('posting_kind', postingKind)
    .neq('status', 'reversed')
    .maybeSingle();
  return data as { id: string; journal_no: string | null } | null;
}

export async function postJournal(admin: Admin, input: PostJournalInput) {
  const lines = normalizeJournalLines(input.lines);
  const totals = assertBalanced(lines);
  const ctx = await tenantFinanceContext(admin, input.tenantId);
  const currencyCode = input.currencyCode.toUpperCase();
  const rate = currencyCode === ctx.baseCurrencyCode ? '1' : (normalizeDecimal8(input.exchangeRate) ?? '');
  if (!rate) throw new Error('A valid exchange rate is required.');

  if (input.sourceDocumentId) {
    const existing = await findExistingPosting(
      admin,
      input.tenantId,
      input.sourceModule,
      input.sourceDocumentId,
      input.postingKind
    );
    if (existing) return { id: existing.id, journalNo: existing.journal_no, duplicate: true };
  }

  const years = ctx.years;
  if (years.length) {
    const fiscalYear = years.find((year) => input.date >= year.startDate && input.date <= year.endDate);
    if (!fiscalYear) throw new Error('The posting date is outside configured fiscal years.');
    if (fiscalYear.status === 'Closed' && input.referenceType !== 'opening_balance') {
      throw new Error('This fiscal year is closed.');
    }
  }

  const accountIds = [...new Set(lines.map((line) => line.accountId))];
  const accountsExtended = await admin
    .from('accounts')
    .select('id, account_code, name, is_active, is_posting_account, is_group_account, currency_code')
    .eq('tenant_id', input.tenantId)
    .in('id', accountIds);
  const accountsResult = accountsExtended.error
    ? await admin
        .from('accounts')
        .select('id, account_code, name, is_active')
        .eq('tenant_id', input.tenantId)
        .in('id', accountIds)
    : accountsExtended;
  const accounts = accountsResult.data;
  const accountsError = accountsResult.error;
  if (accountsError) throw new Error(accountsError.message);
  const accountRows = (accounts ?? []) as AccountRow[];
  if (accountRows.length !== accountIds.length) {
    throw new Error('One or more selected accounts are unavailable in this organization.');
  }
  for (const account of accountRows) {
    if (account.is_active === false) throw new Error(`Account ${account.account_code ?? account.name} is inactive.`);
    if (account.is_group_account === true || account.is_posting_account === false) {
      throw new Error(`Group account ${account.account_code ?? account.name} cannot receive journal postings.`);
    }
    if (account.currency_code && account.currency_code !== currencyCode && currencyCode !== ctx.baseCurrencyCode) {
      throw new Error(`Account ${account.account_code} is restricted to ${account.currency_code}.`);
    }
  }

  const status = input.status ?? 'posted';
  const posted = status === 'posted';
  const now = new Date().toISOString();
  const journalNo = await nextJournalNo(admin, input.tenantId, input.date);
  const baseDebit = multiplyDecimal8(totals.debit, rate);
  const baseCredit = multiplyDecimal8(totals.credit, rate);

  const headerPayload = {
    tenant_id: input.tenantId,
    journal_no: journalNo,
    journal_date: input.date,
    posting_date: input.date,
    description: input.description,
    reference_type: input.referenceType,
    reference_id: uuidOrNull(input.sourceDocumentId),
    source_module: input.sourceModule,
    source_document_id: input.sourceDocumentId ?? null,
    posting_kind: input.postingKind,
    branch_id: input.branchId ?? null,
    total_debit: totals.debit,
    total_credit: totals.credit,
    currency_code: currencyCode,
    exchange_rate: rate,
    base_currency_code: ctx.baseCurrencyCode,
    base_total_debit: baseDebit,
    base_total_credit: baseCredit,
    status,
    is_posted: posted,
    posted_at: posted ? now : null,
    posted_by: posted ? input.userId : null,
    created_by: input.userId,
    created_at: now,
    updated_at: now,
  };
  let headerResult = await admin.from('journals').insert(headerPayload).select('id').single();
  if (headerResult.error && /posting_date|source_module|source_document_id|posting_kind|base_total|status|branch_id/i.test(headerResult.error.message)) {
    headerResult = await admin
      .from('journals')
      .insert({
        tenant_id: input.tenantId,
        journal_no: journalNo,
        journal_date: input.date,
        description: input.description,
        reference_type: input.referenceType,
        reference_id: uuidOrNull(input.sourceDocumentId),
        total_debit: totals.debit,
        total_credit: totals.credit,
        currency_code: currencyCode,
        exchange_rate: rate,
        base_currency_code: ctx.baseCurrencyCode,
        is_posted: posted,
        posted_at: posted ? now : null,
        posted_by: posted ? input.userId : null,
        created_by: input.userId,
        created_at: now,
        updated_at: now,
      })
      .select('id')
      .single();
  }
  const header = headerResult.data;
  const headerError = headerResult.error;
  if (headerError || !header) throw new Error(headerError?.message ?? 'Could not create journal.');

  const accountById = new Map(accountRows.map((account) => [account.id, account]));
  const linePayload = lines.map((line) => ({
    tenant_id: input.tenantId,
    journal_id: header.id,
    account_id: line.accountId,
    account_code: accountById.get(line.accountId)?.account_code ?? null,
    description: line.description ?? input.description,
    debit: line.debit,
    credit: line.credit,
    currency_code: currencyCode,
    exchange_rate: rate,
    base_currency_code: ctx.baseCurrencyCode,
    currency_debit: line.debit,
    currency_credit: line.credit,
    base_debit: multiplyDecimal8(line.debit, rate),
    base_credit: multiplyDecimal8(line.credit, rate),
    cost_center_id: line.costCenterId ?? null,
    department_id: line.departmentId ?? null,
    branch_id: line.branchId ?? input.branchId ?? null,
    project_id: line.projectId ?? null,
    fund_id: line.fundId ?? null,
    party_type: line.partyType ?? null,
    party_id: line.partyId ?? null,
    user_id: input.userId,
    created_at: now,
  }));
  let lineResult = await admin.from('journal_entries').insert(linePayload);
  if (lineResult.error && /tenant_id|currency_debit|cost_center_id|department_id|branch_id|project_id|fund_id|party_type|party_id/i.test(lineResult.error.message)) {
    lineResult = await admin.from('journal_entries').insert(
      lines.map((line) => ({
        journal_id: header.id,
        account_id: line.accountId,
        account_code: accountById.get(line.accountId)?.account_code ?? null,
        description: line.description ?? input.description,
        debit: line.debit,
        credit: line.credit,
        currency_code: currencyCode,
        exchange_rate: rate,
        base_currency_code: ctx.baseCurrencyCode,
        base_debit: multiplyDecimal8(line.debit, rate),
        base_credit: multiplyDecimal8(line.credit, rate),
        user_id: input.userId,
        created_at: now,
      }))
    );
  }
  const lineError = lineResult.error;
  if (lineError) {
    await admin.from('journals').delete().eq('id', header.id).eq('tenant_id', input.tenantId);
    throw new Error(lineError.message);
  }

  await writeAudit(admin, input.tenantId, input.userId, posted ? 'journal_posted' : 'journal_saved', 'journal', header.id, {
    journalNo,
    sourceModule: input.sourceModule,
    postingKind: input.postingKind,
    debit: totals.debit,
    credit: totals.credit,
  });

  return { id: header.id as string, journalNo, duplicate: false, debit: totals.debit, credit: totals.credit, baseDebit, baseCredit };
}

export async function reverseJournal(admin: Admin, tenantId: string, userId: string, journalId: string, reason: string) {
  const { data: journal, error } = await admin
    .from('journals')
    .select('*')
    .eq('id', journalId)
    .eq('tenant_id', tenantId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!journal) throw new Error('Journal not found.');
  if (!journal.is_posted) throw new Error('Only posted journals can be reversed.');
  if (journal.status === 'reversed' || journal.reversed_by_id) throw new Error('This journal is already reversed.');

  const { data: lines, error: lineError } = await admin
    .from('journal_entries')
    .select('account_id, description, debit, credit, cost_center_id, department_id, branch_id, project_id, fund_id, party_type, party_id')
    .eq('journal_id', journalId);
  if (lineError) throw new Error(lineError.message);

  const reversal = await postJournal(admin, {
    tenantId,
    userId,
    date: new Date().toISOString().slice(0, 10),
    description: `Reversal of ${journal.journal_no}: ${reason}`,
    sourceModule: String(journal.source_module ?? 'journal'),
    sourceDocumentId: journal.source_document_id ? `${journal.source_document_id}:reversal:${journalId}` : journalId,
    postingKind: 'reversal',
    referenceType: 'reversal',
    currencyCode: String(journal.currency_code ?? 'AFN'),
    exchangeRate: String(journal.exchange_rate ?? '1'),
    lines: ((lines ?? []) as { account_id: string; description: string | null; debit: string | number; credit: string | number }[]).map((line) => ({
      accountId: line.account_id,
      description: `Reversal: ${line.description ?? journal.description}`,
      debit: String(line.credit ?? 0),
      credit: String(line.debit ?? 0),
    })),
  });

  await admin
    .from('journals')
    .update({ status: 'reversed', reversed_by_id: reversal.id, updated_at: new Date().toISOString() })
    .eq('id', journalId)
    .eq('tenant_id', tenantId);
  await admin.from('journals').update({ reversal_of_id: journalId }).eq('id', reversal.id);
  await writeAudit(admin, tenantId, userId, 'journal_reversed', 'journal', journalId, { reason, reversalId: reversal.id });
  return reversal;
}

export async function postMappedPair(
  admin: Admin,
  args: {
    tenantId: string;
    userId: string;
    date: string;
    description: string;
    sourceModule: string;
    sourceDocumentId: string;
    postingKind: string;
    module: string;
    transactionType: string;
    fallbackDebit: string;
    fallbackCredit: string;
    amount: string;
    currencyCode: string;
    exchangeRate: string;
    partyType?: string;
    partyId?: string;
    fundId?: string;
  }
) {
  const mapped = await resolveMappedAccounts(
    admin,
    args.tenantId,
    args.module,
    args.transactionType,
    args.fallbackDebit,
    args.fallbackCredit
  );
  return postJournal(admin, {
    tenantId: args.tenantId,
    userId: args.userId,
    date: args.date,
    description: args.description,
    sourceModule: args.sourceModule,
    sourceDocumentId: args.sourceDocumentId,
    postingKind: args.postingKind,
    referenceType: `${args.sourceModule}:${args.postingKind}`,
    currencyCode: args.currencyCode,
    exchangeRate: args.exchangeRate,
    lines: [
      { accountId: mapped.debitAccountId, debit: args.amount, credit: '0', partyType: args.partyType, partyId: args.partyId, fundId: args.fundId },
      { accountId: mapped.creditAccountId, debit: '0', credit: args.amount, partyType: args.partyType, partyId: args.partyId, fundId: args.fundId },
    ],
  });
}

export async function tenantHasChart(admin: Admin, tenantId: string) {
  const { count } = await admin.from('accounts').select('id', { count: 'exact', head: true }).eq('tenant_id', tenantId);
  return (count ?? 0) > 0;
}

export async function resolveCashAccountId(admin: Admin, tenantId: string, currency: string, method: string) {
  const code = cashAccountCode(currency, method);
  const account = await resolveAccountByCode(admin, tenantId, code);
  if (!account) throw new Error(`Cash/bank account ${code} is missing. Initialize the chart of accounts.`);
  return account.id;
}
