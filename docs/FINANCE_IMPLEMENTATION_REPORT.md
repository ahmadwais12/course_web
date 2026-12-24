# POUYAN Finance Implementation Report

Date: 2026-12-24

This report follows `fianance.txt`. Features are marked complete only where the code exists. Live posting against the new schema is blocked until the migration is applied.

## 1. Existing finance features discovered

- Chart of accounts on `accounts` with an 18-account starter.
- Journals / journal lines, vouchers, general ledger, opening balances.
- Fee structures, student fees, payments, receipts, income, expenses.
- Fiscal years stored in tenant settings JSON.
- AFN/USD multi-currency snapshots, `tenant_exchange_rates`, decimal helpers.
- Trial balance, income statement, and balance sheet from posted journals.
- Inventory and assets still largely JSON-backed operational stores.
- Payments updated invoice balances through database triggers, but did not post journals.

## 2. Features already complete before this work

- Tenant-scoped fee, payment, expense, payroll display with AFN/USD precision.
- Manual journal/voucher posting with debit = credit validation.
- Exchange-rate registry and lookup.
- Existing Ports list pages for the original finance routes.

## 3. Features corrected

- Starter chart replaced by a professional hierarchical catalog, without deleting existing accounts.
- Journal posting now goes through a centralized engine with posting-account checks, fiscal-year checks, idempotency, and reversal.
- AFN display is `7,000 AFN`; USD display is `$1,250.50`. Storage remains `NUMERIC(24,8)`.
- Payments and approved/paid expenses attempt automatic journal posting when the chart is initialized.
- Dashboard net result is revenue minus expenses; collection rate is collected versus billed.
- Bank reconciliation difference is statement minus books.
- Posted-account deletion is blocked when journal lines exist.

## 4. Features newly implemented

- 207 catalog accounts: 179 posting, 28 groups.
- Five institution templates.
- Account mapping table, API, and configuration page.
- Finance dashboard with date filters, monthly totals, and expense breakdown.
- Invoices with discounts, tax, deferred recognition, credit notes, and print.
- Refunds, cash/bank, reconciliation with CSV import, funds, taxes, cost centers, currencies, FX, settings/audit.
- Ledger statement API for trial balance, income statement, balance sheet, cash flow, and AR/AP aging.
- Realized FX journals on mixed-rate invoice settlement.
- Payroll accrual/payment posting from Finance and from payslip status changes.
- Permission modules and CEO/Super Admin grants for the new pages.

## 5–7. Chart of accounts and templates

| Metric | Count |
|---|---|
| Catalog records | 207 |
| Posting accounts | 179 |
| Group accounts | 28 |
| Assets | 52 |
| Liabilities | 26 |
| Equity / funds | 13 |
| Revenue | 41 |
| Expenses | 75 |
| COURSE_CENTER enabled | 184 |
| PRIVATE_INSTITUTE | 189 |
| SCHOOL_ACADEMIC | 186 |
| COLLEGE_INSTITUTE | 199 |
| MADRASA enabled | 190 |

Templates share one accounting engine. Madrasa enables Zakat/Waqf and kitchen/accommodation accounts. Course centers do not force those restricted-fund accounts.

## 8. Sidebar pages

| Page | Status |
|---|---|
| Finance Dashboard | Complete in code; needs migration + initialized books |
| Chart of Accounts | Partial: hierarchy expand/collapse, CSV export, Dari names, ledger link; import remains manual |
| Account Mapping | Complete in code |
| General Ledger | Partial: existing posted-ledger page reused, with account filter |
| Journal Entries | Complete in code: balanced posting, draft save, reverse |
| Journal Vouchers | Complete: existing vouchers page reused |
| Income and Revenue | Partial: existing income register reused |
| Expenses | Partial: existing expenses page now posts journals on approve/pay |
| Student Fees and Receivables | Partial: existing student fees page reused |
| Customers and Sponsors | Partial: invoice register view |
| Invoices and Credit Notes | Partial: create/list/post/print/credit notes; PDF file storage not added |
| Payments and Receipts | Partial: existing payments page posts settled receipts and realized FX |
| Refunds and Discounts | Partial: refund register and posting |
| Accounts Payable | Partial: expense/payable register plus aging |
| Suppliers and Purchases | Partial: posts from inventory purchase store |
| Cash and Bank | Complete in code |
| Bank Reconciliation | Partial: statement vs books, CSV import; automatic matching still limited |
| Payroll Accounting | Partial: posts existing payroll amounts; does not duplicate payroll calc |
| Budgets | Partial: budget headers and account lines; budget-versus-actual report still limited |
| Inventory Accounting | Partial: purchase posting; JSON inventory remains operational source |
| Fixed Assets | Partial: finance register plus existing assets valuation |
| Donations, Grants and Funds | Complete in code |
| Taxes | Partial: configurable rates, no hardcoded percentage |
| Cost Centers | Complete in code |
| Financial Reports | Partial: TB/IS/BS/cash flow/aging; profitability reports still limited |
| Fiscal Year and Closing | Partial: existing pages reused |
| Currency Management | Complete in code |
| Exchange Rates | Complete: existing page reused |
| FX Gain/Loss | Partial: realized settlement plus revaluation page |
| Finance Settings and Audit | Partial: approval setting and audit log view |

