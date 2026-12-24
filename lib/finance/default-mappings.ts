import type { MappingDefinition } from './types';

export const DEFAULT_MAPPINGS: MappingDefinition[] = [
  { module: 'admission', transactionType: 'application_fee_earned', category: 'Student Admission', debitCode: '1100', creditCode: '4170', currencyPolicy: 'transaction', description: 'Application fee becomes earned' },
  { module: 'admission', transactionType: 'registration_fee_earned', category: 'Registration Fees', debitCode: '1100', creditCode: '4020', currencyPolicy: 'transaction', description: 'Registration fee becomes earned' },
  { module: 'admission', transactionType: 'advance_registration', category: 'Registration Fees', debitCode: '1010', creditCode: '2140', currencyPolicy: 'cash_by_currency', description: 'Advance registration received before service' },
  { module: 'tuition', transactionType: 'tuition_invoice_earned', category: 'Tuition Fees', debitCode: '1100', creditCode: '4010', currencyPolicy: 'transaction', description: 'Earned tuition invoice' },
  { module: 'tuition', transactionType: 'course_enrollment_invoice', category: 'Course Enrollment', debitCode: '1100', creditCode: '4030', currencyPolicy: 'transaction', description: 'Course enrollment invoice' },
  { module: 'tuition', transactionType: 'short_course_invoice', category: 'Course Enrollment', debitCode: '1100', creditCode: '4120', currencyPolicy: 'transaction', description: 'Short course invoice' },
  { module: 'tuition', transactionType: 'language_course_invoice', category: 'Course Enrollment', debitCode: '1100', creditCode: '4130', currencyPolicy: 'transaction', description: 'Language course invoice' },
  { module: 'tuition', transactionType: 'examination_invoice', category: 'Examination Fees', debitCode: '1100', creditCode: '4040', currencyPolicy: 'transaction', description: 'Examination fee invoice' },
  { module: 'tuition', transactionType: 'advance_tuition', category: 'Tuition Fees', debitCode: '1010', creditCode: '2100', currencyPolicy: 'cash_by_currency', description: 'Tuition received before delivery' },
  { module: 'tuition', transactionType: 'deferred_tuition_recognition', category: 'Tuition Fees', debitCode: '2100', creditCode: '4010', currencyPolicy: 'base', description: 'Recognize deferred tuition as earned' },
  { module: 'tuition', transactionType: 'student_discount', category: 'Discounts', debitCode: '4400', creditCode: '1100', currencyPolicy: 'transaction', description: 'Fee discount against receivable' },
  { module: 'tuition', transactionType: 'scholarship_discount', category: 'Scholarships', debitCode: '4410', creditCode: '1100', currencyPolicy: 'transaction', description: 'Institution-funded scholarship waiver' },
  { module: 'payments', transactionType: 'student_payment', category: 'Student Payments', debitCode: '1010', creditCode: '1100', currencyPolicy: 'cash_by_currency', description: 'Student payment against invoice' },
  { module: 'payments', transactionType: 'online_payment', category: 'Student Payments', debitCode: '1040', creditCode: '1100', currencyPolicy: 'transaction', description: 'Online gateway receipt' },
  { module: 'payments', transactionType: 'gateway_settlement', category: 'Student Payments', debitCode: '1020', creditCode: '1040', currencyPolicy: 'cash_by_currency', description: 'Gateway settles to bank' },
  { module: 'refunds', transactionType: 'student_refund_paid', category: 'Refunds', debitCode: '4420', creditCode: '1010', currencyPolicy: 'cash_by_currency', description: 'Refund of recognized fee revenue' },
  { module: 'refunds', transactionType: 'student_refund_unpaid', category: 'Refunds', debitCode: '4010', creditCode: '1100', currencyPolicy: 'transaction', description: 'Reverse unpaid invoice' },
  { module: 'refunds', transactionType: 'deferred_refund', category: 'Refunds', debitCode: '2100', creditCode: '2250', currencyPolicy: 'transaction', description: 'Refund of deferred tuition' },
  { module: 'expenses', transactionType: 'expense_paid', category: 'Expenses', debitCode: '5401', creditCode: '1010', currencyPolicy: 'cash_by_currency', description: 'Expense paid immediately' },
  { module: 'expenses', transactionType: 'expense_accrued', category: 'Expenses', debitCode: '5401', creditCode: '2010', currencyPolicy: 'transaction', description: 'Expense incurred unpaid' },
  { module: 'expenses', transactionType: 'prepaid_rent', category: 'Expenses', debitCode: '1310', creditCode: '1020', currencyPolicy: 'cash_by_currency', description: 'Advance rent payment' },
  { module: 'expenses', transactionType: 'rent_recognition', category: 'Expenses', debitCode: '5101', creditCode: '1310', currencyPolicy: 'base', description: 'Monthly rent recognition' },
  { module: 'purchases', transactionType: 'inventory_purchase', category: 'Purchases', debitCode: '1200', creditCode: '2010', currencyPolicy: 'transaction', description: 'Inventory purchased on credit' },
  { module: 'purchases', transactionType: 'expense_purchase', category: 'Purchases', debitCode: '5401', creditCode: '2010', currencyPolicy: 'transaction', description: 'Expense item purchased on credit' },
  { module: 'purchases', transactionType: 'asset_purchase', category: 'Fixed Assets', debitCode: '1430', creditCode: '2010', currencyPolicy: 'transaction', description: 'Fixed asset purchased on credit' },
  { module: 'purchases', transactionType: 'supplier_payment', category: 'Supplier Payments', debitCode: '2010', creditCode: '1020', currencyPolicy: 'cash_by_currency', description: 'Pay supplier' },
  { module: 'purchases', transactionType: 'grni_receipt', category: 'Purchases', debitCode: '1200', creditCode: '2300', currencyPolicy: 'transaction', description: 'Goods received not invoiced' },
  { module: 'payroll', transactionType: 'payroll_posted', category: 'Payroll', debitCode: '5001', creditCode: '2020', currencyPolicy: 'base', description: 'Payroll approved' },
  { module: 'payroll', transactionType: 'payroll_paid', category: 'Payroll', debitCode: '2020', creditCode: '1020', currencyPolicy: 'cash_by_currency', description: 'Salary paid' },
  { module: 'payroll', transactionType: 'employee_advance', category: 'Payroll', debitCode: '1130', creditCode: '1020', currencyPolicy: 'cash_by_currency', description: 'Employee advance' },
  { module: 'payroll', transactionType: 'advance_recovery', category: 'Payroll', debitCode: '2020', creditCode: '1130', currencyPolicy: 'base', description: 'Recover employee advance' },
  { module: 'inventory', transactionType: 'book_sale_cogs', category: 'Inventory', debitCode: '5320', creditCode: '1210', currencyPolicy: 'base', description: 'Books sold — cost of goods sold' },
  { module: 'inventory', transactionType: 'inventory_loss', category: 'Inventory', debitCode: '5321', creditCode: '1200', currencyPolicy: 'base', description: 'Stock adjustment loss' },
  { module: 'inventory', transactionType: 'internal_consumption', category: 'Inventory', debitCode: '5301', creditCode: '1230', currencyPolicy: 'base', description: 'Internal supply consumption' },
  { module: 'assets', transactionType: 'asset_acquisition_cash', category: 'Fixed Assets', debitCode: '1430', creditCode: '1020', currencyPolicy: 'cash_by_currency', description: 'Asset acquired for cash/bank' },
  { module: 'assets', transactionType: 'depreciation', category: 'Depreciation', debitCode: '5803', creditCode: '1492', currencyPolicy: 'base', description: 'Monthly depreciation' },
  { module: 'assets', transactionType: 'asset_disposal_gain', category: 'Fixed Assets', debitCode: '1020', creditCode: '4320', currencyPolicy: 'cash_by_currency', description: 'Asset disposal proceeds above book value' },
  { module: 'donations', transactionType: 'unrestricted_donation', category: 'Donations', debitCode: '1020', creditCode: '4200', currencyPolicy: 'cash_by_currency', description: 'Unrestricted donation' },
  { module: 'donations', transactionType: 'restricted_grant', category: 'Grants', debitCode: '1020', creditCode: '3110', currencyPolicy: 'cash_by_currency', description: 'Restricted grant received' },
  { module: 'funds', transactionType: 'zakat_receipt', category: 'Zakat', debitCode: '1020', creditCode: '3140', currencyPolicy: 'cash_by_currency', description: 'Zakat received into restricted fund' },
  { module: 'funds', transactionType: 'waqf_receipt', category: 'Waqf', debitCode: '1020', creditCode: '3150', currencyPolicy: 'cash_by_currency', description: 'Waqf receipt' },
  { module: 'funds', transactionType: 'zakat_disbursement', category: 'Zakat', debitCode: '5307', creditCode: '1020', currencyPolicy: 'cash_by_currency', description: 'Zakat disbursement for student support' },
  { module: 'cash_bank', transactionType: 'cash_deposit', category: 'Bank Charges', debitCode: '1020', creditCode: '1010', currencyPolicy: 'cash_by_currency', description: 'Cash deposited into bank' },
  { module: 'cash_bank', transactionType: 'bank_withdrawal', category: 'Bank Charges', debitCode: '1010', creditCode: '1020', currencyPolicy: 'cash_by_currency', description: 'Bank withdrawal to cash' },
  { module: 'cash_bank', transactionType: 'bank_charge', category: 'Bank Charges', debitCode: '5701', creditCode: '1020', currencyPolicy: 'cash_by_currency', description: 'Bank charge' },
  { module: 'fx', transactionType: 'fx_gain', category: 'Foreign Exchange Gain', debitCode: '1100', creditCode: '4310', currencyPolicy: 'base', description: 'Realized foreign exchange gain' },
  { module: 'fx', transactionType: 'fx_loss', category: 'Foreign Exchange Loss', debitCode: '5703', creditCode: '1100', currencyPolicy: 'base', description: 'Realized foreign exchange loss' },
  { module: 'taxes', transactionType: 'output_tax', category: 'Taxes', debitCode: '1100', creditCode: '2080', currencyPolicy: 'transaction', description: 'Output tax on invoice' },
  { module: 'taxes', transactionType: 'withholding_tax', category: 'Taxes', debitCode: '2020', creditCode: '2070', currencyPolicy: 'base', description: 'Withholding tax on payroll' },
];

