-- Multi-currency foundation for tenant finance.
-- Amount columns retain exact decimal arithmetic with 8 fractional digits.
-- Legacy tables did not retain a currency code. Existing monetary rows are
-- classified as AFN by this migration; verify historical records first and
-- revise/backfill the affected rows if any legacy transactions were USD.
-- These views depend on columns whose numeric scale is widened below; recreate them
-- as security-invoker views and aggregate payment values in the tenant base currency.
drop view if exists public.overdue_invoices;
drop view if exists public.student_payment_summary;

alter table public.tenants
  add column if not exists base_currency_code text not null default 'AFN';

alter table public.expenses
  alter column amount type numeric(24,8) using amount::numeric(24,8),
  add column if not exists currency_code text not null default 'AFN',
  add column if not exists exchange_rate numeric(24,8) not null default 1,
  add column if not exists base_amount numeric(24,8),
  add column if not exists base_currency_code text not null default 'AFN';

update public.expenses
set base_amount = amount
where base_amount is null;

alter table public.payments
  alter column amount type numeric(24,8) using amount::numeric(24,8),
  alter column discount_amount type numeric(24,8) using discount_amount::numeric(24,8),
  alter column refund_amount type numeric(24,8) using refund_amount::numeric(24,8),
  add column if not exists currency_code text not null default 'AFN',
  add column if not exists exchange_rate numeric(24,8) not null default 1,
  add column if not exists base_amount numeric(24,8),
  add column if not exists base_currency_code text not null default 'AFN';

update public.payments
set base_amount = amount
where base_amount is null;

alter table public.invoices
  alter column amount type numeric(24,8) using amount::numeric(24,8),
  alter column discount_amount type numeric(24,8) using discount_amount::numeric(24,8),
  alter column tax_amount type numeric(24,8) using tax_amount::numeric(24,8),
  alter column total_amount type numeric(24,8) using total_amount::numeric(24,8),
  alter column paid_amount type numeric(24,8) using paid_amount::numeric(24,8),
  alter column outstanding_amount type numeric(24,8) using outstanding_amount::numeric(24,8),
  add column if not exists currency_code text not null default 'AFN',
  add column if not exists exchange_rate numeric(24,8) not null default 1,
  add column if not exists base_amount numeric(24,8),
  add column if not exists base_currency_code text not null default 'AFN';

update public.invoices
set base_amount = coalesce(total_amount, amount)
where base_amount is null;

alter table public.journals
  alter column total_debit type numeric(24,8) using total_debit::numeric(24,8),
  alter column total_credit type numeric(24,8) using total_credit::numeric(24,8),
  add column if not exists currency_code text not null default 'AFN',
  add column if not exists exchange_rate numeric(24,8) not null default 1,
  add column if not exists base_currency_code text not null default 'AFN',
  add column if not exists base_total_debit numeric(24,8),
  add column if not exists base_total_credit numeric(24,8);

update public.journals
set base_total_debit = total_debit,
    base_total_credit = total_credit
where base_total_debit is null or base_total_credit is null;

alter table public.journal_entries
  alter column debit type numeric(24,8) using debit::numeric(24,8),
  alter column credit type numeric(24,8) using credit::numeric(24,8),
  add column if not exists base_debit numeric(24,8),
  add column if not exists base_credit numeric(24,8);

update public.journal_entries
set base_debit = debit,
    base_credit = credit
where base_debit is null or base_credit is null;

create table if not exists public.tenant_exchange_rates (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  from_currency text not null check (from_currency ~ '^[A-Z]{3}$'),
  to_currency text not null check (to_currency ~ '^[A-Z]{3}$'),
  rate numeric(24,8) not null check (rate > 0),
  effective_date date not null,
  source text,
  notes text,
  created_by uuid,
  created_at timestamptz not null default now(),
  constraint tenant_exchange_rates_distinct_currencies check (from_currency <> to_currency),
  constraint tenant_exchange_rates_unique_effective unique (tenant_id, from_currency, to_currency, effective_date)
);

