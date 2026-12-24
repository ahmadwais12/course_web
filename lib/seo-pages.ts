/**
 * Catalog of authenticated app routes for SEO metadata + robots disallow.
 * When you add a new (dashboard) page, add an entry here and a matching layout.tsx.
 */
export const PRIVATE_APP_PAGES = [
  {
    path: '/dashboard',
    title: 'Dashboard',
    description: 'General Pouyan dashboard with system-wide KPIs, charts, and role dashboards.',
  },
  {
    path: '/courses',
    title: 'Courses',
    description: 'Browse and manage courses, schedules, and academic offerings.',
  },
  {
    path: '/students',
    title: 'Students',
    description: 'Search, filter, and manage enrolled students and student records.',
  },
  {
    path: '/students/create',
    title: 'Create Student',
    description: 'Register a new student and optionally link or create a guardian in Pouyan.',
  },
  {
    path: '/students/[id]',
    title: 'Student Details',
    description: 'View a student profile, linked guardians, and enrollment history.',
  },
  {
    path: '/ai-assistant',
    title: 'AI Assistant',
    description: 'Ask the AI Assistant about your organization’s data and how to use Pouyan, with saved conversation history.',
  },
  {
    path: '/ai-assistant/settings',
    title: 'AI Settings',
    description: 'View your organization’s AI Assistant usage, choose which roles can use it, and manage knowledge documents.',
  },
  {
    path: '/system/ai',
    title: 'AI Management',
    description: 'Configure the shared Gemini AI provider, organization AI limits, plan quotas, pricing, usage, and the platform knowledge base.',
  },
  {
    path: '/notifications',
    title: 'Notifications',
    description: 'View your in-app notification history and mark alerts as read.',
  },
  {
    path: '/communication/announcements',
    title: 'Announcements',
    description: 'Publish announcements to students, guardians, teachers, and staff and notify them in the app.',
  },
  {
    path: '/communication/sms',
    title: 'SMS',
    description: 'Send SMS messages to students, guardians, and staff and review delivery history.',
  },
  {
    path: '/communication/email',
    title: 'Email',
    description: 'Send emails to students, guardians, and staff and review delivery history.',
  },
  {
    path: '/attendance',
    title: 'Attendance',
    description: 'Track and manage student and class attendance records.',
  },
  {
    path: '/payments',
    title: 'Payments',
    description: 'View and manage tuition payments, receipts, and fee collections.',
  },
  {
    path: '/salaries',
    title: 'Salaries',
    description: 'Manage staff salaries, payroll runs, and compensation records.',
  },
  {
    path: '/reports',
    title: 'Reports',
    description: 'Generate and review academic, financial, and operational reports.',
  },
  {
    path: '/analytics/branches',
    title: 'Branch Analytics',
    description: 'Track branch-level students, enrollments, books, and financial KPIs.',
  },
  {
    path: '/analytics/enrollment',
    title: 'Enrollment Analytics',
    description: 'Analyze enrollment volume by month, day, season, branch, and academic entities.',
  },
  {
    path: '/inventory',
    title: 'Inventory Dashboard',
    description: 'Stock levels, movement trend, unit mix, and fixed-asset status by department and location.',
  },
  {
    path: '/inventory/overview',
    title: 'Inventory',
    description: 'Overview of the inventory module with quick links to items, stock movements, warehouses, and assets.',
  },
  {
    path: '/inventory/assets',
    title: 'Assets',
    description: 'Register fixed assets with a tag, holder, category, project, and status.',
  },
  {
    path: '/inventory/handovers',
    title: 'Handover Management',
    description: 'Assign assets and inventory to projects or employees with approvals, receipt confirmation, custody, and returns.',
  },
  {
    path: '/inventory/assets/trash',
    title: 'Asset Trash',
    description: 'Restore deleted assets or remove them permanently.',
  },
  {
    path: '/inventory/projects',
    title: 'Projects',
    description: 'Manage projects linked to fixed assets, including donor, dates, status, and budget.',
  },
  {
    path: '/inventory/holders',
    title: 'Asset Holders',
    description: 'Manage the people and offices that hold registered assets.',
  },
  {
    path: '/inventory/properties',
    title: 'Asset Properties',
    description: 'Manage category, department, location, and province values used on assets.',
  },
  {
    path: '/inventory/categories',
    title: 'Categories',
    description: 'Manage asset categories used when registering fixed assets.',
  },
  {
    path: '/inventory/transfers',
    title: 'Transfers',
    description: 'Record asset moves between holders, departments, locations, and provinces.',
  },
  {
    path: '/inventory/items',
    title: 'Inventory Items',
    description: 'Create and manage inventory items, bin cards, units, on-hand quantity, minimums, and prices.',
  },
  {
    path: '/inventory/items/[id]',
    title: 'Inventory Item',
    description: 'Opens the stock movement history for one inventory item.',
  },
  {
    path: '/inventory/units',
    title: 'Units',
    description: 'Manage units of measure used by inventory items.',
  },
  {
    path: '/inventory/warehouses',
    title: 'Warehouses',
    description: 'Manage warehouse locations used on stock in and stock out movements.',
  },
  {
    path: '/inventory/stock-in',
    title: 'Stock In',
    description: 'Record stock received and add it to the item on-hand quantity.',
  },
  {
    path: '/inventory/stock-out',
    title: 'Stock Out',
    description: 'Issue stock when the quantity does not exceed the current on-hand balance.',
  },
  {
    path: '/inventory/transactions',
    title: 'Inventory Transactions',
    description: 'Review all stock in and stock out movements in one filterable list.',
  },
  {
    path: '/inventory/settings',
    title: 'Inventory Settings',
    description: 'Configure inventory currency, default unit and warehouse, and low-stock alerts.',
  },
  {
    path: '/inventory/statuses',
    title: 'Inventory Statuses',
    description: 'Review fixed asset, project, stock item, and procurement statuses in one place.',
  },
  {
    path: '/inventory/reports',
    title: 'Inventory Reports',
    description: 'Review stock health and movement trends, download filtered Excel and CSV reports, and access QR archives.',
  },
  {
    path: '/inventory/import',
    title: 'Upload Excel',
    description: 'Import inventory items, assets, and suppliers from an Excel workbook.',
  },
  {
    path: '/inventory/verification',
    title: 'Asset Verification',
    description: 'Physical asset verification dashboard with branch progress, missing assets, and discrepancies.',
  },
  {
    path: '/inventory/verification/campaigns',
    title: 'Verification Campaigns',
    description: 'Plan physical asset audit campaigns and assign branches and verification officers.',
  },
  {
    path: '/inventory/verification/campaigns/new',
    title: 'Create Verification Campaign',
    description: 'Create a verification campaign with branches, officers, scope, and instructions.',
  },
  {
    path: '/inventory/verification/sessions',
    title: 'Verification Sessions',
    description: 'Branch verification sessions generated by campaigns, with officer and progress.',
  },
  {
    path: '/inventory/verification/workspace',
    title: 'Physical Verification Workspace',
    description: 'Open an assigned session to scan assets and record physical verification results.',
  },
  {
    path: '/inventory/verification/discrepancies',
    title: 'Verification Discrepancies',
    description: 'Investigate missing assets, wrong locations, damage, and other verification discrepancies.',
  },
  {
    path: '/inventory/verification/reports',
    title: 'Verification Reports',
    description: 'Export branch verification, missing asset, condition, and verification history reports.',
  },
  {
    path: '/inventory/verification/settings',
    title: 'Verification Settings',
    description: 'Head office rules for evidence, submission policy, and campaign defaults.',
  },
  {
    path: '/inventory/handover',
    title: 'Handover Report',
    description: 'Review asset handover history and the current holder for every asset.',
  },
  {
    path: '/inventory/movements',
    title: 'Movement Report',
    description: 'Review stock in and stock out activity for any date range.',
  },
  {
    path: '/reports/inventory',
    title: 'Inventory Reports',
    description: 'Legacy inventory report route that redirects to the combined Inventory Reports page.',
  },
  {
    path: '/books',
    title: 'Books',
    description: 'Manage library books, inventory, and borrowing records.',
  },
  {
    path: '/feedback',
    title: 'Feedback',
    description: 'Submit feedback, review ratings, and reply to students, guardians, and staff.',
  },
  {
    path: '/grades',
    title: 'Grades',
    description: 'Manage student exam scores, percentages, and letter grades.',
  },
  {
    path: '/messaging',
    title: 'Messaging',
    description: 'WhatsApp-style inbox with mute, block, polls, disappearing messages, starred chats, and contact info.',
  },
  {
    path: '/messaging/new',
    title: 'New Conversation',
    description: 'Search users in a paginated list, start a direct chat, or add members to a group.',
  },
  {
    path: '/observers',
    title: 'System Viewer',
    description: 'See website, mobile app, and desktop EXE visitors with session details.',
  },
  {
    path: '/observers/directory',
    title: 'System Viewer — Visitors',
    description: 'Visitor sessions for website, mobile app, and desktop EXE clients.',
  },

  {
    path: '/ports',
    title: 'Portable UI Kit',
    description: 'Internal component gallery for Pouyan list and form UI patterns.',
  },
  {
    path: '/ports/business-types',
    title: 'Business Types',
    description: 'Create and manage business types used when registering businesses.',
  },
  {
    path: '/ports/plans',
    title: 'Plans',
    description: 'Manage business plan pricing, duration, features, and storage limits.',
  },
  {
    path: '/ports/messaging-types',
    title: 'Messaging Types',
    description: 'Create and manage messaging types used when starting chats.',
  },
  {
    path: '/ports/student-levels',
    title: 'Student Level',
    description: 'Create and manage student proficiency levels used when registering students.',
  },
  {
    path: '/ports/programs',
    title: 'Program',
    description: 'Create and manage academic programs used when registering students.',
  },
  {
    path: '/ports/classes',
    title: 'Class',
    description: 'Create and manage class groups used when registering students.',
  },
  {
    path: '/ports/durations',
    title: 'Duration',
    description: 'Create and manage program durations used when registering students.',
  },
  {
    path: '/settings',
    title: 'Settings',
    description: 'Configure institute preferences, profile, and application settings.',
  },
  {
    path: '/settings/manual',
    title: 'User Manual',
    description: 'Full-width Pouyan user manual for CEO and Super Admin, with daily chapters and detailed information for every screen.',
  },
  {
    path: '/settings/docs',
    title: 'System Docs',
    description: 'Full-width Pouyan system documentation for CEO and Super Admin, with finance architecture and detailed information for every page.',
  },
  {
    path: '/settings/backup',
    title: 'Backup',
    description: 'Download a full or custom database backup as SQL or JSON, and import a saved backup file.',
  },
  {
    path: '/profile',
    title: 'Profile',
    description: 'Manage your Pouyan photo, contact details, and password.',
  },
  {
    path: '/support',
    title: 'Support Overview',
    description: 'Call center, support tickets, inbox messages, and social channels at a glance.',
  },
  {
    path: '/business',
    title: 'Business Management',
    description: 'Create and manage businesses and their branches.',
  },
  {
    path: '/business/create',
    title: 'Create Business',
    description: 'Create a business with bio, contact details, city, services, logo, and cover image.',
  },
  {
    path: '/business/branches',
    title: 'Branches',
    description: 'View and manage branches linked to businesses.',
  },
  {
    path: '/users',
    title: 'Users',
    description: 'Manage system users, roles assignment, and account status.',
  },
  {
    path: '/id-cards',
    title: 'ID Cards',
    description: 'Issue and print landscape, portrait, tall, and pillar ID cards with QR verification for students, teachers, employees, guardians, and users.',
  },
  {
    path: '/users/create',
    title: 'Create User',
    description: 'Create a new Pouyan user account and assign a role.',
  },
  {
    path: '/users/permissions',
    title: 'Permissions',
    description: 'Create and manage module permissions. Assign them to roles from Users → Roles.',
  },
  {
    path: '/users/roles',
    title: 'Roles',
    description: 'Manage roles, slugs, and permission sets for Pouyan users.',
  },
  {
    path: '/users/login-history',
    title: 'Login History',
    description: 'Review sign-in history by user, device, and IP address.',
  },
  {
    path: '/users/deletion-requests',
    title: 'Account Deletion Requests',
    description: 'Review requests to delete user accounts, then delete the account or reject the request with a note.',
  },
  {
    path: '/logs',
    title: 'Activity Logs',
    description: 'Track account activity across Pouyan — creates, updates, soft deletes, restores, and purges.',
  },
  {
    path: '/trash',
    title: 'Trash',
    description: 'Review soft-deleted records, restore them, or permanently purge them from Pouyan.',
  },
  {
    path: '/portal',
    title: 'Portal',
    description: 'Routes each signed-in user to their role-specific self-service portal.',
  },
  {
    path: '/guardian',
    title: 'Guardian Portal',
    description: 'Guardian dashboard with linked children, attendance, average grades, fees, and school announcements.',
  },
  {
    path: '/guardian/assistant',
    title: 'Guardian Assistant',
    description: 'Ask the Pouyan AI Assistant about linked children, attendance, results, fees, and how to use the guardian portal.',
  },
  {
    path: '/guardian/children',
    title: 'My Children',
    description: 'Students linked to the signed-in guardian account with class, attendance, and fee balance.',
  },
  {
    path: '/guardian/attendance',
    title: 'Children Attendance',
    description: 'Daily and monthly attendance records for the children linked to the guardian account.',
  },
  {
    path: '/guardian/results',
    title: 'Children Results',
    description: 'Assessment results and grade averages for the children linked to the guardian account.',
  },
  {
    path: '/guardian/finance',
    title: 'Fees & Invoices',
    description: 'Invoices, payments, and outstanding fee balances for children linked to the guardian account.',
  },
  {
    path: '/guardian/announcements',
    title: 'Guardian Announcements',
    description: 'School announcements published for guardians and parents.',
  },
  {
    path: '/guardian/profile',
    title: 'Guardian Profile',
    description: 'Guardian account details, contact information, and linked children.',
  },
  {
    path: '/student',
    title: 'Student Portal',
    description: 'Student dashboard with academics, attendance, assignments, exams, fees, and documents.',
  },
  {
    path: '/student/assistant',
    title: 'Student Assistant',
    description: 'Ask the Pouyan AI Assistant about your attendance, results, fees, and how to use the student portal.',
  },
  {
    path: '/student/profile',
    title: 'Student Profile',
    description: 'Personal, guardian, and academic details for the signed-in student.',
  },
  {
    path: '/student/academics',
    title: 'My Academics',
    description: 'Enrolled class, program, subjects, and assigned teachers.',
  },
  {
    path: '/student/enrollment',
    title: 'My Enrollment',
    description: 'Current class placement, academic year, and enrollment history.',
  },
  {
    path: '/student/timetable',
    title: 'My Timetable',
    description: 'Weekly class timetable with subjects, teachers, and rooms.',
  },
  {
    path: '/student/attendance',
    title: 'My Attendance',
    description: 'Daily attendance history and monthly attendance summary.',
  },
  {
    path: '/student/assignments',
    title: 'My Assignments',
    description: 'Assignments, due dates, submissions, marks, and teacher feedback.',
  },
  {
    path: '/student/exams',
    title: 'Exams & Results',
    description: 'Examination schedule, results, grades, and academic performance.',
  },
  {
    path: '/student/finance',
    title: 'Fees & Invoices',
    description: 'Fee summary, invoices, payments, outstanding balance, and receipts.',
  },
  {
    path: '/student/documents',
    title: 'My Documents',
    description: 'Student documents, certificates, transcripts, and verification status.',
  },
  {
    path: '/student/certificates',
    title: 'Certificates',
    description: 'Certificates issued to the student and requests awaiting approval.',
  },
  {
    path: '/student/submissions',
    title: 'My Submissions',
    description: 'Homework and assignment submissions uploaded by the student.',
  },
  {
    path: '/student/results',
    title: 'My Results',
    description: 'Published examination results and subject grades.',
  },
  {
    path: '/student/transcript',
    title: 'Academic Transcript',
    description: 'Printable academic transcript of recorded results.',
  },
  {
    path: '/student/calendar',
    title: 'My Calendar',
    description: 'Events, examinations, and holidays for the student’s class.',
  },
  {
    path: '/student/materials',
    title: 'Learning Materials',
    description: 'Lesson plans and study materials shared by teachers.',
  },
  {
    path: '/student/invoices',
    title: 'My Invoices',
    description: 'Invoices issued to the student with payment status.',
  },
  {
    path: '/student/fee-structure',
    title: 'Fee Structure',
    description: 'Fees that apply to the student’s class and program.',
  },
  {
    path: '/student/support',
    title: 'Support',
    description: 'Support tickets raised by the student and their resolution.',
  },
  {
    path: '/student/leaves',
    title: 'Leave Requests',
    description: 'Leave requests submitted by the student and their approval status.',
  },
  {
    path: '/student/progress',
    title: 'Academic Progress',
    description: 'Subject performance, examination history, and tracked academic progress.',
  },
  {
    path: '/student/placement-tests',
    title: 'Placement Tests',
    description: 'Available placement tests and the student’s assessment history.',
  },
  {
    path: '/student/library',
    title: 'Library',
    description: 'Borrowed books, the library catalogue, and digital resources.',
  },
  {
    path: '/student/feedback',
    title: 'Feedback',
    description: 'Feedback submitted by the student about courses, teaching, and services.',
  },
  {
    path: '/student/announcements',
    title: 'Announcements',
    description: 'School announcements published for students.',
  },
  {
    path: '/student/settings',
    title: 'Portal Settings',
    description: 'Appearance, language, and account security settings.',
  },
  {
    path: '/teacher',
    title: 'Teacher Portal',
    description: 'Teacher dashboard with classes, students, attendance, assignments, and exams.',
  },
  {
    path: '/teacher/profile',
    title: 'Teacher Profile',
    description: 'Employment and academic details for the signed-in teacher.',
  },
  {
    path: '/teacher/classes',
    title: 'My Classes',
    description: 'Classes and subjects assigned to the signed-in teacher.',
  },
  {
    path: '/teacher/students',
    title: 'My Students',
    description: 'Students enrolled in the teacher’s assigned classes.',
  },
  {
    path: '/teacher/schedule',
    title: 'Teaching Schedule',
    description: 'Weekly teaching timetable by class, subject, and room.',
  },
  {
    path: '/teacher/materials',
    title: 'Learning Materials',
    description: 'Lesson plans and learning materials shared with assigned classes.',
  },
  {
    path: '/teacher/leaves',
    title: 'Student Leave Requests',
    description: 'Leave requested by students in the teacher’s classes and its approval status.',
  },
  {
    path: '/teacher/workload',
    title: 'Teaching Workload',
    description: 'Assigned teaching hours, utilisation, and class load breakdown.',
  },
  {
    path: '/teacher/attendance',
    title: 'Take Attendance',
    description: 'Record daily attendance for an assigned class and section.',
  },
  {
    path: '/teacher/assignments',
    title: 'Assignments',
    description: 'Assigned homework, submission counts, and pending reviews.',
  },
  {
    path: '/teacher/exams',
    title: 'Examinations',
    description: 'Examination schedule and entered marks for assigned classes.',
  },
  {
    path: '/teacher/reports',
    title: 'Teaching Reports',
    description: 'Attendance, grade averages, and workload across assigned classes.',
  },
  {
    path: '/teacher/subjects',
    title: 'My Subjects',
    description: 'Subjects taught by the signed-in teacher and their classes.',
  },
  {
    path: '/teacher/attendance-history',
    title: 'Attendance History',
    description: 'Recorded student attendance across the teacher’s classes.',
  },
  {
    path: '/teacher/attendance-reports',
    title: 'Attendance Reports',
    description: 'Attendance analysis by class for the teacher’s assigned classes.',
  },
  {
    path: '/teacher/submissions',
    title: 'Student Submissions',
    description: 'Review, grade, and comment on submitted student work.',
  },
  {
    path: '/teacher/grades',
    title: 'Enter Marks',
    description: 'Record examination marks for students in assigned classes.',
  },
  {
    path: '/teacher/results',
    title: 'Result History',
    description: 'Examination results recorded across the teacher’s classes.',
  },
  {
    path: '/teacher/announcements',
    title: 'Announcements',
    description: 'Class and school announcements for the teacher’s students.',
  },
  {
    path: '/teacher/settings',
    title: 'Portal Settings',
    description: 'Appearance, language, and account security settings.',
  },
  {
    path: '/employee',
    title: 'Employee Portal',
    description: 'Employee dashboard with attendance, leave, payslips, and HR documents.',
  },
  {
    path: '/employee/profile',
    title: 'Employment Profile',
    description: 'Employment details, department, designation, and contact information.',
  },
  {
    path: '/employee/attendance',
    title: 'My Attendance',
    description: 'Employee attendance history, working days, and monthly summary.',
  },
  {
    path: '/employee/leaves',
    title: 'Leave',
    description: 'Apply for leave and track leave requests and approval status.',
  },
  {
    path: '/employee/tasks',
    title: 'Tasks & Schedule',
    description: 'Work assigned to the employee and their weekly timetable.',
  },
  {
    path: '/employee/expenses',
    title: 'Expense Claims',
    description: 'Submit reimbursable expenses and follow approval status.',
  },
  {
    path: '/employee/performance',
    title: 'Performance',
    description: 'Appraisal rating, attendance, and review schedule for the employee.',
  },
  {
    path: '/employee/payslips',
    title: 'Payslips',
    description: 'Salary details, payslips, allowances, deductions, and payment status.',
  },
  {
    path: '/employee/documents',
    title: 'My Documents',
    description: 'Employment contracts, certificates, and HR documents.',
  },
  {
    path: '/employee/document-requests',
    title: 'Document Requests',
    description: 'Request employment letters and HR documents and track their progress.',
  },
  {
    path: '/employee/check-in',
    title: 'Check In / Out',
    description: 'Record daily attendance check-in and check-out from the portal.',
  },
  {
    path: '/employee/hours',
    title: 'Working Hours',
    description: 'Hours worked per day calculated from attendance records.',
  },
  {
    path: '/employee/holidays',
    title: 'Holidays',
    description: 'School holidays published for staff and employees.',
  },
  {
    path: '/employee/shifts',
    title: 'My Shift',
    description: 'Assigned shift, contract terms, and weekly working schedule.',
  },
  {
    path: '/employee/schedule',
    title: 'My Schedule',
    description: 'Weekly timetable and duty slots assigned to the employee.',
  },
  {
    path: '/employee/requests',
    title: 'HR Requests',
    description: 'Raise HR and workplace requests and track their status.',
  },
  {
    path: '/employee/announcements',
    title: 'Announcements',
    description: 'School announcements published for staff and employees.',
  },
  {
    path: '/employee/settings',
    title: 'Portal Settings',
    description: 'Appearance, language, and account security settings.',
  },
  {
    path: '/leave',
    title: 'Leave Portal',
    description: 'Standalone leave portal for students and employees with requests, approvals, and holidays.',
  },
  {
    path: '/leave/requests',
    title: 'My Leave Requests',
    description: 'Submit leave requests, review approval status, and keep a full leave history.',
  },
  {
    path: '/leave/approvals',
    title: 'Leave Approvals',
    description: 'Review and approve or reject student and employee leave requests routed to you.',
  },
  {
    path: '/leave/holidays',
    title: 'Holidays',
    description: 'Published holidays for leave planning, including recurring annual closures.',
  },
  {
    path: '/leave/settings',
    title: 'Leave Portal Settings',
    description: 'Appearance, language, and account security settings for the Leave portal.',
  },
  {
    path: '/hr/staff',
    title: 'Staff Directory',
    description: 'Employee directory of teachers and non-teaching staff with roles, departments, and salaries.',
  },
  {
    path: '/hr/attendance',
    title: 'Staff Attendance',
    description: 'Daily check-in and check-out records for institute employees.',
  },
  {
    path: '/hr/recruitment',
    title: 'Recruitment',
    description: 'Open positions with applicant counts and hiring deadlines.',
  },
  {
    path: '/hr/designations',
    title: 'Designations',
    description: 'Designation directory with headcount, departments, and salary bands derived from staff and teacher records.',
  },
  {
    path: '/hr/contracts',
    title: 'Contracts',
    description: 'Employment contract register with expiry tracking for staff and teachers.',
  },
  {
    path: '/hr/payroll',
    title: 'Payroll',
    description: 'Salary register with allowances, deductions, net pay, and payment status by period.',
  },
  {
    path: '/finance/fee-structures',
    title: 'Fee Structures',
    description: 'Define fees by fee type, program, class, academic year, amount, and due day.',
  },
  {
    path: '/finance/student-fees',
    title: 'Student Fees',
    description: 'Student billing overview with invoiced, paid, and outstanding balances.',
  },
  {
    path: '/finance/assets-inventory',
    title: 'Assets & Inventory Valuation',
    description: 'Fixed-asset book value, depreciation, stock valuation, purchase commitments, and verification-discovered assets.',
  },
  {
    path: '/finance/expenses',
    title: 'Expenses',
    description: 'Record and review operating expenses with vendor, category, and approval status.',
  },
  {
    path: '/finance/income',
    title: 'Income',
    description: 'Income register of fee payments with method, type, and six-month trend.',
  },
  {
    path: '/finance/accounts',
    title: 'Accounts',
    description: 'Cash and bank positions with account list and payment and expense movement.',
  },
  {
    path: '/finance/vouchers',
    title: 'Vouchers',
    description: 'Receipt, payment, and journal vouchers in one register.',
  },
  {
    path: '/finance/chart-of-accounts',
    title: 'Chart of Accounts',
    description: 'Manage the chart of accounts with type, normal balance, and hierarchy.',
  },
  {
    path: '/finance/general-ledger',
    title: 'General Ledger',
    description: 'Review posted debit and credit entries by account and source voucher.',
  },
  {
    path: '/finance/opening-balances',
    title: 'Opening Balances',
    description: 'Review posted opening balances and reconcile them to the approved trial balance.',
  },
  {
    path: '/finance/fiscal-years',
    title: 'Fiscal Years',
    description: 'Configure accounting periods and reporting date ranges for the institute.',
  },
  {
    path: '/finance/fiscal-year-closing',
    title: 'Fiscal Year Closing',
    description: 'Review fiscal year ledger totals and closing readiness.',
  },
  {
    path: '/finance',
    title: 'Finance Dashboard',
    description: 'Live institutional revenue, expenses, cash, receivables, and recent journals.',
  },
  {
    path: '/finance/mappings',
    title: 'Financial Account Mapping',
    description: 'Configure debit and credit accounts for every finance transaction type.',
  },
  {
    path: '/finance/journals',
    title: 'Journal Entries',
    description: 'Create, review, and reverse balanced double-entry journals.',
  },
  {
    path: '/finance/invoices',
    title: 'Invoices and Credit Notes',
    description: 'Issue student invoices, track status, currency, and outstanding balances.',
  },
  {
    path: '/finance/refunds',
    title: 'Refunds and Discounts',
    description: 'Record student refunds and keep them linked to original invoices and payments.',
  },
  {
    path: '/finance/customers',
    title: 'Customers and Sponsors',
    description: 'Review sponsor, corporate, and other debtor invoices and statements.',
  },
  {
    path: '/finance/payables',
    title: 'Accounts Payable',
    description: 'Review supplier and operating payables, due dates, and outstanding bills.',
  },
  {
    path: '/finance/purchases',
    title: 'Suppliers and Purchases',
    description: 'Post inventory and supplier purchases into accounts payable.',
  },
  {
    path: '/finance/cash-bank',
    title: 'Cash and Bank Management',
    description: 'Manage AFN and USD cash and bank accounts, deposits, and withdrawals.',
  },
  {
    path: '/finance/bank-reconciliation',
    title: 'Bank Reconciliation',
    description: 'Match statement balances to posted bank ledger activity.',
  },
  {
    path: '/finance/payroll-accounting',
    title: 'Payroll Accounting',
    description: 'Post salary expense, payables, and salary payments from existing payroll runs.',
  },
  {
    path: '/finance/budgets',
    title: 'Budgets and Forecasting',
    description: 'Create annual and monthly budgets against posting accounts.',
  },
  {
    path: '/finance/inventory-accounting',
    title: 'Inventory Accounting',
    description: 'Post inventory purchases, cost of goods sold, and stock adjustments.',
  },
  {
    path: '/finance/fixed-assets',
    title: 'Fixed Assets and Depreciation',
    description: 'Maintain the finance asset register and post depreciation.',
  },
  {
    path: '/finance/funds',
    title: 'Donations, Grants and Funds',
    description: 'Track unrestricted donations and restricted Zakat, Waqf, and scholarship funds.',
  },
  {
    path: '/finance/taxes',
    title: 'Taxes and Compliance',
    description: 'Configure tenant tax rates without hardcoding a percentage.',
  },
  {
    path: '/finance/cost-centers',
    title: 'Cost Centers and Departments',
    description: 'Maintain financial dimensions for departments, programs, and branches.',
  },
  {
    path: '/finance/currencies',
    title: 'Currency Management',
    description: 'Configure tenant currencies, display precision, and the institution base currency.',
  },
  {
    path: '/finance/exchange-rates',
    title: 'Currencies & Exchange Rates',
    description: 'Maintain dated exchange rates used by institute transactions and finance reports.',
  },
  {
    path: '/finance/fx',
    title: 'Foreign Exchange Gain and Loss',
    description: 'Review realized FX journals and post period-end revaluation.',
  },
  {
    path: '/finance/settings',
    title: 'Financial Settings and Audit Trail',
    description: 'Configure posting controls and review the accounting audit log.',
  },
  {
    path: '/finance/reports',
    title: 'Accounting Reports',
    description: 'Trial balance, income and expense, and balance sheet reports from posted ledger entries.',
  },
  {
    path: '/reports/finance',
    title: 'Finance Reports',
    description: 'Collected income, expenses, net position, outstanding fees, and monthly trends.',
  },
  {
    path: '/organization/academic-years',
    title: 'Academic Years',
    description: 'Manage academic years, the current session, terms, and enrollment counts.',
  },
  {
    path: '/organization/terms',
    title: 'Terms & Semesters',
    description: 'Define semester terms within each academic year with start and end dates.',
  },
  {
    path: '/organization/departments',
    title: 'Departments',
    description: 'Manage departments with heads, subject counts, and contact details.',
  },
  {
    path: '/academic/subjects',
    title: 'Subjects',
    description: 'Subject catalogue mapped to departments, credits, and class schedules.',
  },
  {
    path: '/academic/classrooms',
    title: 'Classrooms',
    description: 'Rooms and classrooms with capacity and scheduled lesson counts.',
  },
  {
    path: '/academic/exams',
    title: 'Exams',
    description: 'Exam calendar with marks, passing thresholds, status, and grading progress.',
  },
  {
    path: '/academic/timetable',
    title: 'Timetable',
    description: 'Weekly class timetable with subjects, teachers, rooms, and lesson times.',
  },
  {
    path: '/academic/teachers',
    title: 'Teachers',
    description: 'Teaching directory with subjects, classes, and department assignments.',
  },
  {
    path: '/academic/enrollment',
    title: 'Enrollment',
    description: 'Students mapped to classes and academic years with enrollment status.',
  },
  {
    path: '/academic/certificates',
    title: 'Certificates',
    description: 'Issue and track student certificates with certificate numbers and status.',
  },
  {
    path: '/admissions/applications',
    title: 'Applications',
    description: 'Admission pipeline of new leads with contact details and follow-up dates.',
  },
  {
    path: '/admissions/enrollment',
    title: 'Admissions Enrollment',
    description: 'Convert admitted applicants into class enrollments for the academic year.',
  },
  {
    path: '/admissions/transfers',
    title: 'Transfers',
    description: 'Record students transferring in and out with direction, institution, and reason.',
  },
  {
    path: '/admissions/waiting-list',
    title: 'Waiting List',
    description: 'Applicants still waiting for a seat, with days waiting and follow-up status.',
  },
  {
    path: '/reports/academic',
    title: 'Academic Reports',
    description: 'Exam averages, pass rates, grade distribution, and class performance.',
  },
  {
    path: '/reports/attendance',
    title: 'Attendance Reports',
    description: 'Present, absent, and late trends with a class-by-class breakdown.',
  },
  {
    path: '/reports/hr',
    title: 'HR Reports',
    description: 'Headcount, department mix, leave usage, and payroll trends across staff.',
  },
  {
    path: '/reports/guardians',
    title: 'Guardian Reports',
    description: 'Guardian coverage, linked students, and portal access status across guardians.',
  },
  {
    path: '/reports/enrollment',
    title: 'Enrollment Reports',
    description: 'Enrollment status trends, monthly counts, and period-over-period enrollment changes.',
  },
  {
    path: '/reports/branches',
    title: 'Branch Reports',
    description: 'Branch-level students, enrollments, graduation, dropout, and financial performance exports.',
  },
  {
    path: '/reports/students',
    title: 'Student Reports',
    description: 'Enrollment totals, class and program distribution, attendance, and grades.',
  },
  {
    path: '/system/general',
    title: 'General Settings',
    description: 'Institute identity and contact details used across the app and public pages.',
  },
  {
    path: '/system/finance',
    title: 'Finance Settings',
    description: 'Currency, fiscal year, invoice numbering, tax, and payment policies.',
  },
  {
    path: '/system/academic',
    title: 'Academic Settings',
    description: 'Grading scale, passing marks, attendance thresholds, and enrollment rules.',
  },
  {
    path: '/system/integrations',
    title: 'Integrations',
    description: 'Manage API keys and webhooks that connect the institute to external systems.',
  },
  {
    path: '/system/languages',
    title: 'Languages',
    description: 'Default language, enabled languages, and translation options.',
  },
  {
    path: '/system/localization',
    title: 'Localization',
    description: 'Date, time, timezone, number format, week start, and right-to-left layout.',
  },
  {
    path: '/system/notifications',
    title: 'Notification Settings',
    description: 'Delivery channels, alert categories, and message templates for the institute.',
  },
  {
    path: '/system/session-management',
    title: 'Session Management',
    description: 'Set how often institute users must sign in again to verify their identity.',
  },
  {
    path: '/system/website',
    title: 'Website Content',
    description: 'Edit every public marketing page: home, businesses, features, modules, pricing, docs, download, and about.',
  },
  {
    path: '/inventory/suppliers',
    title: 'Suppliers',
    description: 'Manage inventory suppliers, their contact details, and purchase history.',
  },
  {
    path: '/inventory/purchases',
    title: 'Purchases',
    description: 'Create purchase orders from suppliers and receive goods into inventory stock.',
  },
  {
    path: '/inventory/adjustments',
    title: 'Stock Adjustments',
    description: 'Correct inventory quantities after physical counts, damage, loss, or data errors.',
  },
  {
    path: '/inventory/modified-assets',
    title: 'Modified Assets',
    description: 'Review the change history of fixed assets — created, updated, trashed, restored, and deleted.',
  },
  {
    path: '/inventory/modified-projects',
    title: 'Modified Projects',
    description: 'Review the change history of projects — created, updated, and deleted.',
  },
  {
    path: '/inventory/modified-holders',
    title: 'Modified Asset Holders',
    description: 'Review the change history of asset holders — created, updated, and deleted.',
  },
  {
    path: '/inventory/modified-settings',
    title: 'Modified Inventory Settings',
    description: 'Review the change history of inventory settings changes.',
  },
  {
    path: '/inventory/grn',
    title: 'Goods Received (GRN)',
    description: 'Register goods received notes with supplier, purchase reference, quantity, and receiving details.',
  },
  {
    path: '/inventory/assignments',
    title: 'Assignments & Handover',
    description: 'Assign assets and inventory items to holders and record handover details.',
  },
  {
    path: '/inventory/transfer-requests',
    title: 'Transfer Requests',
    description: 'Raise and track asset transfer requests between holders, departments, and locations.',
  },
  {
    path: '/inventory/exit-clearance',
    title: 'Exit Clearance',
    description: 'Process staff exit clearance and confirm that issued assets are returned.',
  },
  {
    path: '/inventory/damaged-lost',
    title: 'Damaged & Lost',
    description: 'Record damaged, lost, or stolen assets and stock with incident details and follow-up.',
  },
  {
    path: '/inventory/disposal',
    title: 'Disposal',
    description: 'Register asset and stock disposals with method, approval, and proceeds.',
  },
  {
    path: '/inventory/project-closure',
    title: 'Project Closure',
    description: 'Close projects and confirm that project assets are transferred or disposed of.',
  },
  {
    path: '/inventory/depreciation',
    title: 'Depreciation',
    description: 'Review straight-line depreciation, accumulated depreciation, and book value by asset.',
  },
  {
    path: '/inventory/repairs',
    title: 'Repairs & Service',
    description: 'Log repair and maintenance work with vendor, cost, and completion status.',
  },
  {
    path: '/inventory/service-schedules',
    title: 'Service Schedules',
    description: 'Plan recurring maintenance and service visits for assets and vehicles.',
  },
  {
    path: '/inventory/warranties',
    title: 'Warranties',
    description: 'Track warranty coverage and expiry dates for assets and equipment.',
  },
  {
    path: '/inventory/vehicles',
    title: 'Vehicles',
    description: 'Manage the vehicle register with plate, model, driver, and status.',
  },
  {
    path: '/inventory/vehicle-logs',
    title: 'Vehicle Logs',
    description: 'Record trips, odometer readings, and distance travelled per vehicle.',
  },
  {
    path: '/inventory/fuel-logs',
    title: 'Fuel Logs',
    description: 'Record fuel purchases with liters, cost, and vehicle.',
  },
  {
    path: '/inventory/fleet-reports',
    title: 'Fleet Reports',
    description: 'Distance, fuel consumption, and running costs across the vehicle fleet.',
  },
  {
    path: '/inventory/qr-printing',
    title: 'QR Tag Printing',
    description: 'Generate printable QR labels for assets and inventory items and download them as a ZIP.',
  },
  {
    path: '/inventory/asset-id-cards',
    title: 'Asset ID Cards',
    description: 'Print Asset Identification cards with QR codes, custom size, cards per row, PDF and Word export.',
  },
  {
    path: '/inventory/stock-balances',
    title: 'Stock Balances',
    description: 'On-hand quantity and stock value by item with low-stock highlighting.',
  },
  {
    path: '/inventory/stock-cards',
    title: 'Stock Cards',
    description: 'Printable logistic stock cards with item details, movements, and running balance.',
  },
  {
    path: '/inventory/scans',
    title: 'Scan & Field Work',
    description: 'Log barcode and QR scans captured during field work and stock verification.',
  },
  {
    path: '/inventory/documents',
    title: 'Document Archive',
    description: 'Register inventory and asset documents with reference, type, and date.',
  },
  {
    path: '/inventory/duty-stations',
    title: 'Duty Stations',
    description: 'Manage duty stations and offices used for asset custody and assignments.',
  },
  {
    path: '/inventory/ims-holders',
    title: 'IMS Asset Holders',
    description: 'Manage IMS asset holders with staff number, department, and contact details.',
  },
  {
    path: '/inventory/monthly-reports',
    title: 'Monthly Reports',
    description: 'Monthly movement, handover, purchase, and stock verification totals with downloads.',
  },
  {
    path: '/inventory/security',
    title: 'Two-Factor Security',
    description: 'Configure two-factor requirements, delete confirmation, session timeout, and backup reminders.',
  },
  {
    path: '/inventory/backups',
    title: 'Backups',
    description: 'Create and download ZIP backups of the inventory, asset, operations, and change-log data.',
  },
  {
    path: '/inventory/release-notes',
    title: 'Release Notes',
    description: 'Release history for the inventory, asset, fleet, stock control, and administration modules.',
  },
] as const;

export type PrivateAppPagePath = (typeof PRIVATE_APP_PAGES)[number]['path'];