## 9–11. Database, migrations, RLS

Migration: `supabase/migrations/20261224_complete_finance_accounting.sql`

Created or extended:

- `accounts` hierarchy/currency/posting flags
- `journals` / `journal_entries` source, dimensions, immutability
- `accounting_templates`, `tenant_accounting_settings`, `account_mappings`
- `finance_currencies`, extended `tenant_exchange_rates`
- `cost_centers`, `finance_funds`, `finance_fund_transactions`
- `finance_bank_accounts`, `finance_bank_transactions`, `bank_reconciliations`
- `finance_refunds`, `finance_invoice_items`, `payment_allocations`
- `tax_rates`, `finance_budgets`, `finance_budget_lines`
- `finance_fixed_assets`, `finance_asset_depreciation`
- `accounting_audit_logs`

New tables enable RLS, revoke `anon`/`authenticated`, and grant `service_role`, matching the existing exchange-rate pattern. Dashboard APIs continue to authorize in server routes and query with the service role.

Live check on course_EMIS:

- `accounts`, `journals`, `journal_entries`, and `tenant_exchange_rates` exist.
- `accounts.is_group_account` does not exist yet.
- `account_mappings` and the other new finance tables are not present yet.

**Manual step required:** apply the migration in the Supabase SQL editor. Automated apply failed because the MCP/database password is not available in this environment.

## 12. Automatic integrations

| Module | Transaction | Debit | Credit | Implemented | Tested |
|---|---|---|---|---|---|
| Tuition | Earned invoice | 1100 | 4010 | Yes, invoice API | Unit mapping only |
| Tuition | Deferred invoice | 1100 | 2100 | Yes, invoice API | Unit mapping only |
| Tuition | Credit note | 4400/4410 | 1100 | Yes, invoice API | Unit mapping only |
| Tuition | Recognize deferred | 2100 | 4010 | Yes, invoice API | Unit mapping only |
| Payments | Student payment | Cash/Bank | 1100 | Yes, payment API | Unit mapping only |
| Payments | Realized FX | AR or 5703 | 4310 or AR | Yes, payment API | Unit arithmetic |
| Expenses | Paid expense | Expense | Cash/Bank | Yes, expense API | Unit mapping only |
| Refunds | Paid refund | 4420 | Cash/Bank | Yes, refund API | Unit mapping only |
| Payroll | Accrual / payment | 5001 / 2020 | 2020 / 1020 | Yes, payroll + finance APIs | Unit mapping only |
| Purchases | Inventory purchase | 1200 | 2010 | Manual finance post | Unit mapping only |
| Assets | Depreciation | 5803 | 1492 | Manual finance post | Unit mapping only |
| Funds | Donation / Zakat / Waqf | Bank | Fund/Income | Yes, funds API | Unit mapping only |
| Cash | Deposit / withdrawal | Bank/Cash | Cash/Bank | Yes, cash-bank API | Unit mapping only |
| FX | Revaluation | AR or 5703 | 4310 or AR | Revaluation page | Unit calculation |

## 13–14. Multi-currency

- AFN and USD cash/bank accounts are separate (`1010/1011`, `1020/1021`).
- Conversion uses integer-scaled decimal helpers.
- Historical rates stay on the transaction.
- Cross-currency realized FX posts a separate base-currency gain or loss journal.

## 15. Reports

Available: trial balance, income statement, balance sheet, cash flow, receivable aging, payable aging, existing operational finance reports.

## 16. Security

- New permission modules seeded and granted to CEO and Super Admin.
- Route gates use the existing `RoutePermissionGate`.
- Posted journals cannot be silently edited after the migration trigger is applied.
- Tenant ID is required on new finance APIs.
- Accounts used in journal lines cannot be deleted.

## 17. Test results

`npm test` — 9 passed:

- Unique hierarchical account codes
- Template differences for course center vs madrasa
- Default mappings point at posting accounts
- Balanced vs unbalanced totals
- `100 USD * 70 = 7,000 AFN`
- AFN/USD display rules
- Realized FX difference arithmetic
- Cash and expense account helpers

Live posting tests 1–30 from the spec were **not** executed against the database because the migration is not applied yet.

## 18. Remaining limitations

- Migration must be applied before new tables/columns and initialize/mapping pages work.
- Chart of accounts import is still a CSV export plus manual create.
- Invoice PDF archival, automatic bank-line matching, budget-versus-actual, branch/course profitability, and JSON-to-database inventory persistence remain incomplete.
- Unapplied migration means initialize, mappings, refunds, cash/bank, and the new registers will error until SQL is run.
- Unauthenticated HTTP checks compiled `/finance` pages successfully. Authenticated posting flows were not re-run because the finance migration is not applied.

## 19. Manual Supabase configuration

1. Open the course_EMIS SQL editor.
2. Run `supabase/migrations/20261224_complete_finance_accounting.sql`.
3. Sign in as CEO/Super Admin.
4. Open `/finance` and initialize the institution template.
5. Confirm `/finance/chart-of-accounts` shows the professional chart and `/finance/mappings` shows default debit/credit pairs.
6. Re-run `node scripts/seed-permissions.mjs` if a role still cannot see the new pages.
