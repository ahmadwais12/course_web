-- Multi-currency foundation for tenant finance.
-- Amount columns retain exact decimal arithmetic with 8 fractional digits.
-- Legacy tables did not retain transaction currency. Production review found all
-- existing fee structures AFN; all 10 payment rows link to invoices and payment
-- totals equal invoice paid totals; existing expenses and payroll used AFN display.
-- Legacy monetary rows are therefore classified as AFN. Reconcile any later imports
-- before deployment if new historical records have been added since this review.
-- These views depend on columns whose numeric scale is widened below; recreate them
-- as security-invoker views and aggregate payment values in the tenant base currency.
drop view if exists public.overdue_invoices;
drop view if exists public.student_payment_summary;

-- Generated totals must be temporarily removed before their source numeric
-- columns can be widened. They are recreated below with 8-decimal precision.
alter table public.invoices drop column total_amount, drop column outstanding_amount;
alter table public.student_fee_assignments drop column outstanding_amount;
alter table public.students drop column outstanding_balance;
alter table public.payroll_items drop column gross_pay, drop column net_pay;
alter table public.budgets drop column remaining_amount;
alter table public.attendance drop column overtime_pay;
alter table public.staff_attendance drop column overtime_pay;
alter table public.book_purchases drop column total_cost;
alter table public.book_sales drop column total_price, drop column net_total;
alter table public.stock_reconciliation drop column variance_value;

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
  alter column paid_amount type numeric(24,8) using paid_amount::numeric(24,8),
  add column if not exists currency_code text not null default 'AFN',
  add column if not exists exchange_rate numeric(24,8) not null default 1,
  add column if not exists base_amount numeric(24,8),
  add column if not exists base_currency_code text not null default 'AFN';

alter table public.invoices
  add column total_amount numeric(24,8) generated always as ((amount - discount_amount) + tax_amount) stored,
  add column outstanding_amount numeric(24,8) generated always as (((amount - discount_amount) + tax_amount) - paid_amount) stored;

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
  alter column late_fee_applied type numeric(24,8) using late_fee_applied::numeric(24,8),
  alter column discount_amount type numeric(24,8) using discount_amount::numeric(24,8);

alter table public.student_fee_assignments
  add column outstanding_amount numeric(24,8) generated always as (amount - paid_amount) stored;

alter table public.students
  alter column total_fees type numeric(24,8) using total_fees::numeric(24,8),
  alter column paid_amount type numeric(24,8) using paid_amount::numeric(24,8);

alter table public.students
  add column outstanding_balance numeric(24,8) generated always as (total_fees - paid_amount) stored;

alter table public.payroll
  alter column total_gross type numeric(24,8) using total_gross::numeric(24,8),
  alter column total_deductions type numeric(24,8) using total_deductions::numeric(24,8),
  alter column total_net type numeric(24,8) using total_net::numeric(24,8);

alter table public.payroll_items
  alter column base_salary type numeric(24,8) using base_salary::numeric(24,8),
  alter column bonus type numeric(24,8) using bonus::numeric(24,8),
  alter column overtime_rate type numeric(24,8) using overtime_rate::numeric(24,8),
  alter column overtime_pay type numeric(24,8) using overtime_pay::numeric(24,8),
  alter column total_deductions type numeric(24,8) using total_deductions::numeric(24,8);

alter table public.payroll_items
  add column gross_pay numeric(24,8) generated always as ((base_salary + bonus) + overtime_pay) stored,
  add column net_pay numeric(24,8) generated always as (((base_salary + bonus) + overtime_pay) - total_deductions) stored;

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
  alter column spent_amount type numeric(24,8) using spent_amount::numeric(24,8);

alter table public.budgets
  add column remaining_amount numeric(24,8) generated always as (allocated_amount - spent_amount) stored;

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
  and i.status = any (array['pending'::text, 'overdue'::text])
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


-- Invoice and student-fee currency snapshots. Fee structures already carry a
-- currency; the issued invoice and assigned fee must snapshot the conversion rate.
alter table public.invoices
  add column if not exists base_paid_amount numeric(24,8),
  add column if not exists base_outstanding_amount numeric(24,8);

update public.invoices
set base_paid_amount = coalesce(base_paid_amount, paid_amount * exchange_rate),
    base_outstanding_amount = coalesce(base_outstanding_amount, outstanding_amount * exchange_rate);

alter table public.student_fee_assignments
  add column if not exists exchange_rate numeric(24,8) not null default 1,
  add column if not exists base_amount numeric(24,8),
  add column if not exists base_paid_amount numeric(24,8),
  add column if not exists base_outstanding_amount numeric(24,8),
  add column if not exists base_currency_code text not null default 'AFN';

