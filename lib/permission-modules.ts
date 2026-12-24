/**
 * Permission modules + default CRUD actions (Karwann SystemModules pattern).
 * Names: `{module}.{action}` e.g. `students.view`, `users.create`.
 */

/** Default actions when creating permissions for a module (Karwann-style). */
export const DEFAULT_PERMISSION_ACTIONS = ['create', 'edit', 'delete', 'view'] as const;

export type PermissionModuleDef = {
  value: string;
  label: string;
};

/**
 * One module per major page / feature area (sidebar + ports).
 * Keep values lowercase snake_case; longest prefixes first in matching helpers.
 */
export const PERMISSION_MODULES: readonly PermissionModuleDef[] = [
  // Platform
  { value: 'dashboard', label: 'Dashboard' },
  { value: 'ai_assistant', label: 'AI Assistant' },

  // Organization / business
  { value: 'business', label: 'Business' },
  { value: 'branches', label: 'Branches' },
  { value: 'branch_assign', label: 'Assign Branch' },
  { value: 'academic_years', label: 'Academic Years' },
  { value: 'terms', label: 'Terms' },
  { value: 'organization', label: 'Organization' },
  { value: 'business_types', label: 'Business Types' },
  { value: 'settings', label: 'Settings' },
  { value: 'user_manual', label: 'User Manual' },
  { value: 'system_docs', label: 'System Docs' },

  // Academic
  { value: 'courses', label: 'Courses' },
  { value: 'subjects', label: 'Subjects' },
  { value: 'student_levels', label: 'Student Levels' },
  { value: 'classes', label: 'Classes' },
  { value: 'classrooms', label: 'Classrooms' },
  { value: 'timetable', label: 'Timetable' },
  { value: 'teachers', label: 'Teachers' },
  { value: 'students', label: 'Students' },
  { value: 'enrollment', label: 'Enrollment' },
  { value: 'attendance', label: 'Attendance' },
  { value: 'exams', label: 'Exams' },
  { value: 'grades', label: 'Grades / Results' },
  { value: 'certificates', label: 'Certificates' },
  { value: 'programs', label: 'Programs' },
  { value: 'durations', label: 'Durations' },
  { value: 'books', label: 'Library Books' },
  { value: 'academic', label: 'Academic' },

  // Admissions
  { value: 'admissions_applications', label: 'Admission Applications' },
  { value: 'admissions_enrollment', label: 'Student Enrollment' },
  { value: 'waiting_list', label: 'Waiting List' },
  { value: 'transfers', label: 'Transfers' },
  { value: 'admissions', label: 'Admissions' },

  // Finance
  { value: 'fee_structures', label: 'Fee Structures' },
  { value: 'student_fees', label: 'Student Fees' },
  { value: 'payments', label: 'Payments' },
  { value: 'expenses', label: 'Expenses' },
  { value: 'finance_assets', label: 'Finance Assets & Inventory' },
  { value: 'income', label: 'Income' },
  { value: 'accounts', label: 'Accounts' },
  { value: 'vouchers', label: 'Vouchers' },
  { value: 'chart_of_accounts', label: 'Chart of Accounts' },
  { value: 'general_ledger', label: 'General Ledger' },
  { value: 'opening_balances', label: 'Opening Balances' },
  { value: 'fiscal_years', label: 'Fiscal Years' },
  { value: 'fiscal_year_closing', label: 'Fiscal Year Closing' },
  { value: 'finance_reports', label: 'Finance Reports' },
  { value: 'finance_dashboard', label: 'Finance Dashboard' },
  { value: 'account_mappings', label: 'Account Mapping' },
  { value: 'journal_entries', label: 'Journal Entries' },
  { value: 'invoices', label: 'Invoices' },
  { value: 'refunds', label: 'Refunds' },
  { value: 'accounts_payable', label: 'Accounts Payable' },
  { value: 'cash_bank', label: 'Cash and Bank' },
  { value: 'bank_reconciliation', label: 'Bank Reconciliation' },
  { value: 'payroll_accounting', label: 'Payroll Accounting' },
  { value: 'finance_budgets', label: 'Budgets' },
  { value: 'inventory_accounting', label: 'Inventory Accounting' },
  { value: 'finance_funds', label: 'Funds' },
  { value: 'finance_taxes', label: 'Taxes' },
  { value: 'cost_centers', label: 'Cost Centers' },
  { value: 'finance_settings', label: 'Finance Settings' },
  { value: 'currencies', label: 'Currencies' },
  { value: 'exchange_rates', label: 'Exchange Rates' },
  { value: 'fx_gain_loss', label: 'FX Gain/Loss' },
  { value: 'finance', label: 'Finance' },

  // HR
  { value: 'staff', label: 'Employees / Staff' },
  { value: 'departments', label: 'Departments' },
  { value: 'designations', label: 'Designations' },
  { value: 'contracts', label: 'Contracts' },
  { value: 'hr_attendance', label: 'HR Attendance' },
  { value: 'leaves', label: 'Leave' },
  { value: 'payroll', label: 'Payroll' },
  { value: 'salaries', label: 'Salaries' },
  { value: 'hr_reports', label: 'HR Reports' },
  { value: 'recruitment', label: 'Recruitment' },
  { value: 'compliance', label: 'Compliance' },
  { value: 'hr', label: 'HR' },

  // Inventory (page-level)
  { value: 'inventory_transactions', label: 'Inventory Transactions' },
  { value: 'inventory_settings', label: 'Inventory Settings' },
  { value: 'inventory_reports', label: 'Inventory Reports' },
  { value: 'inventory_items', label: 'Inventory Items' },
  { value: 'inventory_categories', label: 'Inventory Categories' },
  { value: 'inventory_units', label: 'Inventory Units' },
  { value: 'ims_asset_holders', label: 'IMS Asset Holders' },
  { value: 'asset_holders', label: 'Asset Holders' },
  { value: 'assets', label: 'Assets' },
  { value: 'handovers', label: 'Handovers' },
  { value: 'properties', label: 'Properties' },
  { value: 'projects', label: 'Projects' },
  { value: 'verification', label: 'Asset Verification' },
  { value: 'warehouses', label: 'Warehouses' },
  { value: 'stock_in', label: 'Stock In' },
  { value: 'stock_out', label: 'Stock Out' },
  { value: 'stock_transfers', label: 'Stock Transfers' },
  { value: 'adjustments', label: 'Stock Adjustments' },
  { value: 'suppliers', label: 'Suppliers' },
  { value: 'purchases', label: 'Purchases' },
  { value: 'fleet', label: 'Fleet / Vehicles' },
  { value: 'inventory', label: 'Inventory' },

  // Communication
  { value: 'announcements', label: 'Announcements' },
  { value: 'notifications', label: 'Notifications' },
  { value: 'sms', label: 'SMS' },
  { value: 'email', label: 'Email' },
  { value: 'messaging', label: 'Messages' },
  { value: 'support', label: 'Support' },
  { value: 'feedback', label: 'Feedback' },
  { value: 'messaging_types', label: 'Messaging Types' },
  { value: 'communication', label: 'Communication' },

  // Reports / analytics
  { value: 'reports', label: 'Reports' },
  { value: 'analytics', label: 'Analytics' },
  { value: 'observers', label: 'System Viewer' },

  // Users & security
  { value: 'users', label: 'Users' },
  { value: 'id_cards', label: 'ID Cards' },
  { value: 'roles', label: 'Roles' },
  { value: 'permissions', label: 'Permissions' },
  { value: 'logs', label: 'Activity Logs' },
  { value: 'login_history', label: 'Login History' },
  { value: 'deletion_requests', label: 'Deletion Requests' },
  { value: 'visitors', label: 'Visitors' },
  { value: 'trash', label: 'Trash' },

  // System
  { value: 'system', label: 'System Settings' },
  { value: 'website', label: 'Website Content' },
  { value: 'localization', label: 'Localization' },
  { value: 'languages', label: 'Languages' },
  { value: 'plans', label: 'Plans' },

  // Portal shells (granular portal_* modules are merged at runtime — see portalPermissionModules)
  { value: 'portal_student', label: 'Portal · Student' },
  { value: 'portal_guardian', label: 'Portal · Guardian' },
  { value: 'portal_teacher', label: 'Portal · Teacher' },
  { value: 'portal_employee', label: 'Portal · Employee' },
  { value: 'portal_leave', label: 'Portal · Leave' },
] as const;

