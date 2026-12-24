/**
 * Map dashboard routes → permission module (Karwann-style `{module}.view|create|edit|delete`).
 * Longest prefix wins.
 */

import { buildPermissionName } from '@/lib/permission-modules';
import { portalModuleFromPath } from '@/lib/portal-permissions';

export type CrudAction = 'view' | 'create' | 'edit' | 'delete';

/** Exact path overrides (checked before prefix rules). */
const EXACT_ROUTE_MODULE: Record<string, string> = {
  '/dashboard': 'dashboard',
  '/ai-assistant': 'ai_assistant',
  '/ai-assistant/settings': 'settings',
  '/profile': 'dashboard',
  '/students/create': 'students',
  '/business/create': 'business',
  '/reports': 'reports',
  '/inventory': 'inventory',
  '/support': 'support',
  '/observers': 'observers',
};

/**
 * Prefix → module. Order does not matter; longest matching prefix is used.
 * Keep in sync with sidebar hrefs + `PERMISSION_MODULES`.
 */
const PREFIX_ROUTE_MODULE: Array<{ prefix: string; module: string }> = [
  // Users & security
  { prefix: '/users/roles', module: 'roles' },
  { prefix: '/users/permissions', module: 'permissions' },
  { prefix: '/users/login-history', module: 'login_history' },
  { prefix: '/users/deletion-requests', module: 'deletion_requests' },
  { prefix: '/users', module: 'users' },
  { prefix: '/id-cards', module: 'id_cards' },
  { prefix: '/logs', module: 'logs' },
  { prefix: '/trash', module: 'trash' },
  { prefix: '/observers/directory', module: 'visitors' },
  { prefix: '/observers', module: 'observers' },

  // Organization / business
  { prefix: '/business/branches', module: 'branches' },
  { prefix: '/business', module: 'business' },
  { prefix: '/organization/academic-years', module: 'academic_years' },
  { prefix: '/organization/terms', module: 'terms' },
  { prefix: '/organization/departments', module: 'departments' },
  { prefix: '/organization', module: 'organization' },
  { prefix: '/ports/business-types', module: 'business_types' },
  { prefix: '/ports', module: 'grades' },
  { prefix: '/ports/plans', module: 'plans' },
  { prefix: '/ports/programs', module: 'programs' },
  { prefix: '/ports/durations', module: 'durations' },
  { prefix: '/ports/student-levels', module: 'student_levels' },
  { prefix: '/ports/classes', module: 'classes' },
  { prefix: '/ports/messaging-types', module: 'messaging_types' },
  { prefix: '/settings/manual', module: 'user_manual' },
  { prefix: '/settings/docs', module: 'system_docs' },
  { prefix: '/settings', module: 'settings' },

  // Academic
  { prefix: '/courses', module: 'courses' },
  { prefix: '/academic/subjects', module: 'subjects' },
  { prefix: '/academic/classrooms', module: 'classrooms' },
  { prefix: '/academic/timetable', module: 'timetable' },
  { prefix: '/academic/teachers', module: 'teachers' },
  { prefix: '/academic/enrollment', module: 'enrollment' },
  { prefix: '/academic/exams', module: 'exams' },
  { prefix: '/academic/certificates', module: 'certificates' },
  { prefix: '/academic', module: 'academic' },
  { prefix: '/classes', module: 'classes' },
  { prefix: '/students', module: 'students' },
  { prefix: '/attendance', module: 'attendance' },
  { prefix: '/grades', module: 'grades' },
  { prefix: '/books', module: 'books' },

  // Admissions
  { prefix: '/admissions/applications', module: 'admissions_applications' },
  { prefix: '/admissions/enrollment', module: 'admissions_enrollment' },
  { prefix: '/admissions/waiting-list', module: 'waiting_list' },
  { prefix: '/admissions/transfers', module: 'transfers' },
  { prefix: '/admissions', module: 'admissions' },

  // Finance
  { prefix: '/finance/fee-structures', module: 'fee_structures' },
  { prefix: '/finance/student-fees', module: 'student_fees' },
  { prefix: '/finance/expenses', module: 'expenses' },
  { prefix: '/finance/assets-inventory', module: 'finance_assets' },
  { prefix: '/finance/income', module: 'income' },
  { prefix: '/finance/accounts', module: 'accounts' },
  { prefix: '/finance/vouchers', module: 'vouchers' },
  { prefix: '/finance/chart-of-accounts', module: 'chart_of_accounts' },
  { prefix: '/finance/general-ledger', module: 'general_ledger' },
  { prefix: '/finance/opening-balances', module: 'opening_balances' },
  { prefix: '/finance/fiscal-year-closing', module: 'fiscal_year_closing' },
  { prefix: '/finance/fiscal-years', module: 'fiscal_years' },
  { prefix: '/finance/reports', module: 'finance_reports' },
  { prefix: '/finance/mappings', module: 'account_mappings' },
  { prefix: '/finance/journals', module: 'journal_entries' },
  { prefix: '/finance/invoices', module: 'invoices' },
  { prefix: '/finance/refunds', module: 'refunds' },
  { prefix: '/finance/customers', module: 'invoices' },
  { prefix: '/finance/payables', module: 'accounts_payable' },
  { prefix: '/finance/purchases', module: 'purchases' },
  { prefix: '/finance/cash-bank', module: 'cash_bank' },
  { prefix: '/finance/bank-reconciliation', module: 'bank_reconciliation' },
  { prefix: '/finance/payroll-accounting', module: 'payroll_accounting' },
  { prefix: '/finance/budgets', module: 'finance_budgets' },
  { prefix: '/finance/inventory-accounting', module: 'inventory_accounting' },
  { prefix: '/finance/fixed-assets', module: 'finance_assets' },
  { prefix: '/finance/funds', module: 'finance_funds' },
  { prefix: '/finance/taxes', module: 'finance_taxes' },
  { prefix: '/finance/cost-centers', module: 'cost_centers' },
  { prefix: '/finance/currencies', module: 'currencies' },
  { prefix: '/finance/exchange-rates', module: 'exchange_rates' },
  { prefix: '/finance/fx', module: 'fx_gain_loss' },
  { prefix: '/finance/settings', module: 'finance_settings' },
  { prefix: '/finance', module: 'finance_dashboard' },
  { prefix: '/payments', module: 'payments' },
  { prefix: '/reports/finance', module: 'finance_reports' },

  // HR
  { prefix: '/hr/staff', module: 'staff' },
  { prefix: '/hr/designations', module: 'designations' },
  { prefix: '/hr/contracts', module: 'contracts' },
  { prefix: '/hr/attendance', module: 'hr_attendance' },
  { prefix: '/hr/payroll', module: 'payroll' },
  { prefix: '/hr/recruitment', module: 'recruitment' },
  { prefix: '/hr', module: 'hr' },
  { prefix: '/leaves', module: 'leaves' },
  { prefix: '/salaries', module: 'salaries' },
  { prefix: '/compliance', module: 'compliance' },
  { prefix: '/reports/hr', module: 'hr_reports' },

  // Inventory
  { prefix: '/inventory/assets', module: 'assets' },
  { prefix: '/inventory/handovers', module: 'handovers' },
  { prefix: '/inventory/holders', module: 'asset_holders' },
  { prefix: '/inventory/ims-holders', module: 'ims_asset_holders' },
  { prefix: '/inventory/properties', module: 'properties' },
  { prefix: '/inventory/projects', module: 'projects' },
  { prefix: '/inventory/verification', module: 'verification' },
  { prefix: '/inventory/warehouses', module: 'warehouses' },
  { prefix: '/inventory/stock-cards', module: 'inventory_items' },
  { prefix: '/inventory/asset-id-cards', module: 'assets' },
  { prefix: '/inventory/stock-in', module: 'stock_in' },
  { prefix: '/inventory/stock-out', module: 'stock_out' },
  { prefix: '/inventory/transfers', module: 'stock_transfers' },
  { prefix: '/inventory/adjustments', module: 'adjustments' },
  { prefix: '/inventory/suppliers', module: 'suppliers' },
  { prefix: '/inventory/purchases', module: 'purchases' },
  { prefix: '/inventory/transactions', module: 'inventory_transactions' },
  { prefix: '/inventory/items', module: 'inventory_items' },
  { prefix: '/inventory/categories', module: 'inventory_categories' },
  { prefix: '/inventory/units', module: 'inventory_units' },
  { prefix: '/inventory/settings', module: 'inventory_settings' },
  { prefix: '/inventory/vehicles', module: 'fleet' },
  { prefix: '/inventory/vehicle-logs', module: 'fleet' },
  { prefix: '/inventory/fuel-logs', module: 'fleet' },
  { prefix: '/inventory/fleet-reports', module: 'fleet' },
  { prefix: '/inventory/reports', module: 'inventory_reports' },
  { prefix: '/inventory', module: 'inventory' },

  // Communication
  { prefix: '/communication/announcements', module: 'announcements' },
  { prefix: '/communication/sms', module: 'sms' },
  { prefix: '/communication/email', module: 'email' },
  { prefix: '/communication', module: 'communication' },
  { prefix: '/notifications', module: 'notifications' },
  { prefix: '/messaging', module: 'messaging' },
  { prefix: '/support', module: 'support' },
  { prefix: '/feedback', module: 'feedback' },

  // Reports / analytics
  { prefix: '/reports', module: 'reports' },
  { prefix: '/analytics', module: 'analytics' },

  // System
  { prefix: '/system/website', module: 'website' },
  { prefix: '/system/localization', module: 'localization' },
  { prefix: '/system/languages', module: 'languages' },
  { prefix: '/system', module: 'system' },
];

