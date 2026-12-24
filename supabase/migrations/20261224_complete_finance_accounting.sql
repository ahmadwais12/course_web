-- Complete POUYAN finance: chart extensions, mappings, funds, banks, refunds, audit, RLS.
-- Reuses existing accounts / journals / journal_entries. Does not drop tenant data.

alter table public.accounts
  add column if not exists account_class text,
  add column if not exists account_group text,
  add column if not exists subtype text,
  add column if not exists is_group_account boolean not null default false,
  add column if not exists is_posting_account boolean not null default true,
  add column if not exists allow_reconciliation boolean not null default false,
  add column if not exists currency_code text,
  add column if not exists institution_types text[] default '{}'::text[];

update public.accounts
set account_class = coalesce(account_class, account_type)
where account_class is null;

create unique index if not exists accounts_tenant_code_uidx
  on public.accounts (tenant_id, account_code)
  where account_code is not null;

alter table public.journals
  add column if not exists posting_date date,
  add column if not exists source_module text,
  add column if not exists source_document_id text,
  add column if not exists posting_kind text,
  add column if not exists branch_id uuid,
  add column if not exists status text not null default 'posted',
  add column if not exists approved_by uuid,
  add column if not exists reversal_of_id uuid,
  add column if not exists reversed_by_id uuid;

update public.journals
set posting_date = coalesce(posting_date, journal_date),
    status = case when is_posted then coalesce(nullif(status, ''), 'posted') else coalesce(nullif(status, ''), 'draft') end
where posting_date is null or status is null;

create unique index if not exists journals_source_posting_uidx
  on public.journals (tenant_id, source_module, source_document_id, posting_kind)
  where source_document_id is not null and coalesce(status, 'posted') <> 'reversed';

alter table public.journal_entries
  add column if not exists tenant_id uuid,
  add column if not exists currency_debit numeric(24,8),
  add column if not exists currency_credit numeric(24,8),
  add column if not exists cost_center_id uuid,
  add column if not exists department_id uuid,
  add column if not exists branch_id uuid,
  add column if not exists project_id uuid,
  add column if not exists fund_id uuid,
  add column if not exists party_type text,
  add column if not exists party_id uuid;

update public.journal_entries e
set tenant_id = j.tenant_id
from public.journals j
where e.journal_id = j.id and e.tenant_id is null;

create table if not exists public.accounting_templates (
  code text primary key,
  name text not null,
  description text,
  created_at timestamptz not null default now()
);

insert into public.accounting_templates (code, name, description) values
  ('COURSE_CENTER', 'Course and Training Center', 'Tuition, registration, certification, examinations and teacher expenses.'),
  ('PRIVATE_INSTITUTE', 'Private Educational Institute', 'Owner capital, retained earnings, marketing and commercial course revenue.'),
  ('SCHOOL_ACADEMIC', 'School and Academic Institution', 'Annual tuition, activities, laboratories, libraries and scholarships.'),
  ('COLLEGE_INSTITUTE', 'College and Large Institute', 'Departmental budgets, fixed assets, research and project accounting.'),
  ('MADRASA', 'Madrasa and Religious Institution', 'Restricted donations, Zakat, Waqf, kitchen and accommodation funds.')
on conflict (code) do nothing;

create table if not exists public.tenant_accounting_settings (
  tenant_id uuid primary key references public.tenants(id) on delete cascade,
  template_code text references public.accounting_templates(code),
  require_journal_approval boolean not null default false,
  approval_threshold numeric(24,8) not null default 0,
  initialized_at timestamptz,
  initialized_by uuid,
  updated_at timestamptz not null default now()
);

create table if not exists public.account_mappings (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  module text not null,
  transaction_type text not null,
  category text,
  debit_account_id uuid references public.accounts(id),
  credit_account_id uuid references public.accounts(id),
  debit_account_code text,
  credit_account_code text,
  institution_type text,
  currency_policy text not null default 'transaction',
  branch_id uuid,
  effective_date date not null default current_date,
  is_active boolean not null default true,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, module, transaction_type)
);

create table if not exists public.finance_currencies (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  code text not null check (code ~ '^[A-Z]{3}$'),
  name text not null,
  symbol text,
  flag text,
  decimal_precision integer not null default 2,
  display_format text,
  is_active boolean not null default true,
  is_default boolean not null default false,
  is_base boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, code)
);

alter table public.tenant_exchange_rates
  add column if not exists rate_type text not null default 'mid',
  add column if not exists approval_status text not null default 'approved',
  add column if not exists approved_by uuid,
  add column if not exists expires_on date;

create table if not exists public.cost_centers (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  code text not null,
  name text not null,
  branch_id uuid,
  department_id uuid,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (tenant_id, code)
);

create table if not exists public.finance_funds (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  code text not null,
  name text not null,
  gl_account_id uuid references public.accounts(id),
  is_restricted boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (tenant_id, code)
);