/** Roles that always receive every permission (Karwann SuperAdmin pattern → CEO + Super Admin). */
export const FULL_ACCESS_ROLE_SLUGS = ['ceo', 'super_admin'] as const;

const MODULE_KEYS = [...PERMISSION_MODULES.map((item) => item.value)].sort(
  (a, b) => b.length - a.length
);

export function permissionModuleKeys() {
  return PERMISSION_MODULES.map((item) => item.value);
}

export function buildPermissionName(module: string, action: string) {
  return `${module}.${String(action).trim().toLowerCase()}`;
}

/** All default dashboard `module.action` names (portal names come from portal-permissions). */
export function allDefaultPermissionNames() {
  const names: string[] = [];
  for (const mod of PERMISSION_MODULES) {
    for (const action of DEFAULT_PERMISSION_ACTIONS) {
      names.push(buildPermissionName(mod.value, action));
    }
  }
  return names;
}

export function permissionModule(name: string) {
  const value = String(name || '');
  // Portal modules are dynamic: portal_student_attendance.view → portal_student_attendance
  if (value.startsWith('portal_') && value.includes('.')) {
    return value.slice(0, value.lastIndexOf('.'));
  }
  for (const key of MODULE_KEYS) {
    if (value === key || value.startsWith(`${key}.`)) return key;
  }
  return '';
}

export function permissionAbility(name: string, moduleKey = permissionModule(name)) {
  if (!moduleKey) return name;
  const prefix = `${moduleKey}.`;
  return name.startsWith(prefix) ? name.slice(prefix.length) : name;
}

/** Demo rule: lowercase letters, numbers, underscores, and dots, like assets.view */
export function isModulePermissionName(name: string) {
  return /^[a-z0-9_]+(\.[a-z0-9_]+)+$/.test(name);
}
