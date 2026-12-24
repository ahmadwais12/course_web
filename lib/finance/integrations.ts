import type { SupabaseClient } from '@supabase/supabase-js';
import { compareDecimal8, multiplyDecimal8, normalizeDecimal8 } from '@/lib/money';
import { cashAccountCode, expenseAccountCode } from './default-mappings';
import { postJournal, postMappedPair, resolveAccountByCode, resolveMappedAccounts, tenantHasChart } from './engine';
import { realizedFxDifference } from './journal-balance';

type Admin = SupabaseClient;

async function accountId(admin: Admin, tenantId: string, code: string) {
  const account = await resolveAccountByCode(admin, tenantId, code);
  if (!account) throw new Error(`Account ${code} is missing.`);
  return account.id;
}

export async function postStudentPaymentJournal(
  admin: Admin,
  args: {
    tenantId: string;
    userId: string;
    paymentId: string;
    date: string;
    amount: string;
    currencyCode: string;
    exchangeRate: string;
    method: string;
    paymentType: string;
    studentId: string;
    invoiceId?: string | null;
    invoiceCurrencyCode?: string | null;
    invoiceExchangeRate?: string | null;
    invoiceBaseAmount?: string | null;
  }
) {
  if (!(await tenantHasChart(admin, args.tenantId))) return null;
  const cashCode = cashAccountCode(args.currencyCode, args.method);
  const isAdvance = args.paymentType === 'advance' && !args.invoiceId;
  const mappingType = isAdvance ? 'advance_tuition' : args.method === 'online' || args.method === 'hesabpay' ? 'online_payment' : 'student_payment';
  const mapped = await resolveMappedAccounts(
    admin,
    args.tenantId,
    isAdvance ? 'tuition' : 'payments',
    mappingType,
    cashCode,
    isAdvance ? '2100' : '1100'
  );
  const cashId = await accountId(admin, args.tenantId, cashCode);
  const posted = await postJournal(admin, {
    tenantId: args.tenantId,
    userId: args.userId,
    date: args.date,
    description: `Student payment ${args.paymentId}`,
    sourceModule: 'payments',
    sourceDocumentId: args.paymentId,
    postingKind: 'collection',
    referenceType: 'payment',
    currencyCode: args.currencyCode,
    exchangeRate: args.exchangeRate,
    lines: [
      { accountId: cashId || mapped.debitAccountId, debit: args.amount, credit: '0', partyType: 'student', partyId: args.studentId },
      { accountId: mapped.creditAccountId, debit: '0', credit: args.amount, partyType: 'student', partyId: args.studentId },
    ],
  });

  if (args.invoiceId) {
    const paymentBase = multiplyDecimal8(args.amount, args.exchangeRate || '1');
    const invoiceRate = args.invoiceExchangeRate || '1';
    const invoicePortionBase =
      args.invoiceCurrencyCode && args.invoiceCurrencyCode === args.currencyCode
        ? multiplyDecimal8(args.amount, invoiceRate)
        : args.invoiceBaseAmount && compareDecimal8(paymentBase, args.invoiceBaseAmount) > 0
          ? args.invoiceBaseAmount
          : paymentBase;
    const fx = realizedFxDifference(invoicePortionBase, paymentBase);
    if (fx.gain !== '0' || fx.loss !== '0') {
      const arId = await accountId(admin, args.tenantId, '1100');
      const gain = fx.gain !== '0';
      await postJournal(admin, {
        tenantId: args.tenantId,
        userId: args.userId,
        date: args.date,
        description: `Realized FX ${gain ? 'gain' : 'loss'} on payment ${args.paymentId}`,
        sourceModule: 'fx',
        sourceDocumentId: `${args.paymentId}:fx`,
        postingKind: gain ? 'realized_gain' : 'realized_loss',
        referenceType: 'fx',
        currencyCode: 'AFN',
        exchangeRate: '1',
        lines: gain
          ? [
              { accountId: arId, debit: fx.gain, credit: '0', partyType: 'student', partyId: args.studentId },
              { accountId: await accountId(admin, args.tenantId, '4310'), debit: '0', credit: fx.gain, partyType: 'student', partyId: args.studentId },
            ]
          : [
              { accountId: await accountId(admin, args.tenantId, '5703'), debit: fx.loss, credit: '0', partyType: 'student', partyId: args.studentId },
              { accountId: arId, debit: '0', credit: fx.loss, partyType: 'student', partyId: args.studentId },
            ],
      });
    }
  }

  return posted;
}