update public.student_fee_assignments
set base_amount = coalesce(base_amount, coalesce(total_amount, amount) * exchange_rate),
    base_paid_amount = coalesce(base_paid_amount, paid_amount * exchange_rate),
    base_outstanding_amount = coalesce(base_outstanding_amount, outstanding_amount * exchange_rate);

-- Payroll and salary currency snapshots.
alter table public.payroll
  add column if not exists currency_code text not null default 'AFN',
  add column if not exists exchange_rate numeric(24,8) not null default 1,
  add column if not exists base_currency_code text not null default 'AFN',
  add column if not exists base_total_gross numeric(24,8),
  add column if not exists base_total_deductions numeric(24,8),
  add column if not exists base_total_net numeric(24,8);

update public.payroll
set base_total_gross = coalesce(base_total_gross, total_gross * exchange_rate),
    base_total_deductions = coalesce(base_total_deductions, total_deductions * exchange_rate),
    base_total_net = coalesce(base_total_net, total_net * exchange_rate);

alter table public.payroll_items
  add column if not exists currency_code text not null default 'AFN',
  add column if not exists exchange_rate numeric(24,8) not null default 1,
  add column if not exists base_currency_code text not null default 'AFN',
  add column if not exists base_salary_amount numeric(24,8),
  add column if not exists base_bonus_amount numeric(24,8),
  add column if not exists base_overtime_pay numeric(24,8),
  add column if not exists base_gross_pay numeric(24,8),
  add column if not exists base_total_deductions numeric(24,8),
  add column if not exists base_net_pay numeric(24,8);

update public.payroll_items
set base_salary_amount = coalesce(base_salary_amount, base_salary * exchange_rate),
    base_bonus_amount = coalesce(base_bonus_amount, bonus * exchange_rate),
    base_overtime_pay = coalesce(base_overtime_pay, overtime_pay * exchange_rate),
    base_gross_pay = coalesce(base_gross_pay, gross_pay * exchange_rate),
    base_total_deductions = coalesce(base_total_deductions, total_deductions * exchange_rate),
    base_net_pay = coalesce(base_net_pay, net_pay * exchange_rate);

alter table public.salaries
  add column if not exists currency_code text not null default 'AFN',
  add column if not exists exchange_rate numeric(24,8) not null default 1,
  add column if not exists base_currency_code text not null default 'AFN',
  add column if not exists base_basic_salary numeric(24,8),
  add column if not exists base_gross_salary numeric(24,8),
  add column if not exists base_net_salary numeric(24,8);

update public.salaries
set base_basic_salary = coalesce(base_basic_salary, basic_salary * exchange_rate),
    base_gross_salary = coalesce(base_gross_salary, gross_salary * exchange_rate),
    base_net_salary = coalesce(base_net_salary, net_salary * exchange_rate);

alter table public.staff
  add column if not exists salary_currency_code text not null default 'AFN',
  add column if not exists salary_exchange_rate numeric(24,8) not null default 1,
  add column if not exists salary_base_amount numeric(24,8),
  add column if not exists salary_base_currency_code text not null default 'AFN';

update public.staff
set salary_base_amount = coalesce(salary_base_amount, salary * salary_exchange_rate);

-- Other Finance, procurement, and asset values keep both source and base values.
alter table public.receipts
  add column if not exists currency_code text not null default 'AFN',
  add column if not exists exchange_rate numeric(24,8) not null default 1,
  add column if not exists base_amount numeric(24,8),
  add column if not exists base_currency_code text not null default 'AFN';

update public.receipts set base_amount = coalesce(base_amount, amount * exchange_rate);

alter table public.petty_cash_entries
  add column if not exists currency_code text not null default 'AFN',
  add column if not exists exchange_rate numeric(24,8) not null default 1,
  add column if not exists base_amount numeric(24,8),
  add column if not exists base_currency_code text not null default 'AFN';

update public.petty_cash_entries set base_amount = coalesce(base_amount, amount * exchange_rate);

alter table public.petty_cash_funds
  add column if not exists currency_code text not null default 'AFN',
  add column if not exists base_currency_code text not null default 'AFN';

alter table public.budgets
  add column if not exists currency_code text not null default 'AFN',
  add column if not exists exchange_rate numeric(24,8) not null default 1,
  add column if not exists base_currency_code text not null default 'AFN',
  add column if not exists base_allocated_amount numeric(24,8),
  add column if not exists base_spent_amount numeric(24,8),
  add column if not exists base_remaining_amount numeric(24,8);

