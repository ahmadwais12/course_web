# POUYAN Multi-Currency Finance

## Currency and precision rules

- The tenant base currency defaults to `AFN` (Afghan Afghani).
- The legacy schema did not record a currency on existing payment/expense/invoice/journal rows. The migration currently classifies those existing rows as AFN. Verify that assumption against historical accounting records before applying it; any old USD rows must be explicitly backfilled with their correct currency and rate first.
- USD and AFN are enabled in transaction entry. The exchange-rate registry also accepts other three-letter currency codes.
- PostgreSQL monetary fields use `NUMERIC(24,8)`: 24 total digits, with 8 fractional digits. PostgreSQL `numeric` is exact-decimal storage and is appropriate for monetary values.
- Display formatting is separate from storage precision:
  - AFN: no fractional digits.
  - USD: exactly 2 fractional digits.
  - Other currencies: 2 fractional digits by default.
- Exchange rates are directional: `1 FROM_CURRENCY = rate TO_CURRENCY`.
- Every foreign-currency transaction must retain its transaction currency, the applied exchange rate, its base-currency equivalent, and the base currency. Historical rates are tenant-scoped and effective-dated.

## Implemented in this change

- Currency/exchange-rate history table and tenant-scoped server API.
- Finance navigation entry and exchange-rate management page.
- Eight-decimal precision for core financial amounts, fees, payroll, petty cash, and asset/inventory values.
- Currency and base-value fields for payments, expenses, invoices, and journals.
- Currency-aware expense, payment, income, and voucher display.
- Currency and exchange-rate entry for expenses, payments API, and journal vouchers.
- Journal lines and journal headers retain base-currency equivalents.

## Important deployment notes

- Apply `20261214_finance_multi_currency.sql` only after reviewing the production database's dependent views and functions. The repository's previous migration history was empty, so migration ordering and existing production schema must be reconciled before deployment.
- The migration is not applied to the production Supabase project by this change. Do not apply it until historical transaction currencies are reconciled; the old payment screen displayed a dollar sign, so existing payment rows may not all be AFN.
- The base currency defaults to AFN. Changing a tenant's base currency after transactions exist requires a separate controlled conversion/revaluation workflow; do not change it casually.
- The exchange-rate registry stores rates; transaction forms still require an explicit rate for foreign-currency entries. This prevents a silently guessed rate from being applied.
- Complete multi-currency rollout still requires updating every remaining fee assignment, invoice creation, payroll, account balance, report, and guardian/student portal workflow to use the transaction currency and base-currency equivalent consistently.

## Verification checklist

- Verify AFN displays as a whole amount (for example, `AFN 1,250`).
- Verify USD displays two decimals (for example, `USD 1,250.50`).
- Verify database columns retain 8 fractional digits.
- Verify `1 USD = X AFN` converts a USD transaction into the AFN base amount using the rate captured on that transaction.
- Verify reports aggregate base-currency amounts rather than summing unlike currencies.
- Test tenant isolation for exchange-rate read/write routes before release.
