import type { SupabaseClient } from '@supabase/supabase-js';
import { addDecimal8, compareDecimal8, subtractDecimal8 } from '@/lib/money';

type Admin = SupabaseClient;

export type LedgerAccountTotal = {
  id: string;
  code: string;
  name: string;
  type: string;
  openingDebit: string;
  openingCredit: string;
  debit: string;
  credit: string;
  closingDebit: string;
  closingCredit: string;
};

function money(value: unknown) {
  const text = String(value ?? '0');
  return /^\d{1,16}(?:\.\d{1,8})?$/.test(text) ? text : '0';
}

function splitSigned(debit: string, credit: string) {
  if (compareDecimal8(debit, credit) >= 0) {
    return { debit: subtractDecimal8(debit, credit), credit: '0' };
  }
  return { debit: '0', credit: subtractDecimal8(credit, debit) };
}

export async function loadPostedLedger(admin: Admin, tenantId: string, from: string, to: string) {
  const accountSelectExtended =
    'id, account_code, name, account_type, normal_balance, is_posting_account, is_group_account';
  const accountSelectLegacy = 'id, account_code, name, account_type, normal_balance';
  const journalSelectExtended =
    'id, journal_date, journal_no, description, reference_type, source_module, branch_id';
  const journalSelectLegacy = 'id, journal_date, journal_no, description, reference_type';
  const entrySelectExtended =
    'id, journal_id, account_id, account_code, description, debit, credit, base_debit, base_credit, branch_id, department_id, cost_center_id, fund_id';
  const entrySelectLegacy = 'id, journal_id, account_id, account_code, description, debit, credit, base_debit, base_credit';

  const accountsExtended = await admin.from('accounts').select(accountSelectExtended).eq('tenant_id', tenantId).order('account_code');
  const accountsResult = accountsExtended.error
    ? await admin.from('accounts').select(accountSelectLegacy).eq('tenant_id', tenantId).order('account_code')
    : accountsExtended;
  const journalsExtended = await admin
    .from('journals')
    .select(journalSelectExtended)
    .eq('tenant_id', tenantId)
    .eq('is_posted', true)
    .lte('journal_date', to);
  const journalsResult = journalsExtended.error
    ? await admin
        .from('journals')
        .select(journalSelectLegacy)
        .eq('tenant_id', tenantId)
        .eq('is_posted', true)
        .lte('journal_date', to)
    : journalsExtended;
  const accounts = accountsResult.data;
  const journals = journalsResult.data;
  if (accountsResult.error) throw new Error(accountsResult.error.message);
  if (journalsResult.error) throw new Error(journalsResult.error.message);
  const journalRows = (journals ?? []) as { id: string; journal_date: string; journal_no: string | null; description: string | null; reference_type: string | null; source_module?: string | null; branch_id?: string | null }[];
  const journalIds = journalRows.map((row) => row.id);
  const entriesExtended = journalIds.length
    ? await admin.from('journal_entries').select(entrySelectExtended).in('journal_id', journalIds)
    : { data: [] as Record<string, unknown>[], error: null };
  const entriesResult = entriesExtended.error && journalIds.length
    ? await admin.from('journal_entries').select(entrySelectLegacy).in('journal_id', journalIds)
    : entriesExtended;
  const entries = entriesResult.data;
  const entriesError = entriesResult.error;
  if (entriesError) throw new Error(entriesError.message);

  const journalById = new Map(journalRows.map((row) => [row.id, row]));
  const totals = new Map<string, { openingDebit: string; openingCredit: string; debit: string; credit: string }>();
  const lines = ((entries ?? []) as Record<string, unknown>[]).map((entry) => {
    const journal = journalById.get(String(entry.journal_id));
    const debit = money(entry.base_debit ?? entry.debit);
    const credit = money(entry.base_credit ?? entry.credit);
    const accountId = String(entry.account_id ?? '');
    const current = totals.get(accountId) ?? { openingDebit: '0', openingCredit: '0', debit: '0', credit: '0' };
    if ((journal?.journal_date ?? '') < from) {
      current.openingDebit = addDecimal8([current.openingDebit, debit]);
      current.openingCredit = addDecimal8([current.openingCredit, credit]);
    } else {
      current.debit = addDecimal8([current.debit, debit]);
      current.credit = addDecimal8([current.credit, credit]);
    }
    totals.set(accountId, current);
    return {
      id: String(entry.id),
      date: journal?.journal_date ?? '',
      voucher: journal?.journal_no ?? '',
      reference: journal?.reference_type ?? '',
      sourceModule: journal?.source_module ?? '',
      accountId,
      accountCode: String(entry.account_code ?? ''),
      description: String(entry.description ?? journal?.description ?? ''),
      debit,
      credit,
      branchId: (entry.branch_id as string | null) ?? journal?.branch_id ?? null,
      departmentId: (entry.department_id as string | null) ?? null,
      costCenterId: (entry.cost_center_id as string | null) ?? null,
      fundId: (entry.fund_id as string | null) ?? null,
    };
  });

  const accountRows = ((accounts ?? []) as { id: string; account_code: string | null; name: string; account_type: string }[]).map((account) => {
    const current = totals.get(account.id) ?? { openingDebit: '0', openingCredit: '0', debit: '0', credit: '0' };
    const opening = splitSigned(current.openingDebit, current.openingCredit);
    const closing = splitSigned(
      addDecimal8([current.openingDebit, current.debit]),
      addDecimal8([current.openingCredit, current.credit])
    );
    return {
      id: account.id,
      code: account.account_code ?? '',
      name: account.name,
      type: account.account_type,
      openingDebit: opening.debit,
      openingCredit: opening.credit,
      debit: current.debit,
      credit: current.credit,
      closingDebit: closing.debit,
      closingCredit: closing.credit,
    } satisfies LedgerAccountTotal;
  });

  return { accounts: accountRows, lines: lines.sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id)) };
}

export function trialBalanceTotals(rows: LedgerAccountTotal[]) {
  return rows.reduce(
    (sum, row) => ({
      debit: addDecimal8([sum.debit, row.closingDebit]),
      credit: addDecimal8([sum.credit, row.closingCredit]),
    }),
    { debit: '0', credit: '0' }
  );
}