update public.budgets
set base_allocated_amount = coalesce(base_allocated_amount, allocated_amount * exchange_rate),
    base_spent_amount = coalesce(base_spent_amount, spent_amount * exchange_rate),
    base_remaining_amount = coalesce(base_remaining_amount, remaining_amount * exchange_rate);

alter table public.assets
  add column if not exists currency_code text not null default 'AFN',
  add column if not exists exchange_rate numeric(24,8) not null default 1,
  add column if not exists base_currency_code text not null default 'AFN',
  add column if not exists base_purchase_cost numeric(24,8),
  add column if not exists base_current_value numeric(24,8);

update public.assets
set base_purchase_cost = coalesce(base_purchase_cost, purchase_cost * exchange_rate),
    base_current_value = coalesce(base_current_value, current_value * exchange_rate);

alter table public.inventory_items
  add column if not exists currency_code text not null default 'AFN',
  add column if not exists exchange_rate numeric(24,8) not null default 1,
  add column if not exists base_currency_code text not null default 'AFN',
  add column if not exists base_unit_price numeric(24,8);

update public.inventory_items
set base_unit_price = coalesce(base_unit_price, unit_price * exchange_rate);

alter table public.purchase_orders
  add column if not exists currency_code text not null default 'AFN',
  add column if not exists exchange_rate numeric(24,8) not null default 1,
  add column if not exists base_currency_code text not null default 'AFN',
  add column if not exists base_subtotal numeric(24,8),
  add column if not exists base_tax_amount numeric(24,8),
  add column if not exists base_shipping_cost numeric(24,8),
  add column if not exists base_total_amount numeric(24,8);

update public.purchase_orders
set base_subtotal = coalesce(base_subtotal, subtotal * exchange_rate),
    base_tax_amount = coalesce(base_tax_amount, tax_amount * exchange_rate),
    base_shipping_cost = coalesce(base_shipping_cost, shipping_cost * exchange_rate),
    base_total_amount = coalesce(base_total_amount, total_amount * exchange_rate);

alter table public.finance
  add column if not exists currency_code text not null default 'AFN',
  add column if not exists exchange_rate numeric(24,8) not null default 1,
  add column if not exists base_amount numeric(24,8),
  add column if not exists base_currency_code text not null default 'AFN';

update public.finance set base_amount = coalesce(base_amount, amount * exchange_rate);

-- Every journal line has a base-currency equivalent for GL, trial balance and reports.
alter table public.journal_entries
  add column if not exists currency_code text not null default 'AFN',
  add column if not exists exchange_rate numeric(24,8) not null default 1,
  add column if not exists base_currency_code text not null default 'AFN';

update public.journal_entries
set base_debit = coalesce(base_debit, debit * exchange_rate),
    base_credit = coalesce(base_credit, credit * exchange_rate);

create index if not exists payments_invoice_id_idx on public.payments(invoice_id);
create index if not exists payments_student_status_idx on public.payments(student_id, status);

