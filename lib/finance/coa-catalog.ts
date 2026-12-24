import type { AccountClass, CatalogAccount, InstitutionTemplate, NormalBalance } from './types';

type AccOpts = {
  parent?: string | null;
  group: string;
  type: string;
  debit?: boolean;
  desc?: string;
  posting?: boolean;
  recon?: boolean;
  currency?: string | null;
  templates?: InstitutionTemplate[] | 'all';
};

function acc(
  code: string,
  name: string,
  nameDr: string,
  accountClass: AccountClass,
  opts: AccOpts
): CatalogAccount {
  const isGroup = opts.posting === false;
  const normalBalance: NormalBalance =
    opts.debit === true || accountClass === 'asset' || accountClass === 'expense' ? 'debit' : 'credit';
  if (accountClass === 'asset' && (code.startsWith('149') || code === '1150' || code === '1520')) {
    // Contra-asset accounts keep a credit normal balance.
  }
  return {
    code,
    name,
    nameDr,
    parentCode: opts.parent ?? null,
    accountClass,
    accountGroup: opts.group,
    accountType: opts.type,
    normalBalance:
      code === '1150' || code.startsWith('149') || code === '1520' || code === '3050'
        ? code === '3050'
          ? 'debit'
          : 'credit'
        : opts.debit === false
          ? 'credit'
          : opts.debit === true
            ? 'debit'
            : normalBalance,
    description: opts.desc ?? name,
    isGroup,
    isPosting: !isGroup,
    allowReconciliation: Boolean(opts.recon),
    currencyCode: opts.currency ?? null,
    templates: opts.templates ?? 'all',
  };
}

const MADRASA: InstitutionTemplate[] = ['MADRASA'];
const SCHOOLS: InstitutionTemplate[] = ['SCHOOL_ACADEMIC', 'COLLEGE_INSTITUTE'];
const COMMERCIAL: InstitutionTemplate[] = ['COURSE_CENTER', 'PRIVATE_INSTITUTE', 'COLLEGE_INSTITUTE'];
const PRIVATE: InstitutionTemplate[] = ['PRIVATE_INSTITUTE'];
const COLLEGE: InstitutionTemplate[] = ['COLLEGE_INSTITUTE'];