create table if not exists public.finance_fund_transactions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  fund_id uuid not null references public.finance_funds(id),
  journal_id uuid references public.journals(id),
  txn_date date not null default current_date,
  direction text not null check (direction in ('receipt', 'disbursement', 'allocation')),
  amount numeric(24,8) not null,
  currency_code text not null default 'AFN',
  exchange_rate numeric(24,8) not null default 1,
  base_amount numeric(24,8) not null,
  description text,
  created_by uuid,
  created_at timestamptz not null default now()
);

create table if not exists public.finance_bank_accounts (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  code text not null,
  name text not null,
  gl_account_id uuid references public.accounts(id),
  currency_code text not null default 'AFN',
  account_kind text not null default 'bank',
  bank_name text,
  account_number text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (tenant_id, code)
);

create table if not exists public.finance_bank_transactions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  bank_account_id uuid not null references public.finance_bank_accounts(id),
  journal_id uuid references public.journals(id),
  txn_date date not null default current_date,
  txn_type text not null,
  amount numeric(24,8) not null,
  currency_code text not null default 'AFN',
  exchange_rate numeric(24,8) not null default 1,
  base_amount numeric(24,8) not null,
  reference text,
  description text,
  reconciled boolean not null default false,
  created_by uuid,
  created_at timestamptz not null default now()
);

create table if not exists public.bank_reconciliations (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  bank_account_id uuid not null references public.finance_bank_accounts(id),
  statement_date date not null,
  statement_balance numeric(24,8) not null,
  book_balance numeric(24,8) not null,
  difference numeric(24,8) not null default 0,
  status text not null default 'draft',
  notes text,
  created_by uuid,
  created_at timestamptz not null default now()
);

create table if not exists public.finance_refunds (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  student_id uuid,
  invoice_id uuid,
  payment_id uuid,
  refund_no text not null,
  amount numeric(24,8) not null,
  currency_code text not null default 'AFN',
  exchange_rate numeric(24,8) not null default 1,
  base_amount numeric(24,8) not null,
  reason text,
  status text not null default 'pending',
  journal_id uuid,
  created_by uuid,
  approved_by uuid,
  created_at timestamptz not null default now(),
  unique (tenant_id, refund_no)
);

create table if not exists public.finance_invoice_items (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  description text not null,
  quantity numeric(24,8) not null default 1,
  unit_amount numeric(24,8) not null,
  discount_amount numeric(24,8) not null default 0,
  tax_amount numeric(24,8) not null default 0,
  revenue_account_id uuid references public.accounts(id),
  created_at timestamptz not null default now()
);

create table if not exists public.payment_allocations (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  payment_id uuid not null references public.payments(id) on delete cascade,
  invoice_id uuid not null references public.invoices(id),
  amount numeric(24,8) not null,
  base_amount numeric(24,8) not null,
  created_at timestamptz not null default now()
);

