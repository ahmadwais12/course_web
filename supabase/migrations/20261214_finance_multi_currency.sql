-- Multi-currency foundation for tenant finance.
-- Amount columns retain exact decimal arithmetic with 8 fractional digits.
-- Historical rows are treated as AFN because the legacy UI recorded AFN only.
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