export const COA_CATALOG: CatalogAccount[] = [
  acc('1000', 'Assets', 'دارایی‌ها', 'asset', { group: 'Assets', type: 'group', posting: false }),
  acc('1099', 'Cash and Bank', 'نقد و بانک', 'asset', { parent: '1000', group: 'Cash and Bank', type: 'group', posting: false }),
  acc('1010', 'Cash in Hand – AFN', 'صندوق نقدی افغانی', 'asset', { parent: '1099', group: 'Cash and Bank', type: 'cash', recon: true, currency: 'AFN' }),
  acc('1011', 'Cash in Hand – USD', 'صندوق نقدی دالر', 'asset', { parent: '1099', group: 'Cash and Bank', type: 'cash', recon: true, currency: 'USD' }),
  acc('1020', 'Main Bank – AFN', 'بانک اصلی افغانی', 'asset', { parent: '1099', group: 'Cash and Bank', type: 'bank', recon: true, currency: 'AFN' }),
  acc('1021', 'Main Bank – USD', 'بانک اصلی دالر', 'asset', { parent: '1099', group: 'Cash and Bank', type: 'bank', recon: true, currency: 'USD' }),
  acc('1030', 'Secondary Bank – AFN', 'بانک فرعی افغانی', 'asset', { parent: '1099', group: 'Cash and Bank', type: 'bank', recon: true, currency: 'AFN' }),
  acc('1031', 'Secondary Bank – USD', 'بانک فرعی دالر', 'asset', { parent: '1099', group: 'Cash and Bank', type: 'bank', recon: true, currency: 'USD' }),
  acc('1040', 'Online Payment Clearing', 'تصفیه پرداخت آنلاین', 'asset', { parent: '1099', group: 'Cash and Bank', type: 'clearing', recon: true }),
  acc('1050', 'Petty Cash – AFN', 'تنخواه افغانی', 'asset', { parent: '1099', group: 'Cash and Bank', type: 'cash', recon: true, currency: 'AFN' }),
  acc('1051', 'Petty Cash – USD', 'تنخواه دالر', 'asset', { parent: '1099', group: 'Cash and Bank', type: 'cash', recon: true, currency: 'USD' }),

  acc('1199', 'Accounts Receivable', 'حساب‌های دریافتنی', 'asset', { parent: '1000', group: 'Receivables', type: 'group', posting: false }),
  acc('1100', 'Student Accounts Receivable', 'دریافتنی فیس شاگردان', 'asset', { parent: '1199', group: 'Receivables', type: 'receivable' }),
  acc('1110', 'Sponsor Accounts Receivable', 'دریافتنی حامیان', 'asset', { parent: '1199', group: 'Receivables', type: 'receivable' }),
  acc('1120', 'Other Customer Receivable', 'دریافتنی سایر مشتریان', 'asset', { parent: '1199', group: 'Receivables', type: 'receivable' }),
  acc('1130', 'Employee Receivable', 'دریافتنی کارمندان', 'asset', { parent: '1199', group: 'Receivables', type: 'receivable' }),
  acc('1140', 'Other Receivables', 'سایر دریافتنی‌ها', 'asset', { parent: '1199', group: 'Receivables', type: 'receivable' }),
  acc('1150', 'Allowance for Doubtful Debts', 'ذخیره مطالبات مشکوک‌الوصول', 'asset', { parent: '1199', group: 'Receivables', type: 'contra_asset', debit: false }),
  acc('1160', 'Input Tax Receivable', 'مالیات خرید قابل دریافت', 'asset', { parent: '1199', group: 'Receivables', type: 'tax' }),

  acc('1299', 'Inventory', 'موجودی کالا', 'asset', { parent: '1000', group: 'Inventory', type: 'group', posting: false }),
  acc('1200', 'Inventory Control', 'کنترل موجودی', 'asset', { parent: '1299', group: 'Inventory', type: 'inventory' }),
  acc('1210', 'Books Inventory', 'موجودی کتاب', 'asset', { parent: '1299', group: 'Inventory', type: 'inventory' }),
  acc('1220', 'Stationery Inventory', 'موجودی قرطاسیه', 'asset', { parent: '1299', group: 'Inventory', type: 'inventory' }),
  acc('1230', 'Educational Supplies Inventory', 'موجودی لوازم آموزشی', 'asset', { parent: '1299', group: 'Inventory', type: 'inventory' }),
  acc('1240', 'Cleaning Supplies Inventory', 'موجودی مواد پاک‌کاری', 'asset', { parent: '1299', group: 'Inventory', type: 'inventory' }),
  acc('1250', 'Spare Parts Inventory', 'موجودی قطعات یدکی', 'asset', { parent: '1299', group: 'Inventory', type: 'inventory' }),
  acc('1260', 'Inventory in Transit', 'موجودی در راه', 'asset', { parent: '1299', group: 'Inventory', type: 'inventory' }),

  acc('1399', 'Prepaid Assets', 'پیش‌پرداخت‌ها', 'asset', { parent: '1000', group: 'Prepayments', type: 'group', posting: false }),
  acc('1300', 'Prepaid Expenses', 'مصارف پیش‌پرداخت', 'asset', { parent: '1399', group: 'Prepayments', type: 'prepaid' }),
  acc('1310', 'Prepaid Rent', 'کرایه پیش‌پرداخت', 'asset', { parent: '1399', group: 'Prepayments', type: 'prepaid' }),
  acc('1320', 'Prepaid Insurance', 'بیمه پیش‌پرداخت', 'asset', { parent: '1399', group: 'Prepayments', type: 'prepaid' }),
  acc('1330', 'Prepaid Software Subscriptions', 'اشتراک نرم‌افزار پیش‌پرداخت', 'asset', { parent: '1399', group: 'Prepayments', type: 'prepaid' }),

  acc('1489', 'Fixed Assets', 'دارایی‌های ثابت', 'asset', { parent: '1000', group: 'Fixed Assets', type: 'group', posting: false }),
  acc('1400', 'Land', 'زمین', 'asset', { parent: '1489', group: 'Fixed Assets', type: 'fixed_asset' }),
  acc('1410', 'Buildings', 'ساختمان‌ها', 'asset', { parent: '1489', group: 'Fixed Assets', type: 'fixed_asset' }),
  acc('1420', 'Furniture and Fixtures', 'فرنیچر و تجهیزات', 'asset', { parent: '1489', group: 'Fixed Assets', type: 'fixed_asset' }),
  acc('1430', 'Computers and IT Equipment', 'کمپیوتر و تجهیزات فناوری', 'asset', { parent: '1489', group: 'Fixed Assets', type: 'fixed_asset' }),
  acc('1440', 'Educational Equipment', 'تجهیزات آموزشی', 'asset', { parent: '1489', group: 'Fixed Assets', type: 'fixed_asset' }),
  acc('1450', 'Library Equipment', 'تجهیزات کتابخانه', 'asset', { parent: '1489', group: 'Fixed Assets', type: 'fixed_asset', templates: [...SCHOOLS, 'MADRASA'] }),
  acc('1460', 'Vehicles', 'وسایط نقلیه', 'asset', { parent: '1489', group: 'Fixed Assets', type: 'fixed_asset' }),
  acc('1470', 'Office Equipment', 'تجهیزات دفتری', 'asset', { parent: '1489', group: 'Fixed Assets', type: 'fixed_asset' }),
  acc('1480', 'Construction in Progress', 'ساختمان در جریان', 'asset', { parent: '1489', group: 'Fixed Assets', type: 'fixed_asset', templates: COLLEGE }),
  acc('1490', 'Accumulated Depreciation – Buildings', 'استهلاک انباشته ساختمان', 'asset', { parent: '1489', group: 'Fixed Assets', type: 'contra_asset', debit: false }),
  acc('1491', 'Accumulated Depreciation – Furniture', 'استهلاک انباشته فرنیچر', 'asset', { parent: '1489', group: 'Fixed Assets', type: 'contra_asset', debit: false }),
  acc('1492', 'Accumulated Depreciation – Computers', 'استهلاک انباشته کمپیوتر', 'asset', { parent: '1489', group: 'Fixed Assets', type: 'contra_asset', debit: false }),
  acc('1493', 'Accumulated Depreciation – Vehicles', 'استهلاک انباشته وسایط', 'asset', { parent: '1489', group: 'Fixed Assets', type: 'contra_asset', debit: false }),
  acc('1494', 'Accumulated Depreciation – Equipment', 'استهلاک انباشته تجهیزات', 'asset', { parent: '1489', group: 'Fixed Assets', type: 'contra_asset', debit: false }),

  acc('1599', 'Intangible Assets', 'دارایی‌های نامشهود', 'asset', { parent: '1000', group: 'Intangibles', type: 'group', posting: false }),
  acc('1500', 'Intangible Assets', 'دارایی‌های نامشهود', 'asset', { parent: '1599', group: 'Intangibles', type: 'intangible' }),
  acc('1510', 'Capitalized Software', 'نرم‌افزار سرمایه‌ای', 'asset', { parent: '1599', group: 'Intangibles', type: 'intangible' }),
  acc('1520', 'Accumulated Amortization', 'استهلاک انباشته نامشهود', 'asset', { parent: '1599', group: 'Intangibles', type: 'contra_asset', debit: false }),

  acc('2000', 'Liabilities', 'بدهی‌ها', 'liability', { group: 'Liabilities', type: 'group', posting: false }),
  acc('2099', 'Supplier and Operational Payables', 'پرداختنی‌های عملیاتی', 'liability', { parent: '2000', group: 'Payables', type: 'group', posting: false }),
  acc('2010', 'Accounts Payable', 'حساب‌های پرداختنی', 'liability', { parent: '2099', group: 'Payables', type: 'payable' }),
  acc('2020', 'Salaries Payable', 'معاشات پرداختنی', 'liability', { parent: '2099', group: 'Payables', type: 'payable' }),
  acc('2030', 'Utilities Payable', 'خدمات پرداختنی', 'liability', { parent: '2099', group: 'Payables', type: 'payable' }),
  acc('2040', 'Rent Payable', 'کرایه پرداختنی', 'liability', { parent: '2099', group: 'Payables', type: 'payable' }),
  acc('2050', 'Other Expenses Payable', 'سایر مصارف پرداختنی', 'liability', { parent: '2099', group: 'Payables', type: 'payable' }),
  acc('2060', 'Tax Payable', 'مالیات پرداختنی', 'liability', { parent: '2099', group: 'Payables', type: 'tax' }),
  acc('2070', 'Withholding Tax Payable', 'مالیات تکلیفی پرداختنی', 'liability', { parent: '2099', group: 'Payables', type: 'tax' }),
  acc('2080', 'Output Tax Payable', 'مالیات فروش پرداختنی', 'liability', { parent: '2099', group: 'Payables', type: 'tax' }),

  acc('2199', 'Student and Educational Liabilities', 'بدهی‌های آموزشی', 'liability', { parent: '2000', group: 'Student Liabilities', type: 'group', posting: false }),
  acc('2100', 'Deferred Tuition Revenue', 'عواید معوق فیس', 'liability', { parent: '2199', group: 'Student Liabilities', type: 'deferred' }),
  acc('2110', 'Advance Student Payments', 'پیش‌پرداخت شاگردان', 'liability', { parent: '2199', group: 'Student Liabilities', type: 'deferred' }),
  acc('2120', 'Refundable Student Deposits', 'ودیعه قابل برگشت شاگردان', 'liability', { parent: '2199', group: 'Student Liabilities', type: 'deposit' }),
  acc('2130', 'Scholarship Funding Payable', 'بورسیه پرداختنی', 'liability', { parent: '2199', group: 'Student Liabilities', type: 'payable', templates: [...SCHOOLS, 'MADRASA', 'PRIVATE_INSTITUTE'] }),
  acc('2140', 'Unearned Registration Fees', 'فیس ثبت‌نام تحقق‌نیافته', 'liability', { parent: '2199', group: 'Student Liabilities', type: 'deferred' }),

  acc('2299', 'Other Liabilities', 'سایر بدهی‌ها', 'liability', { parent: '2000', group: 'Other Liabilities', type: 'group', posting: false }),
  acc('2200', 'Short-Term Loans', 'قرضه‌های کوتاه‌مدت', 'liability', { parent: '2299', group: 'Other Liabilities', type: 'loan' }),
  acc('2210', 'Long-Term Bank Loans', 'قرضه بانکی بلندمدت', 'liability', { parent: '2299', group: 'Other Liabilities', type: 'loan' }),
  acc('2220', 'Other Loans Payable', 'سایر قرضه‌های پرداختنی', 'liability', { parent: '2299', group: 'Other Liabilities', type: 'loan' }),
  acc('2230', 'Lease Liabilities', 'بدهی اجاره', 'liability', { parent: '2299', group: 'Other Liabilities', type: 'loan' }),
  acc('2240', 'Employee Benefits Payable', 'مزایای کارمندان پرداختنی', 'liability', { parent: '2299', group: 'Other Liabilities', type: 'payable' }),
  acc('2250', 'Customer Refunds Payable', 'برگشتی پرداختنی', 'liability', { parent: '2299', group: 'Other Liabilities', type: 'payable' }),
  acc('2260', 'Accrued Expenses', 'مصارف تحقق‌یافته', 'liability', { parent: '2299', group: 'Other Liabilities', type: 'accrual' }),
  acc('2270', 'Interest Payable', 'سود پرداختنی', 'liability', { parent: '2299', group: 'Other Liabilities', type: 'accrual' }),
  acc('2300', 'Goods Received Not Invoiced', 'کالای رسیده‌شده بدون بل', 'liability', { parent: '2299', group: 'Other Liabilities', type: 'clearing' }),
  acc('2310', 'Supplier Advances', 'پیش‌پرداخت تأمین‌کننده', 'asset', { parent: '1199', group: 'Receivables', type: 'receivable' }),

  acc('3000', 'Equity and Funds', 'سرمایه و صندوق‌ها', 'equity', { group: 'Equity', type: 'group', posting: false }),
  acc('3010', 'Owner Capital', 'سرمایه مالک', 'equity', { parent: '3000', group: 'Equity', type: 'capital', templates: [...COMMERCIAL, 'PRIVATE_INSTITUTE'] }),
  acc('3020', 'Additional Capital', 'سرمایه اضافی', 'equity', { parent: '3000', group: 'Equity', type: 'capital', templates: COMMERCIAL }),
  acc('3030', 'Retained Earnings', 'سود انباشته', 'equity', { parent: '3000', group: 'Equity', type: 'retained' }),
  acc('3040', 'Current Year Earnings', 'سود سال جاری', 'equity', { parent: '3000', group: 'Equity', type: 'retained' }),
  acc('3050', 'Owner Drawings', 'برداشت مالک', 'equity', { parent: '3000', group: 'Equity', type: 'drawings', debit: true, templates: PRIVATE }),
  acc('3100', 'General Institutional Fund', 'صندوق عمومی مؤسسه', 'equity', { parent: '3000', group: 'Funds', type: 'fund' }),
  acc('3110', 'Restricted Education Fund', 'صندوق محدود آموزشی', 'equity', { parent: '3000', group: 'Funds', type: 'restricted_fund', templates: [...SCHOOLS, 'MADRASA'] }),
  acc('3120', 'Scholarship Fund Balance', 'مانده صندوق بورسیه', 'equity', { parent: '3000', group: 'Funds', type: 'restricted_fund', templates: [...SCHOOLS, 'MADRASA'] }),
  acc('3130', 'Donations Fund Balance', 'مانده صندوق کمک‌ها', 'equity', { parent: '3000', group: 'Funds', type: 'fund', templates: [...SCHOOLS, 'MADRASA', 'PRIVATE_INSTITUTE'] }),
  acc('3140', 'Zakat Fund Balance', 'مانده صندوق زکات', 'equity', { parent: '3000', group: 'Funds', type: 'restricted_fund', templates: MADRASA }),
  acc('3150', 'Waqf Fund Balance', 'مانده صندوق وقف', 'equity', { parent: '3000', group: 'Funds', type: 'restricted_fund', templates: MADRASA }),
  acc('3160', 'Other Restricted Funds', 'سایر صندوق‌های محدود', 'equity', { parent: '3000', group: 'Funds', type: 'restricted_fund', templates: [...SCHOOLS, 'MADRASA'] }),

  acc('4000', 'Revenue', 'عواید', 'income', { group: 'Revenue', type: 'group', posting: false }),
  acc('4199', 'Educational Revenue', 'عواید آموزشی', 'income', { parent: '4000', group: 'Educational Revenue', type: 'group', posting: false }),
  acc('4010', 'Tuition Fee Income', 'عواید فیس تحصیلی', 'income', { parent: '4199', group: 'Educational Revenue', type: 'operating' }),
  acc('4020', 'Registration Fee Income', 'عواید فیس ثبت‌نام', 'income', { parent: '4199', group: 'Educational Revenue', type: 'operating' }),
  acc('4030', 'Course Enrollment Income', 'عواید ثبت دوره', 'income', { parent: '4199', group: 'Educational Revenue', type: 'operating' }),
  acc('4040', 'Examination Fee Income', 'عواید فیس امتحان', 'income', { parent: '4199', group: 'Educational Revenue', type: 'operating' }),
  acc('4050', 'Certification Fee Income', 'عواید فیس تصدیق‌نامه', 'income', { parent: '4199', group: 'Educational Revenue', type: 'operating', templates: [...COMMERCIAL, 'SCHOOL_ACADEMIC'] }),
  acc('4060', 'Graduation Fee Income', 'عواید فیس فراغت', 'income', { parent: '4199', group: 'Educational Revenue', type: 'operating', templates: [...SCHOOLS, 'MADRASA'] }),
  acc('4070', 'Laboratory Fee Income', 'عواید فیس لابراتوار', 'income', { parent: '4199', group: 'Educational Revenue', type: 'operating', templates: SCHOOLS }),
  acc('4080', 'Library Service Income', 'عواید خدمات کتابخانه', 'income', { parent: '4199', group: 'Educational Revenue', type: 'operating', templates: [...SCHOOLS, 'MADRASA'] }),
  acc('4090', 'Workshop Income', 'عواید ورکشاپ', 'income', { parent: '4199', group: 'Educational Revenue', type: 'operating' }),
  acc('4100', 'Private Tutoring Income', 'عواید تدریس خصوصی', 'income', { parent: '4199', group: 'Educational Revenue', type: 'operating', templates: COMMERCIAL }),
  acc('4110', 'Online Course Income', 'عواید دوره آنلاین', 'income', { parent: '4199', group: 'Educational Revenue', type: 'operating', templates: COMMERCIAL }),
  acc('4120', 'Short Course Income', 'عواید دوره کوتاه', 'income', { parent: '4199', group: 'Educational Revenue', type: 'operating', templates: COMMERCIAL }),
  acc('4130', 'Language Course Income', 'عواید دوره زبان', 'income', { parent: '4199', group: 'Educational Revenue', type: 'operating', templates: ['COURSE_CENTER', 'PRIVATE_INSTITUTE'] }),
  acc('4140', 'Book Sales Income', 'عواید فروش کتاب', 'income', { parent: '4199', group: 'Educational Revenue', type: 'operating' }),
  acc('4150', 'Stationery Sales Income', 'عواید فروش قرطاسیه', 'income', { parent: '4199', group: 'Educational Revenue', type: 'operating' }),
  acc('4160', 'Late Payment Fee Income', 'عواید جریمه تأخیر', 'income', { parent: '4199', group: 'Educational Revenue', type: 'operating' }),
  acc('4170', 'Application Fee Income', 'عواید فیس درخواست', 'income', { parent: '4199', group: 'Educational Revenue', type: 'operating' }),
  acc('4180', 'Re-enrollment Income', 'عواید ثبت مجدد', 'income', { parent: '4199', group: 'Educational Revenue', type: 'operating' }),

  acc('4298', 'Other Revenue', 'سایر عواید', 'income', { parent: '4000', group: 'Other Revenue', type: 'group', posting: false }),
  acc('4200', 'Donations Income', 'عواید کمک‌ها', 'income', { parent: '4298', group: 'Other Revenue', type: 'donation', templates: [...SCHOOLS, 'MADRASA', 'PRIVATE_INSTITUTE'] }),
  acc('4210', 'Grants Income', 'عواید کمک‌های بلاعوض', 'income', { parent: '4298', group: 'Other Revenue', type: 'grant', templates: [...SCHOOLS, 'MADRASA', 'COLLEGE_INSTITUTE'] }),
  acc('4220', 'Sponsorship Income', 'عواید حمایت مالی', 'income', { parent: '4298', group: 'Other Revenue', type: 'sponsorship' }),
  acc('4230', 'Rental Income', 'عواید کرایه', 'income', { parent: '4298', group: 'Other Revenue', type: 'other' }),
  acc('4240', 'Consultancy Income', 'عواید مشاوره', 'income', { parent: '4298', group: 'Other Revenue', type: 'other', templates: [...COMMERCIAL, 'COLLEGE_INSTITUTE'] }),
  acc('4250', 'Event Income', 'عواید رویدادها', 'income', { parent: '4298', group: 'Other Revenue', type: 'other' }),
  acc('4260', 'Other Service Income', 'عواید سایر خدمات', 'income', { parent: '4298', group: 'Other Revenue', type: 'other' }),
  acc('4270', 'Zakat Contributions', 'وجوه زکات', 'income', { parent: '4298', group: 'Other Revenue', type: 'restricted', templates: MADRASA }),
  acc('4280', 'Waqf Income', 'عواید وقف', 'income', { parent: '4298', group: 'Other Revenue', type: 'restricted', templates: MADRASA }),
  acc('4290', 'Other Institutional Income', 'سایر عواید مؤسسه', 'income', { parent: '4298', group: 'Other Revenue', type: 'other' }),

  acc('4399', 'Other Income', 'سایر درآمدها', 'income', { parent: '4000', group: 'Other Income', type: 'group', posting: false }),
  acc('4300', 'Interest Income', 'عواید سود', 'income', { parent: '4399', group: 'Other Income', type: 'non_operating' }),
  acc('4310', 'Foreign Exchange Gain', 'سود تبادله اسعار', 'income', { parent: '4399', group: 'Other Income', type: 'fx' }),
  acc('4320', 'Asset Disposal Gain', 'سود فروش دارایی', 'income', { parent: '4399', group: 'Other Income', type: 'non_operating' }),
  acc('4330', 'Other Non-operating Income', 'سایر درآمدهای غیرعملیاتی', 'income', { parent: '4399', group: 'Other Income', type: 'non_operating' }),

  acc('4499', 'Contra Revenue', 'کاهنده عواید', 'income', { parent: '4000', group: 'Contra Revenue', type: 'group', posting: false }),
  acc('4400', 'Student Discounts', 'تخفیف شاگردان', 'income', { parent: '4499', group: 'Contra Revenue', type: 'contra_revenue', debit: true }),
  acc('4410', 'Scholarship Discounts', 'تخفیف بورسیه', 'income', { parent: '4499', group: 'Contra Revenue', type: 'contra_revenue', debit: true, templates: [...SCHOOLS, 'MADRASA', 'PRIVATE_INSTITUTE'] }),
  acc('4420', 'Student Refunds and Fee Reversals', 'برگشتی و برگشت فیس', 'income', { parent: '4499', group: 'Contra Revenue', type: 'contra_revenue', debit: true }),
  acc('4430', 'Sales Returns', 'برگشت فروش', 'income', { parent: '4499', group: 'Contra Revenue', type: 'contra_revenue', debit: true }),

  acc('5000', 'Expenses', 'مصارف', 'expense', { group: 'Expenses', type: 'group', posting: false }),
  acc('5099', 'HR and Payroll', 'منابع بشری و معاشات', 'expense', { parent: '5000', group: 'HR', type: 'group', posting: false }),
  acc('5001', 'Teacher Salaries Expense', 'مصرف معاش استادان', 'expense', { parent: '5099', group: 'HR', type: 'payroll' }),
  acc('5002', 'Administrative Salaries Expense', 'مصرف معاش اداری', 'expense', { parent: '5099', group: 'HR', type: 'payroll' }),
  acc('5003', 'Management Salaries Expense', 'مصرف معاش مدیریت', 'expense', { parent: '5099', group: 'HR', type: 'payroll' }),
  acc('5004', 'Employee Benefits Expense', 'مصرف مزایای کارمندان', 'expense', { parent: '5099', group: 'HR', type: 'payroll' }),
  acc('5005', 'Overtime Expense', 'مصرف اضافه‌کاری', 'expense', { parent: '5099', group: 'HR', type: 'payroll' }),
  acc('5006', 'Recruitment Expense', 'مصرف استخدام', 'expense', { parent: '5099', group: 'HR', type: 'operating' }),
  acc('5007', 'Staff Training Expense', 'مصرف آموزش کارمندان', 'expense', { parent: '5099', group: 'HR', type: 'operating' }),
  acc('5008', 'Employee Insurance Expense', 'مصرف بیمه کارمندان', 'expense', { parent: '5099', group: 'HR', type: 'operating' }),

  acc('5199', 'Facilities', 'تأسیسات', 'expense', { parent: '5000', group: 'Facilities', type: 'group', posting: false }),
  acc('5101', 'Building Rent Expense', 'مصرف کرایه ساختمان', 'expense', { parent: '5199', group: 'Facilities', type: 'operating' }),
  acc('5102', 'Building Maintenance Expense', 'مصرف ترمیم ساختمان', 'expense', { parent: '5199', group: 'Facilities', type: 'operating' }),
  acc('5103', 'Classroom Maintenance Expense', 'مصرف ترمیم صنف', 'expense', { parent: '5199', group: 'Facilities', type: 'operating' }),
  acc('5104', 'Furniture Maintenance Expense', 'مصرف ترمیم فرنیچر', 'expense', { parent: '5199', group: 'Facilities', type: 'operating' }),
  acc('5105', 'Security Expense', 'مصرف امنیت', 'expense', { parent: '5199', group: 'Facilities', type: 'operating' }),
  acc('5106', 'Cleaning Expense', 'مصرف پاک‌کاری', 'expense', { parent: '5199', group: 'Facilities', type: 'operating' }),

  acc('5299', 'Utilities', 'خدمات', 'expense', { parent: '5000', group: 'Utilities', type: 'group', posting: false }),
  acc('5201', 'Electricity Expense', 'مصرف برق', 'expense', { parent: '5299', group: 'Utilities', type: 'operating' }),
  acc('5202', 'Water Expense', 'مصرف آب', 'expense', { parent: '5299', group: 'Utilities', type: 'operating' }),
  acc('5203', 'Internet Expense', 'مصرف انترنت', 'expense', { parent: '5299', group: 'Utilities', type: 'operating' }),
  acc('5204', 'Telephone Expense', 'مصرف تلفن', 'expense', { parent: '5299', group: 'Utilities', type: 'operating' }),
  acc('5205', 'Heating Expense', 'مصرف گرمایش', 'expense', { parent: '5299', group: 'Utilities', type: 'operating' }),

  acc('5399', 'Educational Operations', 'عملیات آموزشی', 'expense', { parent: '5000', group: 'Education', type: 'group', posting: false }),
  acc('5301', 'Teaching Materials Expense', 'مصرف مواد تدریسی', 'expense', { parent: '5399', group: 'Education', type: 'operating' }),
  acc('5302', 'Examination Materials Expense', 'مصرف مواد امتحان', 'expense', { parent: '5399', group: 'Education', type: 'operating' }),
  acc('5303', 'Library Materials Expense', 'مصرف مواد کتابخانه', 'expense', { parent: '5399', group: 'Education', type: 'operating', templates: [...SCHOOLS, 'MADRASA'] }),
  acc('5304', 'Laboratory Supplies Expense', 'مصرف لوازم لابراتوار', 'expense', { parent: '5399', group: 'Education', type: 'operating', templates: SCHOOLS }),
  acc('5305', 'Student Activities Expense', 'مصرف فعالیت‌های شاگردان', 'expense', { parent: '5399', group: 'Education', type: 'operating' }),
  acc('5306', 'Educational Workshops Expense', 'مصرف ورکشاپ آموزشی', 'expense', { parent: '5399', group: 'Education', type: 'operating' }),
  acc('5307', 'Student Support Expense', 'مصرف حمایت شاگردان', 'expense', { parent: '5399', group: 'Education', type: 'operating' }),
  acc('5308', 'Food and Kitchen Expense', 'مصرف غذا و آشپزخانه', 'expense', { parent: '5399', group: 'Education', type: 'operating', templates: MADRASA }),
  acc('5309', 'Accommodation Expense', 'مصرف خوابگاه', 'expense', { parent: '5399', group: 'Education', type: 'operating', templates: [...MADRASA, 'COLLEGE_INSTITUTE'] }),
  acc('5310', 'Religious Education Materials Expense', 'مصرف مواد تعلیمات دینی', 'expense', { parent: '5399', group: 'Education', type: 'operating', templates: MADRASA }),
  acc('5320', 'Cost of Goods Sold', 'بهای تمام‌شده کالای فروش‌رفته', 'expense', { parent: '5399', group: 'Education', type: 'cogs' }),
  acc('5321', 'Inventory Adjustment Expense', 'مصرف تعدیل موجودی', 'expense', { parent: '5399', group: 'Education', type: 'operating' }),

  acc('5499', 'Administration', 'اداره', 'expense', { parent: '5000', group: 'Administration', type: 'group', posting: false }),
  acc('5401', 'Office Supplies Expense', 'مصرف لوازم دفتری', 'expense', { parent: '5499', group: 'Administration', type: 'operating' }),
  acc('5402', 'Printing Expense', 'مصرف چاپ', 'expense', { parent: '5499', group: 'Administration', type: 'operating' }),
  acc('5403', 'Stationery Expense', 'مصرف قرطاسیه', 'expense', { parent: '5499', group: 'Administration', type: 'operating' }),
  acc('5404', 'Legal Fees', 'فیس حقوقی', 'expense', { parent: '5499', group: 'Administration', type: 'operating' }),
  acc('5405', 'Audit Fees', 'فیس حسابرسی', 'expense', { parent: '5499', group: 'Administration', type: 'operating' }),
  acc('5406', 'Administrative Travel Expense', 'مصرف سفر اداری', 'expense', { parent: '5499', group: 'Administration', type: 'operating' }),
  acc('5407', 'Meeting Expense', 'مصرف جلسات', 'expense', { parent: '5499', group: 'Administration', type: 'operating' }),
  acc('5408', 'Professional Services Expense', 'مصرف خدمات مسلکی', 'expense', { parent: '5499', group: 'Administration', type: 'operating' }),

  acc('5599', 'Marketing', 'بازاریابی', 'expense', { parent: '5000', group: 'Marketing', type: 'group', posting: false, templates: COMMERCIAL }),
  acc('5501', 'Advertising Expense', 'مصرف اعلانات', 'expense', { parent: '5599', group: 'Marketing', type: 'operating', templates: COMMERCIAL }),
  acc('5502', 'Social Media Marketing Expense', 'مصرف بازاریابی شبکه‌های اجتماعی', 'expense', { parent: '5599', group: 'Marketing', type: 'operating', templates: COMMERCIAL }),
  acc('5503', 'Website Promotion Expense', 'مصرف تبلیغ وب‌سایت', 'expense', { parent: '5599', group: 'Marketing', type: 'operating', templates: COMMERCIAL }),
  acc('5504', 'SMS and Communication Expense', 'مصرف پیامک و ارتباطات', 'expense', { parent: '5599', group: 'Marketing', type: 'operating' }),
  acc('5505', 'Public Relations Expense', 'مصرف روابط عامه', 'expense', { parent: '5599', group: 'Marketing', type: 'operating', templates: COMMERCIAL }),

  acc('5699', 'IT', 'فناوری اطلاعات', 'expense', { parent: '5000', group: 'IT', type: 'group', posting: false }),
  acc('5601', 'Software Subscription Expense', 'مصرف اشتراک نرم‌افزار', 'expense', { parent: '5699', group: 'IT', type: 'operating' }),
  acc('5602', 'Hosting Expense', 'مصرف میزبانی', 'expense', { parent: '5699', group: 'IT', type: 'operating' }),
  acc('5603', 'Domain Expense', 'مصرف دامنه', 'expense', { parent: '5699', group: 'IT', type: 'operating' }),
  acc('5604', 'Server Infrastructure Expense', 'مصرف زیرساخت سرور', 'expense', { parent: '5699', group: 'IT', type: 'operating' }),
  acc('5605', 'Technical Support Expense', 'مصرف پشتیبانی فنی', 'expense', { parent: '5699', group: 'IT', type: 'operating' }),
  acc('5606', 'Backup Expense', 'مصرف پشتیبان‌گیری', 'expense', { parent: '5699', group: 'IT', type: 'operating' }),

  acc('5799', 'Financial Expenses', 'مصارف مالی', 'expense', { parent: '5000', group: 'Financial', type: 'group', posting: false }),
  acc('5701', 'Bank Charges Expense', 'مصرف کارمزد بانک', 'expense', { parent: '5799', group: 'Financial', type: 'financial' }),
  acc('5702', 'Payment Gateway Charges', 'مصرف درگاه پرداخت', 'expense', { parent: '5799', group: 'Financial', type: 'financial' }),
  acc('5703', 'Foreign Exchange Loss', 'زیان تبادله اسعار', 'expense', { parent: '5799', group: 'Financial', type: 'fx' }),
  acc('5704', 'Loan Interest Expense', 'مصرف سود قرضه', 'expense', { parent: '5799', group: 'Financial', type: 'financial' }),

  acc('5899', 'Depreciation', 'استهلاک', 'expense', { parent: '5000', group: 'Depreciation', type: 'group', posting: false }),
  acc('5801', 'Building Depreciation Expense', 'مصرف استهلاک ساختمان', 'expense', { parent: '5899', group: 'Depreciation', type: 'depreciation' }),
  acc('5802', 'Furniture Depreciation Expense', 'مصرف استهلاک فرنیچر', 'expense', { parent: '5899', group: 'Depreciation', type: 'depreciation' }),
  acc('5803', 'Computer Depreciation Expense', 'مصرف استهلاک کمپیوتر', 'expense', { parent: '5899', group: 'Depreciation', type: 'depreciation' }),
  acc('5804', 'Vehicle Depreciation Expense', 'مصرف استهلاک وسایط', 'expense', { parent: '5899', group: 'Depreciation', type: 'depreciation' }),
  acc('5805', 'Equipment Depreciation Expense', 'مصرف استهلاک تجهیزات', 'expense', { parent: '5899', group: 'Depreciation', type: 'depreciation' }),
  acc('5806', 'Software Amortization Expense', 'مصرف استهلاک نرم‌افزار', 'expense', { parent: '5899', group: 'Depreciation', type: 'depreciation' }),

  acc('5999', 'Other Expenses', 'سایر مصارف', 'expense', { parent: '5000', group: 'Other', type: 'group', posting: false }),
  acc('5901', 'Bad Debt Expense', 'مصرف مطالبات سوخت‌شده', 'expense', { parent: '5999', group: 'Other', type: 'operating' }),
  acc('5902', 'Asset Disposal Loss', 'زیان فروش دارایی', 'expense', { parent: '5999', group: 'Other', type: 'non_operating' }),
  acc('5903', 'Other Operating Expense', 'سایر مصارف عملیاتی', 'expense', { parent: '5999', group: 'Other', type: 'operating' }),
  acc('5904', 'Income Tax Expense', 'مصرف مالیات بر درآمد', 'expense', { parent: '5999', group: 'Other', type: 'tax' }),
];

export function catalogByCode() {
  return new Map(COA_CATALOG.map((account) => [account.code, account]));
}

export function isAccountEnabledForTemplate(account: CatalogAccount, template: InstitutionTemplate) {
  return account.templates === 'all' || account.templates.includes(template);
}

export function catalogStats(template?: InstitutionTemplate) {
  const accounts = template ? COA_CATALOG.filter((row) => isAccountEnabledForTemplate(row, template)) : COA_CATALOG;
  const posting = accounts.filter((row) => row.isPosting);
  const groups = accounts.filter((row) => row.isGroup);
  const byClass = { asset: 0, liability: 0, equity: 0, income: 0, expense: 0 };
  for (const row of accounts) byClass[row.accountClass] += 1;
  return { total: accounts.length, posting: posting.length, groups: groups.length, byClass };
}

const codes = COA_CATALOG.map((row) => row.code);
if (new Set(codes).size !== codes.length) {
  throw new Error('Chart of accounts catalog contains duplicate codes.');
}