create table if not exists public.tax_rates (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null,
  rate numeric(24,8) not null default 0,
  tax_type text not null default 'output',
  jurisdiction text,
  payable_account_id uuid references public.accounts(id),
  receivable_account_id uuid references public.accounts(id),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.finance_budgets (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null,
  fiscal_year text,
  period_type text not null default 'annual',
  branch_id uuid,
  department_id uuid,
  cost_center_id uuid,
  status text not null default 'draft',
  created_by uuid,
  created_at timestamptz not null default now()
);

create table if not exists public.finance_budget_lines (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  budget_id uuid not null references public.finance_budgets(id) on delete cascade,
  account_id uuid not null references public.accounts(id),
  period_month integer,
  amount numeric(24,8) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.finance_fixed_assets (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  asset_code text not null,
  name text not null,
  category text,
  acquisition_date date,
  cost numeric(24,8) not null default 0,
  residual_value numeric(24,8) not null default 0,
  useful_life_months integer not null default 60,
  depreciation_method text not null default 'straight_line',
  accumulated_depreciation numeric(24,8) not null default 0,
  gl_asset_account_id uuid references public.accounts(id),
  gl_accum_account_id uuid references public.accounts(id),
  gl_expense_account_id uuid references public.accounts(id),
  status text not null default 'active',
  location text,
  holder text,
  created_at timestamptz not null default now(),
  unique (tenant_id, asset_code)
);

create table if not exists public.finance_asset_depreciation (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  asset_id uuid not null references public.finance_fixed_assets(id) on delete cascade,
  period_date date not null,
  amount numeric(24,8) not null,
  journal_id uuid references public.journals(id),
  created_at timestamptz not null default now(),
  unique (asset_id, period_date)
);

create table if not exists public.accounting_audit_logs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  actor_id uuid,
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists account_mappings_tenant_idx on public.account_mappings (tenant_id, module);
create index if not exists accounting_audit_logs_tenant_idx on public.accounting_audit_logs (tenant_id, created_at desc);
create index if not exists finance_refunds_tenant_idx on public.finance_refunds (tenant_id, created_at desc);
create index if not exists finance_bank_transactions_account_idx on public.finance_bank_transactions (bank_account_id, txn_date desc);

create or replace function public.prevent_posted_journal_mutation()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'DELETE' and old.is_posted is true and coalesce(old.status, 'posted') <> 'draft' then
    raise exception 'Posted journals cannot be deleted. Reverse the journal instead.';
  end if;
  if tg_op = 'UPDATE' and old.is_posted is true then
    if new.total_debit is distinct from old.total_debit
       or new.total_credit is distinct from old.total_credit
       or new.journal_date is distinct from old.journal_date
       or new.description is distinct from old.description then
      if coalesce(new.status, '') <> 'reversed' then
        raise exception 'Posted journals are immutable. Reverse and replace the journal instead.';
      end if;
    end if;
  end if;
  return coalesce(new, old);
end;
$$;

drop trigger if exists journals_posted_immutable on public.journals;
create trigger journals_posted_immutable
before update or delete on public.journals
for each row execute function public.prevent_posted_journal_mutation();

create or replace function public.prevent_group_account_posting()
returns trigger
language plpgsql
as $$
declare
  v_group boolean;
  v_posting boolean;
begin
  select coalesce(is_group_account, false), coalesce(is_posting_account, true)
    into v_group, v_posting
    from public.accounts
   where id = new.account_id;
  if v_group or v_posting is false then
    raise exception 'Group accounts cannot receive journal postings.';
  end if;
  return new;
end;
$$;

drop trigger if exists journal_entries_no_group_posting on public.journal_entries;
create trigger journal_entries_no_group_posting
before insert or update on public.journal_entries
for each row execute function public.prevent_group_account_posting();

do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'account_mappings','finance_currencies','cost_centers','finance_funds','finance_fund_transactions',
    'finance_bank_accounts','finance_bank_transactions','bank_reconciliations','finance_refunds',
    'finance_invoice_items','payment_allocations','tax_rates','finance_budgets','finance_budget_lines',
    'finance_fixed_assets','finance_asset_depreciation','accounting_audit_logs','tenant_accounting_settings',
    'accounting_templates'
  ]
  loop
    execute format('alter table public.%I enable row level security', tbl);
    execute format('revoke all on public.%I from anon, authenticated', tbl);
    execute format('grant all on public.%I to service_role', tbl);
  end loop;
end $$;

insert into public.permissions (name, guard_name)
select perm, 'web'
from unnest(array[
  'finance_dashboard.view','finance_dashboard.create','finance_dashboard.edit','finance_dashboard.delete',
  'account_mappings.view','account_mappings.create','account_mappings.edit','account_mappings.delete',
  'journal_entries.view','journal_entries.create','journal_entries.edit','journal_entries.delete',
  'invoices.view','invoices.create','invoices.edit','invoices.delete',
  'refunds.view','refunds.create','refunds.edit','refunds.delete',
  'accounts_payable.view','accounts_payable.create','accounts_payable.edit','accounts_payable.delete',
  'cash_bank.view','cash_bank.create','cash_bank.edit','cash_bank.delete',
  'bank_reconciliation.view','bank_reconciliation.create','bank_reconciliation.edit','bank_reconciliation.delete',
  'payroll_accounting.view','payroll_accounting.create','payroll_accounting.edit','payroll_accounting.delete',
  'finance_budgets.view','finance_budgets.create','finance_budgets.edit','finance_budgets.delete',
  'inventory_accounting.view','inventory_accounting.create','inventory_accounting.edit','inventory_accounting.delete',
  'finance_funds.view','finance_funds.create','finance_funds.edit','finance_funds.delete',
  'finance_taxes.view','finance_taxes.create','finance_taxes.edit','finance_taxes.delete',
  'cost_centers.view','cost_centers.create','cost_centers.edit','cost_centers.delete',
  'finance_settings.view','finance_settings.create','finance_settings.edit','finance_settings.delete',
  'currencies.view','currencies.create','currencies.edit','currencies.delete',
  'exchange_rates.view','exchange_rates.create','exchange_rates.edit','exchange_rates.delete',
  'fx_gain_loss.view','fx_gain_loss.create','fx_gain_loss.edit','fx_gain_loss.delete'
]) as perm
where not exists (select 1 from public.permissions p where p.name = perm);

insert into public.role_has_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
cross join public.permissions p
where r.slug in ('ceo', 'super_admin')
  and p.name like any (array[
    'finance_dashboard.%','account_mappings.%','journal_entries.%','invoices.%','refunds.%',
    'accounts_payable.%','cash_bank.%','bank_reconciliation.%','payroll_accounting.%','finance_budgets.%',
    'inventory_accounting.%','finance_funds.%','finance_taxes.%','cost_centers.%','finance_settings.%',
    'currencies.%','exchange_rates.%','fx_gain_loss.%'
  ])
  and not exists (
    select 1 from public.role_has_permissions rhp
    where rhp.role_id = r.id and rhp.permission_id = p.id
  );