create index if not exists tenant_exchange_rates_lookup_idx
  on public.tenant_exchange_rates (tenant_id, from_currency, to_currency, effective_date desc);

alter table public.tenant_exchange_rates enable row level security;
revoke all on public.tenant_exchange_rates from anon, authenticated;
grant all on public.tenant_exchange_rates to service_role;

-- Extend exact 8-decimal storage to the other core Finance and payroll amounts.
alter table public.fee_structures
  alter column amount type numeric(24,8) using amount::numeric(24,8),
  alter column late_fee type numeric(24,8) using late_fee::numeric(24,8),
  alter column total_amount type numeric(24,8) using total_amount::numeric(24,8);

alter table public.fee_installments
  alter column amount type numeric(24,8) using amount::numeric(24,8),
  alter column paid_amount type numeric(24,8) using paid_amount::numeric(24,8),
  alter column late_fee type numeric(24,8) using late_fee::numeric(24,8);

alter table public.fee_items
  alter column amount type numeric(24,8) using amount::numeric(24,8);

alter table public.fees
  alter column amount type numeric(24,8) using amount::numeric(24,8);

alter table public.student_fee_assignments
  alter column amount type numeric(24,8) using amount::numeric(24,8),
  alter column total_amount type numeric(24,8) using total_amount::numeric(24,8),
  alter column balance_amount type numeric(24,8) using balance_amount::numeric(24,8),
  alter column paid_amount type numeric(24,8) using paid_amount::numeric(24,8),
  alter column outstanding_amount type numeric(24,8) using outstanding_amount::numeric(24,8),
  alter column late_fee_applied type numeric(24,8) using late_fee_applied::numeric(24,8),
  alter column discount_amount type numeric(24,8) using discount_amount::numeric(24,8);

alter table public.students
  alter column total_fees type numeric(24,8) using total_fees::numeric(24,8),
  alter column paid_amount type numeric(24,8) using paid_amount::numeric(24,8),
  alter column outstanding_balance type numeric(24,8) using outstanding_balance::numeric(24,8);

alter table public.payroll
  alter column total_gross type numeric(24,8) using total_gross::numeric(24,8),
  alter column total_deductions type numeric(24,8) using total_deductions::numeric(24,8),
  alter column total_net type numeric(24,8) using total_net::numeric(24,8);

alter table public.payroll_items
  alter column base_salary type numeric(24,8) using base_salary::numeric(24,8),
  alter column bonus type numeric(24,8) using bonus::numeric(24,8),
  alter column overtime_rate type numeric(24,8) using overtime_rate::numeric(24,8),
  alter column overtime_pay type numeric(24,8) using overtime_pay::numeric(24,8),
  alter column gross_pay type numeric(24,8) using gross_pay::numeric(24,8),
  alter column total_deductions type numeric(24,8) using total_deductions::numeric(24,8),
  alter column net_pay type numeric(24,8) using net_pay::numeric(24,8);

alter table public.salaries
  alter column basic_salary type numeric(24,8) using basic_salary::numeric(24,8),
  alter column bonus type numeric(24,8) using bonus::numeric(24,8),
  alter column overtime_pay type numeric(24,8) using overtime_pay::numeric(24,8),
  alter column gross_salary type numeric(24,8) using gross_salary::numeric(24,8),
  alter column net_salary type numeric(24,8) using net_salary::numeric(24,8);

alter table public.staff
  alter column salary type numeric(24,8) using salary::numeric(24,8);

alter table public.petty_cash_entries
  alter column amount type numeric(24,8) using amount::numeric(24,8);

alter table public.petty_cash_funds
  alter column initial_balance type numeric(24,8) using initial_balance::numeric(24,8),
  alter column current_balance type numeric(24,8) using current_balance::numeric(24,8);

alter table public.receipts
  alter column amount type numeric(24,8) using amount::numeric(24,8);