const SORTED_PREFIXES = [...PREFIX_ROUTE_MODULE].sort(
  (a, b) => b.prefix.length - a.prefix.length
);

/** Resolve permission module for a pathname (no query/hash). */
export function moduleForPath(pathname: string): string | null {
  const path = (pathname || '/').split('?')[0].replace(/\/$/, '') || '/';
  const portalMod = portalModuleFromPath(path);
  if (portalMod) return portalMod;
  if (EXACT_ROUTE_MODULE[path]) return EXACT_ROUTE_MODULE[path];
  for (const { prefix, module } of SORTED_PREFIXES) {
    if (path === prefix || path.startsWith(`${prefix}/`)) return module;
  }
  return null;
}

export function permissionForPath(pathname: string, action: CrudAction = 'view') {
  const module = moduleForPath(pathname);
  if (!module) return null;
  return buildPermissionName(module, action);
}

export function crudPermissionsForModule(module: string) {
  return {
    view: buildPermissionName(module, 'view'),
    create: buildPermissionName(module, 'create'),
    edit: buildPermissionName(module, 'edit'),
    delete: buildPermissionName(module, 'delete'),
  };
}

/** Sidebar/nav helper: view permission for an href. */
export function viewPermissionForHref(href: string) {
  return permissionForPath(href, 'view');
}
