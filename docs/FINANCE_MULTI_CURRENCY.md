# POUYAN Multi-Currency Finance

## Currency rules

- Organization base currency defaults to `AFN` (Afghan Afghani).
- AFN and USD are available in transaction entry. The exchange-rate registry accepts other ISO-style three-letter codes.
- Storage precision is `NUMERIC(24,8)` for monetary columns: 24 total digits, 8 fractional digits.
- Display precision is independent of storage precision:
  - AFN: no digits after the decimal point.
  - USD: exactly 2 decimal digits.
  - Other currencies: 2 decimal digits by default.
- Rates are directional: `1 FROM_CURRENCY = rate TO_CURRENCY`.
- Every supported foreign-currency transaction stores the source amount, source currency, applied rate, base amount, and base currency. Reports aggregate base amounts; transaction rows display their original currency.

## Production historical-data review

The legacy schema did not store transaction currency. Before writing the migration, the live project was checked:

- Every existing fee structure is AFN.
- All 10 existing payment rows are linked to invoices.
- The sum of existing payments exactly matches the invoices' recorded paid total.
- Existing expense and payroll screens displayed amounts using the AFN default.
- The old Payments page's dollar symbol was a hard-coded display label, not a currency value stored in the database.

The migration therefore backfills existing legacy monetary rows as AFN. If new historical imports are added before deployment, reconcile those imports before applying the migration.

## Implemented in this branch

- Tenant base currency field, defaulting to AFN.
- Tenant-scoped, effective-dated exchange-rate table and management API/page.
- Exchange-rate lookup for payment, expense, voucher, and employee-salary forms; if no saved rate exists, the user must enter one.
- Exact decimal arithmetic using integer-scaled `BigInt` helpers for conversion and addition; no binary floating-point multiplication for transaction conversion.
- Eight-decimal precision across Finance, course fees, payroll, staff/teacher salary, petty cash, budgets, assets, procurement, attendance, library/book amounts, recruitment, and related operational monetary fields.
- Currency, exchange-rate, base-amount and base-currency snapshots for payments, expenses, invoices, journals, receipts, petty cash, payroll, staff/teacher salaries, and key asset/procurement tables.
- Payment collection form with student/invoice selection, AFN/USD, rate, date, method, reference and notes.
- Payment triggers that increment invoice and student base-currency balances; invoice updates are serialized and overpayments are rejected.
- Currency-aware expense, payment, income, voucher, payroll, student-fee, Guardian Portal and Student Portal displays.
- Journal voucher lines and headers store base-currency equivalents; general ledger and accounting reports use base amounts.
- AFN display has no decimals; USD display has two decimals while both retain 8 decimal places in the database.
- Tests for exact decimal normalization, arithmetic, and currency formatting.

## Remaining integration limits

- Invoice and student-fee issuance currently have no complete dedicated create workflow in this repository. The database now has currency/rate/base snapshots and payment allocation support, but invoice creation must populate those snapshots when that workflow is introduced or expanded.
- Inventory and asset operational screens still use their existing JSON-backed stores in important paths. Database precision columns do not convert those JSON workflows into tenant-safe database transactions; a separate persistence migration is still required.
- Payroll history and staff/teacher salary entry now carry currency snapshots. A full payroll-run creation and disbursement workflow still needs to apply the saved salary currency/rate consistently to every payroll item.
- Some auxiliary library, recruitment, attendance and operations amounts now have 8-decimal storage precision but remain AFN-default fields; their individual screens do not yet expose AFN/USD selection.
- Do not change an organization's base currency after transactions exist without a controlled conversion/revaluation workflow.

## Deployment and verification

- Migration: `supabase/migrations/20261214_finance_multi_currency.sql`.
- The migration was executed inside a transaction and rolled back as a production-schema dry run; it completed successfully. This verified SQL compatibility without persisting schema changes.
- The migration **has been applied** to the production Supabase project. Supabase migration history now contains version `20261214094041` (`finance_multi_currency_20261214`).
- The repository previously had no recorded migration history. Applying this migration will establish its version in Supabase migration history; reconcile any external/manual schema changes before deployment.
- GitHub Actions completed successfully for lint, TypeScript type-check, ERP/unit tests, and the production build.
- Browser/device visual tests and live Netlify deployment verification have not been performed. After the app deploys, verify tenant isolation, AFN/USD entry, saved-rate lookup, partial payments, overpayment rejection, historical invoices, Guardian/Student portal summaries, and reports.