export async function postInvoiceJournal(
  admin: Admin,
  args: {
    tenantId: string;
    userId: string;
    invoiceId: string;
    date: string;
    amount: string;
    currencyCode: string;
    exchangeRate: string;
    revenueCode?: string;
    studentId?: string | null;
    deferred?: boolean;
  }
) {
  if (!(await tenantHasChart(admin, args.tenantId))) return null;
  const mapped = await resolveMappedAccounts(
    admin,
    args.tenantId,
    'tuition',
    args.deferred ? 'advance_tuition' : 'tuition_invoice_earned',
    '1100',
    args.deferred ? '2100' : args.revenueCode || '4010'
  );
  const creditId = args.deferred ? mapped.creditAccountId : await accountId(admin, args.tenantId, args.revenueCode || '4010');
  return postJournal(admin, {
    tenantId: args.tenantId,
    userId: args.userId,
    date: args.date,
    description: `Student invoice ${args.invoiceId}`,
    sourceModule: 'invoices',
    sourceDocumentId: args.invoiceId,
    postingKind: 'invoice',
    referenceType: 'invoice',
    currencyCode: args.currencyCode,
    exchangeRate: args.exchangeRate,
    lines: [
      { accountId: mapped.debitAccountId, debit: args.amount, credit: '0', partyType: 'student', partyId: args.studentId },
      { accountId: creditId, debit: '0', credit: args.amount, partyType: 'student', partyId: args.studentId },
    ],
  });
}

export async function postExpenseJournal(
  admin: Admin,
  args: {
    tenantId: string;
    userId: string;
    expenseId: string;
    date: string;
    amount: string;
    currencyCode: string;
    exchangeRate: string;
    category: string;
    method?: string | null;
    paid: boolean;
  }
) {
  if (!(await tenantHasChart(admin, args.tenantId))) return null;
  const expenseCode = expenseAccountCode(args.category);
  const debitId = await accountId(admin, args.tenantId, expenseCode);
  const creditCode = args.paid ? cashAccountCode(args.currencyCode, args.method || 'cash') : '2010';
  const creditId = await accountId(admin, args.tenantId, creditCode);
  return postJournal(admin, {
    tenantId: args.tenantId,
    userId: args.userId,
    date: args.date,
    description: `Expense ${args.category}`,
    sourceModule: 'expenses',
    sourceDocumentId: args.expenseId,
    postingKind: args.paid ? 'paid' : 'accrued',
    referenceType: 'expense',
    currencyCode: args.currencyCode,
    exchangeRate: args.exchangeRate,
    lines: [
      { accountId: debitId, debit: args.amount, credit: '0' },
      { accountId: creditId, debit: '0', credit: args.amount },
    ],
  });
}

export async function postRefundJournal(
  admin: Admin,
  args: {
    tenantId: string;
    userId: string;
    refundId: string;
    date: string;
    amount: string;
    currencyCode: string;
    exchangeRate: string;
    method: string;
    unpaid?: boolean;
    deferred?: boolean;
  }
) {
  if (!(await tenantHasChart(admin, args.tenantId))) return null;
  if (args.unpaid) {
    return postJournal(admin, {
      tenantId: args.tenantId,
      userId: args.userId,
      date: args.date,
      description: `Unpaid invoice refund ${args.refundId}`,
      sourceModule: 'refunds',
      sourceDocumentId: args.refundId,
      postingKind: 'unpaid_refund',
      referenceType: 'refund',
      currencyCode: args.currencyCode,
      exchangeRate: args.exchangeRate,
      lines: [
        { accountId: await accountId(admin, args.tenantId, '4010'), debit: args.amount, credit: '0' },
        { accountId: await accountId(admin, args.tenantId, '1100'), debit: '0', credit: args.amount },
      ],
    });
  }
  const debitCode = args.deferred ? '2100' : '4420';
  const creditCode = cashAccountCode(args.currencyCode, args.method);
  return postJournal(admin, {
    tenantId: args.tenantId,
    userId: args.userId,
    date: args.date,
    description: `Student refund ${args.refundId}`,
    sourceModule: 'refunds',
    sourceDocumentId: args.refundId,
    postingKind: 'refund',
    referenceType: 'refund',
    currencyCode: args.currencyCode,
    exchangeRate: args.exchangeRate,
    lines: [
      { accountId: await accountId(admin, args.tenantId, debitCode), debit: args.amount, credit: '0' },
      { accountId: await accountId(admin, args.tenantId, creditCode), debit: '0', credit: args.amount },
    ],
  });
}