-- Recalculate invoice paid amounts in invoice currency and base currency from
-- completed payment rows. Student denormalized totals are maintained in base currency.
create or replace function public.apply_invoice_payment_delta(
  p_invoice_id uuid,
  p_invoice_amount_delta numeric,
  p_base_amount_delta numeric
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_total numeric(24,8);
  v_base_total numeric(24,8);
  v_paid numeric(24,8);
  v_base_paid numeric(24,8);
  v_due_date date;
begin
  select coalesce(i.total_amount, i.amount, 0),
         coalesce(i.base_amount, coalesce(i.total_amount, i.amount, 0) * i.exchange_rate),
         greatest(coalesce(i.paid_amount, 0) + p_invoice_amount_delta, 0),
         greatest(coalesce(i.base_paid_amount, 0) + p_base_amount_delta, 0),
         i.due_date
    into v_total, v_base_total, v_paid, v_base_paid, v_due_date
    from public.invoices i
   where i.id = p_invoice_id
   for update;

  if not found then return; end if;
  if p_invoice_amount_delta > 0 and v_paid > v_total then
    raise exception 'Payment exceeds the remaining invoice balance';
  end if;

  update public.invoices
     set paid_amount = v_paid,
         base_paid_amount = v_base_paid,
         base_outstanding_amount = greatest(v_base_total - v_base_paid, 0),
         status = case
           when v_paid >= v_total and v_total > 0 then 'paid'
           when v_paid > 0 then 'partial'
           when v_due_date < current_date then 'overdue'
           else 'pending'
         end,
         paid_date = case when v_paid >= v_total and v_total > 0 then current_date else null end,
         updated_at = now()
   where id = p_invoice_id;
end;
$$;

create or replace function public.apply_student_payment_delta(
  p_student_id uuid,
  p_base_amount_delta numeric
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  update public.students
     set paid_amount = greatest(coalesce(paid_amount, 0) + p_base_amount_delta, 0),
         updated_at = now()
   where id = p_student_id;
end;
$$;

create or replace function public.sync_payment_finance_totals()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_invoice_rate numeric(24,8);
  v_invoice_delta numeric(24,8);
  v_base_delta numeric(24,8);
begin
  if tg_op <> 'INSERT' and old.status = 'completed' then
    v_base_delta := -coalesce(old.base_amount, old.amount * coalesce(old.exchange_rate, 1));
    if old.invoice_id is not null then
      v_invoice_rate := 1;
      select coalesce(exchange_rate, 1) into v_invoice_rate
        from public.invoices where id = old.invoice_id;
      v_invoice_rate := coalesce(v_invoice_rate, 1);
      v_invoice_delta := -round(abs(v_base_delta) / nullif(v_invoice_rate, 0), 8);
      perform public.apply_invoice_payment_delta(old.invoice_id, v_invoice_delta, v_base_delta);
    end if;
    if old.student_id is not null then
      perform public.apply_student_payment_delta(old.student_id, v_base_delta);
    end if;
  end if;

  if tg_op <> 'DELETE' and new.status = 'completed' then
    v_base_delta := coalesce(new.base_amount, new.amount * coalesce(new.exchange_rate, 1));
    if new.invoice_id is not null then
      v_invoice_rate := 1;
      select coalesce(exchange_rate, 1) into v_invoice_rate
        from public.invoices where id = new.invoice_id;
      v_invoice_rate := coalesce(v_invoice_rate, 1);
      v_invoice_delta := round(v_base_delta / nullif(v_invoice_rate, 0), 8);
      perform public.apply_invoice_payment_delta(new.invoice_id, v_invoice_delta, v_base_delta);
    end if;
    if new.student_id is not null then
      perform public.apply_student_payment_delta(new.student_id, v_base_delta);
    end if;
  end if;

  return null;
end;
$$;

drop trigger if exists payments_sync_finance_totals on public.payments;
create trigger payments_sync_finance_totals
after insert or update or delete
on public.payments
for each row execute function public.sync_payment_finance_totals();

revoke all on function public.apply_invoice_payment_delta(uuid, numeric, numeric) from public, anon, authenticated;
revoke all on function public.apply_student_payment_delta(uuid, numeric) from public, anon, authenticated;
revoke all on function public.sync_payment_finance_totals() from public, anon, authenticated;
grant execute on function public.sync_payment_finance_totals() to service_role;
grant execute on function public.apply_invoice_payment_delta(uuid, numeric, numeric) to service_role;
grant execute on function public.apply_student_payment_delta(uuid, numeric) to service_role;

-- Include source and base amounts in finance reporting views.
drop view if exists public.overdue_invoices;
drop view if exists public.student_payment_summary;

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
  and i.status = any (array['pending'::text, 'overdue'::text])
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
  and p.status = 'completed'
group by
  s.id, s.full_name, s.student_code, s.total_fees, s.paid_amount,
  s.outstanding_balance, t.base_currency_code;

revoke all on public.overdue_invoices, public.student_payment_summary from anon;
grant select on public.overdue_invoices, public.student_payment_summary to authenticated, service_role;


-- Extend eight-decimal precision to other monetary fields used by HR,
-- attendance, recruitment, training, maintenance, library and procurement.
alter table public.attendance
  alter column fine_amount type numeric(24,8) using fine_amount::numeric(24,8),
  alter column overtime_rate type numeric(24,8) using overtime_rate::numeric(24,8);
alter table public.attendance
  add column overtime_pay numeric(24,8) generated always as (((overtime_minutes::numeric / 60.0) * coalesce(overtime_rate, 0))) stored;

alter table public.staff_attendance
  alter column fine_amount type numeric(24,8) using fine_amount::numeric(24,8),
  alter column overtime_rate type numeric(24,8) using overtime_rate::numeric(24,8);
alter table public.staff_attendance
  add column overtime_pay numeric(24,8) generated always as (((overtime_minutes::numeric / 60.0) * coalesce(overtime_rate, 0))) stored;

alter table public.book_copies
  alter column cost_price type numeric(24,8) using cost_price::numeric(24,8),
  alter column selling_price type numeric(24,8) using selling_price::numeric(24,8);
alter table public.book_issues
  alter column fine_amount type numeric(24,8) using fine_amount::numeric(24,8);
alter table public.book_purchases
  alter column unit_cost type numeric(24,8) using unit_cost::numeric(24,8),
  alter column discount_amount type numeric(24,8) using discount_amount::numeric(24,8);
alter table public.book_purchases
  add column total_cost numeric(24,8) generated always as (quantity::numeric * coalesce(unit_cost, 0)) stored;
alter table public.book_sales
  alter column unit_price type numeric(24,8) using unit_price::numeric(24,8),
  alter column discount type numeric(24,8) using discount::numeric(24,8);
alter table public.book_sales
  add column total_price numeric(24,8) generated always as (quantity::numeric * coalesce(unit_price, 0)) stored,
  add column net_total numeric(24,8) generated always as ((quantity::numeric * coalesce(unit_price, 0)) - coalesce(discount, 0)) stored;
alter table public.books
  alter column cost_price type numeric(24,8) using cost_price::numeric(24,8),
  alter column selling_price type numeric(24,8) using selling_price::numeric(24,8);
alter table public.library_books
  alter column price type numeric(24,8) using price::numeric(24,8);
alter table public.placement_tests
  alter column price type numeric(24,8) using price::numeric(24,8);

alter table public.teachers
  alter column salary type numeric(24,8) using salary::numeric(24,8),
  alter column hourly_rate type numeric(24,8) using hourly_rate::numeric(24,8),
  add column if not exists salary_currency_code text not null default 'AFN',
  add column if not exists salary_exchange_rate numeric(24,8) not null default 1,
  add column if not exists salary_base_amount numeric(24,8),
  add column if not exists salary_base_currency_code text not null default 'AFN';
update public.teachers set salary_base_amount = coalesce(salary_base_amount, salary * salary_exchange_rate);

alter table public.employee_leaves
  alter column deduction_amount type numeric(24,8) using deduction_amount::numeric(24,8);
alter table public.leave_requests
  alter column deduction_amount type numeric(24,8) using deduction_amount::numeric(24,8);
alter table public.performance_reviews
  alter column bonus_amount type numeric(24,8) using bonus_amount::numeric(24,8);
alter table public.trainings
  alter column cost type numeric(24,8) using cost::numeric(24,8),
  alter column discount_amount type numeric(24,8) using discount_amount::numeric(24,8);

alter table public.event_venues
  alter column hourly_rate type numeric(24,8) using hourly_rate::numeric(24,8),
  alter column daily_rate type numeric(24,8) using daily_rate::numeric(24,8);
alter table public.reception_events
  alter column budget type numeric(24,8) using budget::numeric(24,8);
alter table public.maintenance_tasks
  alter column estimated_cost type numeric(24,8) using estimated_cost::numeric(24,8),
  alter column actual_cost type numeric(24,8) using actual_cost::numeric(24,8);
alter table public.work_orders
  alter column estimated_cost type numeric(24,8) using estimated_cost::numeric(24,8),
  alter column actual_cost type numeric(24,8) using actual_cost::numeric(24,8);
alter table public.it_devices
  alter column purchase_cost type numeric(24,8) using purchase_cost::numeric(24,8);
alter table public.item_condition_history
  alter column cost type numeric(24,8) using cost::numeric(24,8),
  alter column repair_cost type numeric(24,8) using repair_cost::numeric(24,8);
alter table public.stock_reconciliation
  alter column unit_price_at_count type numeric(24,8) using unit_price_at_count::numeric(24,8);
alter table public.stock_reconciliation
  add column variance_value numeric(24,8) generated always as ((abs((physical_quantity - system_quantity))::numeric * coalesce(unit_price_at_count, 0))) stored;

alter table public.job_announcements
  alter column salary_range_min type numeric(24,8) using salary_range_min::numeric(24,8),
  alter column salary_range_max type numeric(24,8) using salary_range_max::numeric(24,8);
alter table public.job_applications
  alter column current_salary type numeric(24,8) using current_salary::numeric(24,8),
  alter column expected_salary type numeric(24,8) using expected_salary::numeric(24,8),
  alter column offered_salary type numeric(24,8) using offered_salary::numeric(24,8),
  alter column negotiation_discount type numeric(24,8) using negotiation_discount::numeric(24,8);
alter table public.jobs
  alter column salary_range_min type numeric(24,8) using salary_range_min::numeric(24,8),
  alter column salary_range_max type numeric(24,8) using salary_range_max::numeric(24,8);
alter table public.recruitment
  alter column salary_range_min type numeric(24,8) using salary_range_min::numeric(24,8),
  alter column salary_range_max type numeric(24,8) using salary_range_max::numeric(24,8);