export const EXPENSE_CATEGORY_CODES: Record<string, string> = {
  salary: '5001',
  salaries: '5001',
  teacher: '5001',
  admin: '5002',
  management: '5003',
  benefits: '5004',
  overtime: '5005',
  rent: '5101',
  maintenance: '5102',
  security: '5105',
  cleaning: '5106',
  electricity: '5201',
  water: '5202',
  internet: '5203',
  telephone: '5204',
  heating: '5205',
  teaching: '5301',
  exam: '5302',
  library: '5303',
  lab: '5304',
  activity: '5305',
  workshop: '5306',
  kitchen: '5308',
  food: '5308',
  office: '5401',
  supplies: '5401',
  printing: '5402',
  stationery: '5403',
  legal: '5404',
  audit: '5405',
  travel: '5406',
  meeting: '5407',
  advertising: '5501',
  marketing: '5502',
  software: '5601',
  hosting: '5602',
  bank: '5701',
  gateway: '5702',
  interest: '5704',
  depreciation: '5803',
};

export function expenseAccountCode(category: string) {
  const key = category.trim().toLowerCase();
  for (const [token, code] of Object.entries(EXPENSE_CATEGORY_CODES)) {
    if (key.includes(token)) return code;
  }
  return '5903';
}

export function cashAccountCode(currency: string, method: string) {
  const usd = currency.toUpperCase() === 'USD';
  const normalized = method.toLowerCase();
  if (['online', 'hesabpay', 'card', 'gateway'].includes(normalized)) return '1040';
  if (['bank', 'bank_transfer', 'transfer', 'check'].includes(normalized)) return usd ? '1021' : '1020';
  return usd ? '1011' : '1010';
}