export async function postDeferredTuitionRecognition(
  admin: Admin,
  args: {
    tenantId: string;
    userId: string;
    sourceId: string;
    date: string;
    amount: string;
    currencyCode: string;
    exchangeRate: string;
  }
) {
  if (!(await tenantHasChart(admin, args.tenantId))) return null;
  return postMappedPair(admin, {
    tenantId: args.tenantId,
    userId: args.userId,
    date: args.date,
    description: `Recognize deferred tuition ${args.sourceId}`,
    sourceModule: 'tuition',
    sourceDocumentId: args.sourceId,
    postingKind: 'deferred_recognition',
    module: 'tuition',
    transactionType: 'deferred_tuition_recognition',
    fallbackDebit: '2100',
    fallbackCredit: '4010',
    amount: args.amount,
    currencyCode: args.currencyCode,
    exchangeRate: args.exchangeRate,
  });
}

export async function postCreditNoteJournal(
  admin: Admin,
  args: {
    tenantId: string;
    userId: string;
    invoiceId: string;
    date: string;
    amount: string;
    currencyCode: string;
    exchangeRate: string;
    scholarship?: boolean;
    studentId?: string | null;
  }
) {
  if (!(await tenantHasChart(admin, args.tenantId))) return null;
  return postMappedPair(admin, {
    tenantId: args.tenantId,
    userId: args.userId,
    date: args.date,
    description: `Credit note for invoice ${args.invoiceId}`,
    sourceModule: 'invoices',
    sourceDocumentId: `${args.invoiceId}:credit:${args.amount}:${args.date}`,
    postingKind: 'credit_note',
    module: 'tuition',
    transactionType: args.scholarship ? 'scholarship_discount' : 'student_discount',
    fallbackDebit: args.scholarship ? '4410' : '4400',
    fallbackCredit: '1100',
    amount: args.amount,
    currencyCode: args.currencyCode,
    exchangeRate: args.exchangeRate,
    partyType: 'student',
    partyId: args.studentId ?? undefined,
  });
}

export async function postPayslipJournals(
  admin: Admin,
  args: {
    tenantId: string;
    userId: string;
    payslipId: string;
    date: string;
    amount: string;
    currencyCode: string;
    exchangeRate: string;
    paid: boolean;
    method?: string | null;
    employeeType?: string | null;
  }
) {
  if (!(await tenantHasChart(admin, args.tenantId))) return null;
  const expenseCode = args.employeeType === 'staff' ? '5002' : '5001';
  await postMappedPair(admin, {
    tenantId: args.tenantId,
    userId: args.userId,
    date: args.date,
    description: `Payroll accrual ${args.payslipId}`,
    sourceModule: 'payroll',
    sourceDocumentId: args.payslipId,
    postingKind: 'accrual',
    module: 'payroll',
    transactionType: 'payroll_posted',
    fallbackDebit: expenseCode,
    fallbackCredit: '2020',
    amount: args.amount,
    currencyCode: args.currencyCode,
    exchangeRate: args.exchangeRate,
  });
  if (!args.paid) return { ok: true };
  const bankCode = cashAccountCode(args.currencyCode, args.method || 'bank');
  return postMappedPair(admin, {
    tenantId: args.tenantId,
    userId: args.userId,
    date: args.date,
    description: `Payroll payment ${args.payslipId}`,
    sourceModule: 'payroll',
    sourceDocumentId: args.payslipId,
    postingKind: 'payment',
    module: 'payroll',
    transactionType: 'payroll_paid',
    fallbackDebit: '2020',
    fallbackCredit: bankCode,
    amount: args.amount,
    currencyCode: args.currencyCode,
    exchangeRate: args.exchangeRate,
  });
}

export function moneyText(value: unknown) {
  return normalizeDecimal8(value) ?? '0';
}
