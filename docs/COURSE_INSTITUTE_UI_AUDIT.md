# POUYAN Course & Institute UI Audit

Audit scope: dashboard route tree, shared dashboard/portal shells, sidebar navigation, shared list/table/filter/dialog primitives, and education-related API routes on the `main` branch.

## Existing coverage

The current application already has substantial education workflows:

- Organization: institute/business profile, branches, departments, academic years, terms.
- Admissions: applications, enrollment, waiting list, transfers, and a leads API. The leads API had no dashboard page; this audit adds it.
- Academic setup: programs/courses, subjects, levels, classes, sections/groups, classrooms, timetable, teacher assignments.
- Student lifecycle: student directory, multi-step admission, student detail, guardian links, attendance, exams, grades/results, certificates.
- Finance: fee structures, student fees, payments, expenses, income, accounts, vouchers, chart of accounts, general ledger, reports.
- HR: staff, recruitment, contracts, designations, attendance, payroll, leaves.
- Self-service portals: student, guardian, teacher, and employee.
- Communication and reporting: announcements, SMS/email, messaging, notifications, academic/finance/attendance/student/HR reports.

## Changes in this audit branch

1. Mobile sidebar now has a dismissible backdrop, closes on route changes and Escape, and locks background scrolling while open.
2. Shared DataTable now renders compact record cards on small screens and retains the semantic horizontally scrollable table on tablet/desktop. This improves all pages using ListPageShell/DataTable without rewriting each list page.
3. Shared FormDialog uses viewport-aware mobile sizing, a bounded scrollable content area, and responsive padding/footer behavior.
4. Added the missing Admission Leads dashboard page and its navigation item, backed by the existing tenant-aware `/api/admissions/leads` GET/POST/PATCH endpoints.
5. Removed fabricated sample rows from the Books page. The old page showed hard-coded books under a LIVE DATA label even though there is no `/api/books` endpoint. The replacement explicitly identifies the missing live library integration instead of presenting fake records as real data.

## Important missing or incomplete product areas

These are product gaps, not merely missing links. Build each only after the underlying tenant/branch-aware data model and API are ready.

### Priority 1 — Shared course and institute operations

- Branch/academic-year/term context switcher: show the active organization, branch, academic year, and term consistently; apply the context to list filters and create forms.
- Student lifecycle: suspension/freeze, withdrawal, reactivation, graduation/completion, and an auditable status history.
- Academic calendar: institution-wide calendar for term dates, holidays, exam windows, events, and branch-specific closures.
- Student promotion and progression: promote, repeat, graduate, or move a student/cohort with validation and bulk preview.
- Parent/guardian engagement: meeting scheduling, meeting notes, contact history, and follow-up actions.

### Priority 2 — Course-centre-specific workflows

- Course batches/cohorts: distinguish a course definition from a scheduled intake/batch with capacity, start/end dates, instructor, branch, and enrollment.
- Session/lesson scheduling: individual teaching sessions, room/teacher conflict checks, session attendance, cancellation and make-up classes.
- Placement-test administration: test creation, question/score entry, placement decision, and program recommendation. Student-facing placement test routes exist, but the admin workflow needs verification.
- Course completion: completion criteria, attendance/assessment thresholds, certificate eligibility, and batch close-out.
- Course-specific billing: installment plans, discounts, scholarships, refunds, and overdue follow-up linked to enrollment.

### Priority 2 — School/institute-specific workflows

- Library administration: catalog, copies/accession numbers, issue/return, reservations, overdue fines, lost/damaged books, and reports. The existing Books page was demo-only and has no matching books API; demo records were removed.
- Discipline and student welfare: incident reporting, actions, guardian notification, review, and restricted access.
- Parent-teacher meetings: schedules, attendance, minutes, action items, and follow-up.
- Assessment configuration: grading scales, assessment components, weighting, result approval, and report-card publication. Existing exams/grades pages should be assessed against these requirements before creating duplicates.
- Student promotion/transfer approvals: preserve academic history and prevent invalid class/term transitions.

### Priority 3 — Operational completeness

- Substitute teacher and teacher absence coverage.
- Timetable change requests and teacher/room conflict resolution.
- Bulk imports with validation preview, duplicate detection, and error export for students, guardians, staff, and course enrollments.
- Printable student file, transcript, report card, admission form, and completion certificate templates.
- Data-quality workbench for missing guardian links, missing enrollment, duplicate student identities, and unassigned classes.
- Role-aware branch access and branch-scoped reporting filters.

## UI component standards

Use the shared components rather than introducing one-off styling:

- Page title/actions: `PageHeader`.
- Search, filters, date ranges: `Filter` / `FilterBar`.
- Data lists: `ListPageShell` + `DataTable` + `Pagination`.
- Forms: `InputField`, `Dropdown`, `TextAreaField`, `MultiSelectField`, and `FieldLabel`.
- Dialogs: `FormDialog`, `FormDialogFooter`, `ConfirmDialog`.
- Content grouping: `SectionPanel`.
- Metrics: `StatCard` with consistent label, value, trend, and loading state.
- Status: `StatusChip`; do not use raw colored badges for arbitrary states.
- Empty/loading/error: `EmptyState`, `Skeleton`/loading components, and `ErrorBanner`.
- Navigation: existing sidebar/portal shell; do not add duplicate navigation frameworks.

## Responsive acceptance criteria

- 320px, 375px, 768px, 1024px, and 1440px viewport widths.
- No page-level horizontal overflow. Wide analytical tables may scroll inside their own table container only.
- List pages use stacked cards on small screens, readable labels, wrapped long values, and accessible row actions.
- Forms use one column on narrow screens and two columns only when space permits.
- Dialog content scrolls independently; title and actions remain visible.
- Sidebar has a visible backdrop, closes on Escape/outside click/navigation, and prevents background scrolling while open.
- Controls have visible focus states, accessible names, keyboard operation, and minimum touch targets around 44px.
- Respect reduced-motion preference and RTL layouts (Dari/Pashto), including logical start/end spacing.

## Not verified in this source-only audit

No browser-based visual regression, keyboard audit, screen-reader audit, Lighthouse run, real device test, or production build was executed. Those checks must run before merge. The shared component changes should be reviewed at the stated viewport widths, especially custom table renderers and RTL pages.