alter table public.budgets
  alter column allocated_amount type numeric(24,8) using allocated_amount::numeric(24,8),
  alter column spent_amount type numeric(24,8) using spent_amount::numeric(24,8),
  alter column remaining_amount type numeric(24,8) using remaining_amount::numeric(24,8);

alter table public.assets
  alter column purchase_cost type numeric(24,8) using purchase_cost::numeric(24,8),
  alter column current_value type numeric(24,8) using current_value::numeric(24,8);

alter table public.inventory_items
  alter column unit_price type numeric(24,8) using unit_price::numeric(24,8);

alter table public.purchase_orders
  alter column subtotal type numeric(24,8) using subtotal::numeric(24,8),
  alter column tax_amount type numeric(24,8) using tax_amount::numeric(24,8),
  alter column shipping_cost type numeric(24,8) using shipping_cost::numeric(24,8),
  alter column total_amount type numeric(24,8) using total_amount::numeric(24,8);

-- Recreate finance views after widening their source monetary columns.
create view public.overdue_invoices
with (security_invoker = true)
as
select
  i.id,
  i.invoice_number,
  i.student_id,
  s.full_name as student_name,
  i.amount,
  i.currency_code,
  i.exchange_rate,
  i.base_amount,
  i.base_currency_code,
  i.due_date,
  i.status,
  current_date - i.due_date as days_overdue
from public.invoices i
left join public.students s on s.id = i.student_id
where i.due_date < current_date
  and i.status = any (array['Pending'::text, 'Overdue'::text])
order by i.due_date;

create view public.student_payment_summary
with (security_invoker = true)
as
select
  s.id as student_id,
  s.full_name,
  s.student_code,
  s.total_fees,
  s.paid_amount,
  s.outstanding_balance,
  t.base_currency_code,
  count(p.id) as total_payments,
  sum(p.base_amount) as total_paid
from public.students s
left join public.tenants t on t.id = s.tenant_id
left join public.payments p
  on p.student_id = s.id
  and p.status = 'completed'::text
group by
  s.id, s.full_name, s.student_code, s.total_fees, s.paid_amount,
  s.outstanding_balance, t.base_currency_code;

revoke all on public.overdue_invoices, public.student_payment_summary from anon;
grant select on public.overdue_invoices, public.student_payment_summary to authenticated, service_role;

-- Other monetary fields used by course billing, discounts, installments and invoices.
alter table public.course_details
  alter column tuition_fee type numeric(24,8) using tuition_fee::numeric(24,8),
  alter column registration_fee type numeric(24,8) using registration_fee::numeric(24,8);

alter table public.course_applications
  alter column discount_amount type numeric(24,8) using discount_amount::numeric(24,8),
  alter column final_fee type numeric(24,8) using final_fee::numeric(24,8);

alter table public.courses
  alter column promotion_price type numeric(24,8) using promotion_price::numeric(24,8);

alter table public.discounts
  alter column value type numeric(24,8) using value::numeric(24,8),
  alter column min_purchase_amount type numeric(24,8) using min_purchase_amount::numeric(24,8),
  alter column max_discount_amount type numeric(24,8) using max_discount_amount::numeric(24,8);

alter table public.promotions
  alter column value type numeric(24,8) using value::numeric(24,8),
  alter column min_purchase_amount type numeric(24,8) using min_purchase_amount::numeric(24,8),
  alter column max_discount_amount type numeric(24,8) using max_discount_amount::numeric(24,8);

alter table public.installment_plans
  alter column amount type numeric(24,8) using amount::numeric(24,8),
  alter column late_fee type numeric(24,8) using late_fee::numeric(24,8);

alter table public.invoice_items
  alter column unit_price type numeric(24,8) using unit_price::numeric(24,8),
  alter column total type numeric(24,8) using total::numeric(24,8);

alter table public.finance
  alter column amount type numeric(24,8) using amount::numeric(24,8);
