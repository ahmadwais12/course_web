/** Auto-built from live page inspection. Used by page-explain.ts. */
export type PageScreen = {
  kind: 'list' | 'page' | 'dashboard' | 'report' | 'settings' | 'form' | 'portal' | 'redirect' | 'hub';
  list: boolean;
  dialog: boolean;
  stats: string[];
  headings: string[];
  columns: string[];
  fields: string[];
};

export const PAGE_SCREENS: Record<string, PageScreen> = {
  "/dashboard": {
    "kind": "dashboard",
    "list": false,
    "dialog": false,
    "stats": [
      "General overview",
      "Filters",
      "City",
      "Payment method",
      "Payment status",
      "Students",
      "Courses",
      "Staff"
    ],
    "headings": [
      "General overview",
      "Filters",
      "City",
      "Payment method",
      "Payment status",
      "Students"
    ],
    "columns": [
      "Type / Subcategory",
      "Total",
      "Success %",
      "Record",
      "Contact",
      "Method / Email",
      "Type",
      "Detail",
      "Last date",
      "Age"
    ],
    "fields": [
      "General",
      "Platform",
      "Finance",
      "Staff",
      "Teacher",
      "Student",
      "Completed",
      "Pending",
      "Failed",
      "Refunded"
    ]
  },
  "/ai-assistant": {
    "kind": "page",
    "list": false,
    "dialog": true,
    "stats": [],
    "headings": [],
    "columns": [],
    "fields": []
  },
  "/business": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Business details",
      "Business name",
      "Slug",
      "Business code",
      "Email",
      "Phone",
      "Address",
      "Website"
    ],
    "headings": [
      "Business Management",
      "Business details",
      "Business name",
      "Slug",
      "Business code",
      "Email"
    ],
    "columns": [
      "Images",
      "Business",
      "Type",
      "Code",
      "Public URL",
      "Branches",
      "Contact",
      "Plan",
      "Description"
    ],
    "fields": [
      "Business type",
      "Edit",
      "Change Status",
      "Add Branch",
      "Open site",
      "Delete"
    ]
  },
  "/business/create": {
    "kind": "form",
    "list": false,
    "dialog": false,
    "stats": [
      "Create Business",
      "Business name",
      "Slug",
      "Business code",
      "Public URL",
      "Business type",
      "Email",
      "Phone"
    ],
    "headings": [
      "Create Business",
      "Business name",
      "Slug",
      "Business code",
      "Public URL",
      "Business type"
    ],
    "columns": [],
    "fields": []
  },
  "/business/branches": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Branches",
      "Add Branch",
      "Business",
      "Branch name",
      "Slug",
      "Branch code",
      "Email",
      "Phone"
    ],
    "headings": [
      "Branches",
      "Add Branch",
      "Business",
      "Branch name",
      "Slug",
      "Branch code"
    ],
    "columns": [
      "Images",
      "Branch",
      "Business",
      "Code",
      "Email",
      "Description"
    ],
    "fields": [
      "Active",
      "Inactive",
      "Add Branch",
      "Business",
      "Edit",
      "Change Status",
      "Delete"
    ]
  },
  "/ports/business-types": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Business Types",
      "Type name",
      "Slug",
      "Description"
    ],
    "headings": [
      "Business Types",
      "Type name",
      "Slug",
      "Description"
    ],
    "columns": [
      "Name",
      "Slug",
      "Description",
      "Active",
      "Created",
      "Updated"
    ],
    "fields": [
      "Add Type"
    ]
  },
  "/organization/departments": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Departments",
      "Active",
      "Subjects mapped",
      "No head assigned",
      "Name",
      "Department head",
      "Description"
    ],
    "headings": [
      "Departments",
      "Active",
      "Subjects mapped",
      "No head assigned",
      "Name",
      "Department head"
    ],
    "columns": [
      "Department",
      "Head",
      "Subjects",
      "Programs"
    ],
    "fields": [
      "Add Department",
      "Active",
      "Inactive",
      "Head"
    ]
  },
  "/organization/academic-years": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Academic Years",
      "current",
      "Academic years",
      "Current year",
      "Active years",
      "Unmapped enrollments",
      "Name",
      "Start date"
    ],
    "headings": [
      "Academic Years",
      "current",
      "Academic years",
      "Current year",
      "Active years",
      "Unmapped enrollments"
    ],
    "columns": [
      "Academic year",
      "Period",
      "Terms",
      "Enrollments"
    ],
    "fields": [
      "Add Academic Year",
      "Current",
      "Active (not current)",
      "Inactive",
      "Set as current year"
    ]
  },
  "/organization/terms": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Terms",
      "Active",
      "Academic years covered",
      "Not linked to a year",
      "Term name",
      "Code",
      "Academic year",
      "Start date"
    ],
    "headings": [
      "Terms",
      "Active",
      "Academic years covered",
      "Not linked to a year",
      "Term name",
      "Code"
    ],
    "columns": [
      "Term",
      "Academic year",
      "Period"
    ],
    "fields": [
      "Add Term",
      "Academic year",
      "Active",
      "Inactive"
    ]
  },
  "/courses": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Courses"
    ],
    "headings": [
      "Courses"
    ],
    "columns": [
      "Course",
      "Credits",
      "Progress"
    ],
    "fields": []
  },
  "/ports/programs": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Program",
      "Program name",
      "Code",
      "Duration label",
      "Credits",
      "Description"
    ],
    "headings": [
      "Program",
      "Program name",
      "Code",
      "Duration label",
      "Credits",
      "Description"
    ],
    "columns": [
      "Name",
      "Code",
      "Duration",
      "Credits",
      "Created"
    ],
    "fields": [
      "Active",
      "Inactive",
      "Pending",
      "Add Program"
    ]
  },
  "/ports/durations": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Duration",
      "Duration name",
      "Slug",
      "Months",
      "Sort order",
      "Description"
    ],
    "headings": [
      "Duration",
      "Duration name",
      "Slug",
      "Months",
      "Sort order",
      "Description"
    ],
    "columns": [
      "Name",
      "Months",
      "Slug",
      "Order",
      "Created"
    ],
    "fields": [
      "Add Duration"
    ]
  },
  "/academic/subjects": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Subjects",
      "Active",
      "Used in classes",
      "Total credits",
      "Subject name",
      "Code",
      "Department",
      "Credits"
    ],
    "headings": [
      "Subjects",
      "Active",
      "Used in classes",
      "Total credits",
      "Subject name",
      "Code"
    ],
    "columns": [
      "Subject",
      "Department",
      "Credits",
      "Classes"
    ],
    "fields": [
      "Add Subject",
      "Department",
      "Active",
      "Inactive"
    ]
  },
  "/ports/student-levels": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Student Level",
      "Level name",
      "Slug",
      "Sort order",
      "Description"
    ],
    "headings": [
      "Student Level",
      "Level name",
      "Slug",
      "Sort order",
      "Description"
    ],
    "columns": [
      "Name",
      "Slug",
      "Order",
      "Description",
      "Active",
      "Created",
      "Updated"
    ],
    "fields": [
      "Add Level"
    ]
  },
  "/classes": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Classes"
    ],
    "headings": [
      "Classes"
    ],
    "columns": [
      "Class",
      "Grade",
      "Year",
      "Students"
    ],
    "fields": []
  },
  "/ports/classes": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Class",
      "Class name",
      "Program",
      "Grade / level label",
      "Year"
    ],
    "headings": [
      "Class",
      "Class name",
      "Program",
      "Grade / level label",
      "Year"
    ],
    "columns": [
      "Name",
      "Grade",
      "Year",
      "Program",
      "Students",
      "Created"
    ],
    "fields": [
      "Active",
      "Inactive",
      "Add Class"
    ]
  },
  "/academic/classrooms": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Classrooms",
      "Rooms",
      "Seats available",
      "With lessons",
      "Inactive rooms",
      "Room name",
      "Building",
      "Floor"
    ],
    "headings": [
      "Classrooms",
      "Rooms",
      "Seats available",
      "With lessons",
      "Inactive rooms",
      "Room name"
    ],
    "columns": [
      "Room",
      "Type",
      "Capacity",
      "Scheduled lessons"
    ],
    "fields": [
      "Classroom",
      "Lab",
      "Lecture hall",
      "Meeting room",
      "Office",
      "Add Room",
      "Room type",
      "Active",
      "Inactive"
    ]
  },
  "/academic/timetable": {
    "kind": "page",
    "list": false,
    "dialog": true,
    "stats": [
      "Timetable",
      "Lessons per week",
      "Classes scheduled",
      "Teachers scheduled",
      "Rooms in use",
      "Add Lesson",
      "Class",
      "Subject"
    ],
    "headings": [
      "Timetable",
      "Lessons per week",
      "Classes scheduled",
      "Teachers scheduled",
      "Rooms in use",
      "Add Lesson"
    ],
    "columns": [],
    "fields": [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
      "Class",
      "Teacher",
      "Weekday"
    ]
  },
  "/academic/teachers": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Teachers",
      "Active",
      "Weekly workload",
      "No class assigned"
    ],
    "headings": [
      "Teachers",
      "Active",
      "Weekly workload",
      "No class assigned"
    ],
    "columns": [
      "Images",
      "Teacher",
      "Department",
      "Specialization",
      "Experience",
      "Classes / subjects",
      "Weekly hours",
      "Joined"
    ],
    "fields": [
      "Active",
      "On leave",
      "Inactive",
      "Resigned",
      "Terminated",
      "Department"
    ]
  },
  "/students": {
    "kind": "portal",
    "list": true,
    "dialog": false,
    "stats": [
      "Students",
      "From",
      "To"
    ],
    "headings": [
      "Students",
      "From",
      "To"
    ],
    "columns": [
      "Images",
      "Student",
      "Email",
      "Phone",
      "Enrolled"
    ],
    "fields": [
      "Create Student"
    ]
  },
  "/students/create": {
    "kind": "form",
    "list": false,
    "dialog": true,
    "stats": [
      "Create student",
      "Registration steps",
      "Business / branch",
      "Branch",
      "Full name",
      "Email",
      "Phone",
      "Password"
    ],
    "headings": [
      "Create student",
      "Registration steps",
      "Business / branch",
      "Branch",
      "Full name",
      "Email"
    ],
    "columns": [],
    "fields": [
      "Male",
      "Female",
      "Other",
      "Student only",
      "New + portal",
      "New record only",
      "Link existing"
    ]
  },
  "/academic/enrollment": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Enrollment",
      "Enrollments",
      "Active",
      "Completed",
      "Withdrawn / suspended",
      "Student",
      "Class",
      "Academic year"
    ],
    "headings": [
      "Enrollment",
      "Enrollments",
      "Active",
      "Completed",
      "Withdrawn / suspended",
      "Student"
    ],
    "columns": [
      "Student",
      "Class",
      "Academic year",
      "Enrolled",
      "Grade"
    ],
    "fields": [
      "Active",
      "Completed",
      "Withdrawn",
      "Suspended",
      "Class",
      "Academic year",
      "Mark active",
      "Mark completed",
      "Suspend enrollment",
      "Withdraw enrollment"
    ]
  },
  "/attendance": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Attendance"
    ],
    "headings": [
      "Attendance"
    ],
    "columns": [
      "Student",
      "Course",
      "Date"
    ],
    "fields": [
      "Present",
      "Absent",
      "Late"
    ]
  },
  "/academic/exams": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Exams",
      "Scheduled",
      "Completed",
      "Grades recorded",
      "Schedule Exam",
      "Exam name",
      "Exam type",
      "Class"
    ],
    "headings": [
      "Exams",
      "Scheduled",
      "Completed",
      "Grades recorded",
      "Schedule Exam",
      "Exam name"
    ],
    "columns": [
      "Exam",
      "Type",
      "Date",
      "Time",
      "Marks",
      "Grades"
    ],
    "fields": [
      "Midterm",
      "Final",
      "Quiz",
      "Assignment",
      "Placement",
      "Mock",
      "Draft",
      "Scheduled",
      "In progress",
      "Completed"
    ]
  },
  "/grades": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Grade",
      "Class average",
      "Top performer",
      "Discount eligible",
      "Add Grade",
      "Student *",
      "Subject",
      "Score"
    ],
    "headings": [
      "Grade",
      "Class average",
      "Top performer",
      "Discount eligible",
      "Add Grade",
      "Student *"
    ],
    "columns": [
      "Student",
      "Subject / Exam",
      "Score",
      "Grade"
    ],
    "fields": [
      "Add Grade",
      "pending",
      "graded",
      "reviewed",
      "Exam type",
      "quiz",
      "midterm",
      "final",
      "Quiz",
      "Midterm"
    ]
  },
  "/academic/certificates": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Certificates",
      "Issued",
      "Drafts",
      "Revoked",
      "Issue Certificate",
      "Student",
      "Certificate type",
      "Issue date"
    ],
    "headings": [
      "Certificates",
      "Issued",
      "Drafts",
      "Revoked",
      "Issue Certificate",
      "Student"
    ],
    "columns": [
      "Student",
      "Course / level",
      "Type",
      "Number",
      "Issued"
    ],
    "fields": [
      "Completion",
      "Achievement",
      "Participation",
      "Merit",
      "Level",
      "Issue Certificate",
      "Type",
      "Issued",
      "Draft",
      "Revoked"
    ]
  },
  "/books": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Books"
    ],
    "headings": [
      "Books"
    ],
    "columns": [
      "Title",
      "Author",
      "Category"
    ],
    "fields": [
      "Category",
      "Grammar",
      "Exam",
      "Reference",
      "Speaking"
    ]
  },
  "/admissions/applications": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Applications",
      "New",
      "In progress",
      "Admitted",
      "New Application",
      "Applicant name",
      "Phone",
      "Email"
    ],
    "headings": [
      "Applications",
      "New",
      "In progress",
      "Admitted",
      "New Application",
      "Applicant name"
    ],
    "columns": [
      "Applicant",
      "Interested program",
      "Source",
      "Follow-up",
      "Assigned to"
    ],
    "fields": [
      "New",
      "Contacted",
      "Visited",
      "Admitted",
      "Lost",
      "Walk-in",
      "Phone",
      "Website",
      "Social media",
      "Referral"
    ]
  },
  "/admissions/waiting-list": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Waiting List",
      "Waiting applicants",
      "New enquiries",
      "Follow-up due",
      "Longest wait"
    ],
    "headings": [
      "Waiting List",
      "Waiting applicants",
      "New enquiries",
      "Follow-up due",
      "Longest wait"
    ],
    "columns": [
      "Applicant",
      "Interested program",
      "Waiting",
      "Follow-up"
    ],
    "fields": [
      "New",
      "Contacted",
      "Visited",
      "Follow-up",
      "Due today or overdue",
      "Mark visited",
      "Admit applicant",
      "Remove from waiting list"
    ]
  },
  "/admissions/enrollment": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Admission Enrollment",
      "Enrollments",
      "Active",
      "Completed",
      "Withdrawn / suspended",
      "Student",
      "Class",
      "Academic year"
    ],
    "headings": [
      "Admission Enrollment",
      "Enrollments",
      "Active",
      "Completed",
      "Withdrawn / suspended",
      "Student"
    ],
    "columns": [
      "Student",
      "Class",
      "Academic year",
      "Enrolled",
      "Grade"
    ],
    "fields": [
      "Active",
      "Completed",
      "Withdrawn",
      "Suspended",
      "Class",
      "Academic year",
      "Mark active",
      "Mark completed",
      "Suspend enrollment",
      "Withdraw enrollment"
    ]
  },
  "/admissions/transfers": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Transfers",
      "transferred",
      "Outgoing",
      "Incoming",
      "This year",
      "Record Transfer",
      "Student",
      "Direction"
    ],
    "headings": [
      "Transfers",
      "transferred",
      "Outgoing",
      "Incoming",
      "This year",
      "Record Transfer"
    ],
    "columns": [
      "Student",
      "Direction",
      "From → To",
      "Reason",
      "Transfer date"
    ],
    "fields": [
      "Outgoing (leaving)",
      "Incoming (joining)",
      "Record Transfer",
      "Direction"
    ]
  },
  "/finance": {
    "kind": "dashboard",
    "list": false,
    "dialog": false,
    "stats": [
      "From",
      "To",
      "Initialize accounting",
      "Accounting template",
      "Revenue",
      "Expenses",
      "Net result",
      "Cash"
    ],
    "headings": [
      "Finance Dashboard",
      "From",
      "To",
      "Initialize accounting",
      "Accounting template",
      "Revenue"
    ],
    "columns": [],
    "fields": [
      "Course Center",
      "Private Institute",
      "School",
      "College",
      "Madrasa"
    ]
  },
  "/finance/fee-structures": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Fee Structures",
      "Fee plans",
      "Active plans",
      "Monthly run rate",
      "Average fee",
      "Fee structure name",
      "Fee type",
      "Frequency"
    ],
    "headings": [
      "Fee Structures",
      "Fee plans",
      "Active plans",
      "Monthly run rate",
      "Average fee",
      "Fee structure name"
    ],
    "columns": [
      "Fee plan",
      "Scope",
      "Amount",
      "Due day",
      "Effective"
    ],
    "fields": [
      "Monthly",
      "Quarterly",
      "Yearly",
      "One time",
      "New Fee Structure",
      "Fee type",
      "Frequency",
      "Active",
      "Inactive",
      "Delete"
    ]
  },
  "/finance/student-fees": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Student Fees",
      "Students billed",
      "Total billed",
      "Collected",
      "Outstanding"
    ],
    "headings": [
      "Student Fees",
      "Students billed",
      "Total billed",
      "Collected",
      "Outstanding"
    ],
    "columns": [
      "Student",
      "Total fees",
      "Paid",
      "Outstanding",
      "Invoices",
      "Last invoice"
    ],
    "fields": [
      "Billing status",
      "Paid",
      "Partially paid",
      "Unpaid",
      "Overdue",
      "No fees",
      "Class"
    ]
  },
  "/finance/invoices": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Invoices and Credit Notes",
      "Invoices",
      "New Invoice",
      "Student",
      "Amount",
      "Discount",
      "Tax",
      "Currency"
    ],
    "headings": [
      "Invoices and Credit Notes",
      "Invoices",
      "New Invoice",
      "Student",
      "Amount",
      "Discount"
    ],
    "columns": [
      "Invoice",
      "Student",
      "Issued",
      "Total",
      "Outstanding"
    ],
    "fields": [
      "New Invoice",
      "AFN",
      "USD",
      "Earned now",
      "Deferred tuition",
      "Student discount",
      "Scholarship"
    ]
  },
  "/payments": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Payments",
      "Record Student Payment",
      "Student",
      "Invoice (optional)",
      "Amount",
      "Transaction currency",
      "Payment date",
      "Payment method"
    ],
    "headings": [
      "Payments",
      "Record Student Payment",
      "Student",
      "Invoice (optional)",
      "Amount",
      "Transaction currency"
    ],
    "columns": [
      "Number",
      "Amount",
      "Method",
      "Type",
      "Date"
    ],
    "fields": [
      "Record Payment",
      "Method",
      "AFN — Afghan Afghani",
      "USD — US Dollar",
      "Cash",
      "Bank",
      "Bank transfer",
      "Card",
      "HesabPay",
      "Student fee"
    ]
  },
  "/finance/refunds": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Refunds and Discounts"
    ],
    "headings": [
      "Refunds and Discounts"
    ],
    "columns": [
      "Refund",
      "Amount",
      "Currency",
      "Reason"
    ],
    "fields": [
      "Amount",
      "Currency",
      "AFN",
      "USD",
      "Reason",
      "Records"
    ]
  },
  "/finance/customers": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Customers and Sponsors"
    ],
    "headings": [
      "Customers and Sponsors"
    ],
    "columns": [
      "Invoice",
      "Amount",
      "Outstanding"
    ],
    "fields": [
      "Records"
    ]
  },
  "/finance/income": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Income",
      "Total income",
      "This month",
      "Average receipt",
      "Receipts",
      "From",
      "To"
    ],
    "headings": [
      "Income",
      "Total income",
      "This month",
      "Average receipt",
      "Receipts",
      "From"
    ],
    "columns": [
      "Receipt",
      "Payer",
      "Amount",
      "Method",
      "Type",
      "Date"
    ],
    "fields": [
      "Method",
      "Income type",
      "Completed",
      "Pending",
      "Refunded"
    ]
  },
  "/finance/expenses": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Expenses",
      "Pending approval",
      "Approved",
      "Category",
      "Amount",
      "Transaction currency",
      "Expense date",
      "Payment method"
    ],
    "headings": [
      "Expenses",
      "Pending approval",
      "Approved",
      "Category",
      "Amount",
      "Transaction currency"
    ],
    "columns": [
      "Category",
      "Vendor / description",
      "Amount",
      "Date",
      "Method"
    ],
    "fields": [
      "Cash",
      "Bank transfer",
      "Card",
      "Cheque",
      "Record Expense",
      "Category",
      "Pending",
      "Approved",
      "Paid",
      "Rejected"
    ]
  },
  "/finance/chart-of-accounts": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Chart of Accounts",
      "Accounts",
      "Assets",
      "Liabilities",
      "Income / expense",
      "Account hierarchy",
      "Account code",
      "Account name"
    ],
    "headings": [
      "Chart of Accounts",
      "Accounts",
      "Assets",
      "Liabilities",
      "Income / expense",
      "Account hierarchy"
    ],
    "columns": [
      "Account",
      "Type",
      "Normal balance",
      "Parent",
      "Order"
    ],
    "fields": [
      "Asset",
      "Liability",
      "Equity",
      "Income",
      "Expense",
      "New Account",
      "Account type",
      "Active",
      "Inactive",
      "View ledger"
    ]
  },
  "/finance/mappings": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Financial Account Mapping",
      "Mappings"
    ],
    "headings": [
      "Financial Account Mapping",
      "Mappings"
    ],
    "columns": [
      "Category",
      "Transaction",
      "Description",
      "Debit account",
      "Credit account"
    ],
    "fields": []
  },
  "/finance/accounts": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Accounts",
      "Net cash position",
      "Cash on hand",
      "Bank balance",
      "Total expenses",
      "Fixed asset book value",
      "Stock value"
    ],
    "headings": [
      "Accounts",
      "Net cash position",
      "Cash on hand",
      "Bank balance",
      "Total expenses",
      "Fixed asset book value"
    ],
    "columns": [
      "Account",
      "Type",
      "Normal balance",
      "Parent account",
      "Description"
    ],
    "fields": [
      "Account type",
      "Assets",
      "Liabilities",
      "Equity",
      "Income",
      "Expenses",
      "Active",
      "Inactive"
    ]
  },
  "/finance/journals": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Journal Entries",
      "Journals",
      "Posted",
      "New Journal Entry",
      "Date",
      "Description",
      "Currency",
      "Exchange rate"
    ],
    "headings": [
      "Journal Entries",
      "Journals",
      "Posted",
      "New Journal Entry",
      "Date",
      "Description"
    ],
    "columns": [
      "Number",
      "Date",
      "Description",
      "Source",
      "Amount"
    ],
    "fields": [
      "New Journal",
      "AFN",
      "USD"
    ]
  },
  "/finance/vouchers": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Vouchers",
      "Receipts",
      "Payments",
      "Journal vouchers",
      "Net movement",
      "New balanced voucher",
      "Voucher type",
      "Posting date"
    ],
    "headings": [
      "Vouchers",
      "Receipts",
      "Payments",
      "Journal vouchers",
      "Net movement",
      "New balanced voucher"
    ],
    "columns": [
      "Voucher",
      "Date",
      "Party",
      "Description",
      "Amount",
      "Method"
    ],
    "fields": [
      "New Voucher",
      "Voucher type",
      "Receipts",
      "Payments",
      "Journals",
      "Receipt",
      "Payment",
      "Journal",
      "AFN — Afghan Afghani",
      "USD — US Dollar"
    ]
  },
  "/finance/general-ledger": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "General Ledger",
      "Posted debits",
      "Posted credits"
    ],
    "headings": [
      "General Ledger",
      "Posted debits",
      "Posted credits"
    ],
    "columns": [
      "Posting date",
      "Voucher",
      "Account",
      "Description",
      "Debit",
      "Credit",
      "Running balance"
    ],
    "fields": []
  },
  "/finance/opening-balances": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Opening Balances",
      "Opening debits",
      "Opening credits",
      "Post opening balance",
      "Cutover date",
      "Reference / memo",
      "Debit account",
      "Credit account"
    ],
    "headings": [
      "Opening Balances",
      "Opening debits",
      "Opening credits",
      "Post opening balance",
      "Cutover date",
      "Reference / memo"
    ],
    "columns": [
      "Cutover date",
      "Account",
      "Source voucher",
      "Memo",
      "Debit",
      "Credit"
    ],
    "fields": [
      "Add opening balance"
    ]
  },
  "/finance/cash-bank": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Cash or bank movement",
      "Type",
      "Bank / cash ledger",
      "Amount",
      "Currency",
      "Description"
    ],
    "headings": [
      "Cash and Bank Management",
      "Cash or bank movement",
      "Type",
      "Bank / cash ledger",
      "Amount",
      "Currency"
    ],
    "columns": [
      "Date",
      "Type",
      "Amount",
      "Currency",
      "Description"
    ],
    "fields": [
      "Record Transfer",
      "Cash deposit",
      "Bank withdrawal",
      "AFN",
      "USD"
    ]
  },
  "/finance/bank-reconciliation": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Bank Reconciliation",
      "Reconciliations",
      "Reconcile bank account",
      "Bank account",
      "Statement date",
      "Statement balance",
      "Book balance",
      "Notes"
    ],
    "headings": [
      "Bank Reconciliation",
      "Reconciliations",
      "Reconcile bank account",
      "Bank account",
      "Statement date",
      "Statement balance"
    ],
    "columns": [
      "Statement date",
      "Statement",
      "Books",
      "Difference"
    ],
    "fields": [
      "New Reconciliation"
    ]
  },
  "/finance/payables": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Accounts Payable"
    ],
    "headings": [
      "Accounts Payable"
    ],
    "columns": [
      "Category",
      "Vendor",
      "Amount",
      "Date"
    ],
    "fields": [
      "Records"
    ]
  },
  "/finance/purchases": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Suppliers and Purchases"
    ],
    "headings": [
      "Suppliers and Purchases"
    ],
    "columns": [
      "Invoice",
      "Supplier",
      "Amount"
    ],
    "fields": [
      "Amount",
      "Description",
      "Operation",
      "Inventory purchase",
      "Records"
    ]
  },
  "/finance/payroll-accounting": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Payroll Accounting",
      "Payroll runs"
    ],
    "headings": [
      "Payroll Accounting",
      "Payroll runs"
    ],
    "columns": [
      "Run",
      "Period",
      "Net"
    ],
    "fields": []
  },
  "/finance/budgets": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Budgets and Forecasting",
      "Budgets",
      "New Budget",
      "Name",
      "Fiscal year",
      "Period",
      "Account",
      "Budget amount"
    ],
    "headings": [
      "Budgets and Forecasting",
      "Budgets",
      "New Budget",
      "Name",
      "Fiscal year",
      "Period"
    ],
    "columns": [
      "Budget",
      "Year",
      "Period"
    ],
    "fields": [
      "New Budget",
      "Annual",
      "Monthly",
      "Quarterly"
    ]
  },
  "/finance/inventory-accounting": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Inventory Accounting"
    ],
    "headings": [
      "Inventory Accounting"
    ],
    "columns": [
      "Invoice",
      "Supplier",
      "Amount"
    ],
    "fields": [
      "Amount",
      "Description",
      "Operation",
      "Inventory purchase",
      "Records"
    ]
  },
  "/finance/fixed-assets": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Fixed Assets and Depreciation"
    ],
    "headings": [
      "Fixed Assets and Depreciation"
    ],
    "columns": [
      "Code",
      "Asset",
      "Cost"
    ],
    "fields": [
      "Asset code",
      "Name",
      "Cost",
      "Useful life (months)",
      "Records"
    ]
  },
  "/finance/assets-inventory": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "verification",
      "Assets & Inventory",
      "Asset book value",
      "Accumulated depreciation",
      "Stock value",
      "Received purchases",
      "Assets discovered in verification",
      "Low stock items"
    ],
    "headings": [
      "verification",
      "Assets & Inventory",
      "Asset book value",
      "Accumulated depreciation",
      "Stock value",
      "Received purchases"
    ],
    "columns": [
      "Tag",
      "Asset",
      "Category",
      "Department",
      "Cost",
      "Accumulated dep.",
      "Book value",
      "Source",
      "Bin card",
      "Item",
      "Unit",
      "On hand"
    ],
    "fields": [
      "Stock value",
      "Asset status",
      "Stock level",
      "Below minimum",
      "At minimum",
      "Healthy",
      "Purchase status"
    ]
  },
  "/finance/funds": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Donations, Grants and Funds",
      "Fund transaction",
      "Fund",
      "Direction",
      "Amount",
      "Currency",
      "Description"
    ],
    "headings": [
      "Donations, Grants and Funds",
      "Fund transaction",
      "Fund",
      "Direction",
      "Amount",
      "Currency"
    ],
    "columns": [
      "Date",
      "Direction",
      "Amount",
      "Description"
    ],
    "fields": [
      "Record Fund Transaction",
      "Receipt",
      "Disbursement",
      "AFN",
      "USD"
    ]
  },
  "/finance/taxes": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Taxes and Compliance"
    ],
    "headings": [
      "Taxes and Compliance"
    ],
    "columns": [
      "Tax",
      "Rate",
      "Type",
      "Jurisdiction"
    ],
    "fields": [
      "Name",
      "Rate",
      "Type",
      "Output",
      "Input",
      "Withholding",
      "Jurisdiction",
      "Records"
    ]
  },
  "/finance/cost-centers": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Cost Centers and Departments"
    ],
    "headings": [
      "Cost Centers and Departments"
    ],
    "columns": [
      "Code",
      "Name"
    ],
    "fields": [
      "Code",
      "Name",
      "Records"
    ]
  },
  "/finance/currencies": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [],
    "headings": [
      "Currency Management"
    ],
    "columns": [
      "Code",
      "Name",
      "Symbol",
      "Decimals"
    ],
    "fields": [
      "Code",
      "Name",
      "Symbol",
      "Decimal precision",
      "Records"
    ]
  },
  "/finance/exchange-rates": {
    "kind": "page",
    "list": false,
    "dialog": false,
    "stats": [
      "Currencies & Exchange Rates",
      "Saved exchange rates",
      "Base currency",
      "Latest rate",
      "Exchange rate",
      "Effective date",
      "Rate source",
      "Notes"
    ],
    "headings": [
      "Currencies & Exchange Rates",
      "Saved exchange rates",
      "Base currency",
      "Latest rate",
      "Exchange rate",
      "Effective date"
    ],
    "columns": [],
    "fields": [
      "AFN — Afghan Afghani",
      "USD — US Dollar",
      "EUR — Euro",
      "PKR — Pakistani Rupee",
      "INR — Indian Rupee"
    ]
  },
  "/finance/fx": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Foreign Exchange Gain and Loss"
    ],
    "headings": [
      "Foreign Exchange Gain and Loss"
    ],
    "columns": [
      "Journal",
      "Date",
      "Description",
      "Amount"
    ],
    "fields": [
      "Amount",
      "Description",
      "Operation",
      "Revalue",
      "Records"
    ]
  },
  "/finance/fiscal-years": {
    "kind": "page",
    "list": false,
    "dialog": false,
    "stats": [
      "Fiscal Years",
      "Add fiscal year",
      "Year name",
      "Start date",
      "End date",
      "Configured years"
    ],
    "headings": [
      "Fiscal Years",
      "Add fiscal year",
      "Year name",
      "Start date",
      "End date",
      "Configured years"
    ],
    "columns": [],
    "fields": []
  },
  "/finance/fiscal-year-closing": {
    "kind": "page",
    "list": false,
    "dialog": false,
    "stats": [
      "Fiscal Year Closing",
      "Fiscal year",
      "Posted ledger entries",
      "Debits in period",
      "Credits in period",
      "Closing controls",
      "Retained earnings / closing equity account"
    ],
    "headings": [
      "Fiscal Year Closing",
      "Fiscal year",
      "Posted ledger entries",
      "Debits in period",
      "Credits in period",
      "Closing controls"
    ],
    "columns": [],
    "fields": []
  },
  "/finance/settings": {
    "kind": "settings",
    "list": true,
    "dialog": false,
    "stats": [
      "Posting controls",
      "Require journal approval",
      "Audit events"
    ],
    "headings": [
      "Financial Settings and Audit Trail",
      "Posting controls",
      "Require journal approval",
      "Audit events"
    ],
    "columns": [
      "When",
      "Action",
      "Entity",
      "Record"
    ],
    "fields": [
      "Post immediately",
      "Require approval"
    ]
  },
  "/finance/reports": {
    "kind": "report",
    "list": true,
    "dialog": false,
    "stats": [
      "Accounting Reports",
      "Report",
      "Debit / outstanding",
      "Credit",
      "Available Reports",
      "Selected",
      "From date",
      "To date"
    ],
    "headings": [
      "Accounting Reports",
      "Report",
      "Debit / outstanding",
      "Credit",
      "Available Reports",
      "Selected"
    ],
    "columns": [
      "Code",
      "Account",
      "Category",
      "Debit",
      "Credit"
    ],
    "fields": [
      "Active",
      "Graduated",
      "Inactive",
      "Suspended",
      "Transferred",
      "Dropped",
      "Completed",
      "Withdrawn",
      "Completed exams",
      "Scheduled exams"
    ]
  },
  "/reports/finance": {
    "kind": "report",
    "list": false,
    "dialog": false,
    "stats": [
      "Financial Reports",
      "Collected",
      "Expenses",
      "Net position",
      "Outstanding",
      "Income vs expenses",
      "Expense mix",
      "Invoice status"
    ],
    "headings": [
      "Financial Reports",
      "Collected",
      "Expenses",
      "Net position",
      "Outstanding",
      "Income vs expenses"
    ],
    "columns": [
      "Student",
      "Outstanding"
    ],
    "fields": [
      "Income",
      "Expenses",
      "Active",
      "Graduated",
      "Inactive",
      "Suspended",
      "Transferred",
      "Dropped",
      "Completed",
      "Withdrawn"
    ]
  },
  "/hr/staff": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Staff Directory",
      "Employees",
      "Active",
      "Teaching / non-teaching",
      "Monthly salary bill",
      "Business / branch",
      "Branch",
      "Employee type"
    ],
    "headings": [
      "Staff Directory",
      "Employees",
      "Active",
      "Teaching / non-teaching",
      "Monthly salary bill",
      "Business / branch"
    ],
    "columns": [
      "Images",
      "Employee",
      "Role",
      "Department",
      "Salary",
      "Joined"
    ],
    "fields": [
      "Full time",
      "Part time",
      "Contract",
      "Temporary",
      "Active",
      "On leave",
      "Inactive",
      "Resigned",
      "Terminated",
      "Add employee"
    ]
  },
  "/hr/designations": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Designations",
      "Headcount",
      "Departments",
      "Average salary"
    ],
    "headings": [
      "Designations",
      "Headcount",
      "Departments",
      "Average salary"
    ],
    "columns": [
      "Designation",
      "Breakdown",
      "Departments",
      "Headcount",
      "Avg salary",
      "Salary band"
    ],
    "fields": [
      "Department",
      "Audience",
      "Teaching",
      "Non-teaching"
    ]
  },
  "/hr/contracts": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Contracts",
      "Expiring in 30 days",
      "Expired",
      "Open-ended",
      "Contract type",
      "Employment status",
      "Contract end date",
      "Salary"
    ],
    "headings": [
      "Contracts",
      "Expiring in 30 days",
      "Expired",
      "Open-ended",
      "Contract type",
      "Employment status"
    ],
    "columns": [
      "Employee",
      "Designation",
      "Department",
      "Type",
      "Started",
      "Ends",
      "Expiry",
      "Salary"
    ],
    "fields": [
      "Full time",
      "Part time",
      "Contract",
      "Temporary",
      "Contract state",
      "Expired",
      "Expiring in 30 days",
      "Active",
      "Open-ended",
      "Contract type"
    ]
  },
  "/hr/recruitment": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Recruitment",
      "Open positions",
      "Openings",
      "Applications",
      "Total listings",
      "Position title",
      "Department",
      "Job type"
    ],
    "headings": [
      "Recruitment",
      "Open positions",
      "Openings",
      "Applications",
      "Total listings",
      "Position title"
    ],
    "columns": [
      "Position",
      "Department",
      "Type",
      "Openings",
      "Applications",
      "Salary range",
      "Deadline"
    ],
    "fields": [
      "New position",
      "Job type"
    ]
  },
  "/hr/attendance": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Staff Attendance",
      "Present today",
      "Late today",
      "Absent today",
      "Marked today",
      "Employee",
      "Date",
      "Check in"
    ],
    "headings": [
      "Staff Attendance",
      "Present today",
      "Late today",
      "Absent today",
      "Marked today",
      "Employee"
    ],
    "columns": [
      "Images",
      "Employee",
      "Date",
      "Check in",
      "Check out",
      "Late (min)"
    ],
    "fields": [
      "Present",
      "Late",
      "Half day",
      "Absent",
      "Excused",
      "Mark attendance",
      "Employee type",
      "Non-teaching staff",
      "Teaching staff"
    ]
  },
  "/leaves": {
    "kind": "portal",
    "list": true,
    "dialog": true,
    "stats": [
      "Leave Requests",
      "New Leave Request",
      "Leave type",
      "Start date",
      "End date",
      "Reason",
      "Reject Leave Request",
      "Rejection reason"
    ],
    "headings": [
      "Leave Requests",
      "New Leave Request",
      "Leave type",
      "Start date",
      "End date",
      "Reason"
    ],
    "columns": [
      "Requester",
      "Type",
      "From",
      "To",
      "Days",
      "Reason",
      "Approver"
    ],
    "fields": [
      "New Request",
      "Requester",
      "Students",
      "Employees",
      "Approve",
      "Reject",
      "Annual",
      "Sick",
      "Unpaid",
      "Emergency"
    ]
  },
  "/hr/payroll": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Payroll",
      "Employees on payroll",
      "Pending payslips",
      "Total paid",
      "Payroll runs",
      "Delete payslip"
    ],
    "headings": [
      "Payroll",
      "Employees on payroll",
      "Pending payslips",
      "Total paid",
      "Payroll runs",
      "Delete payslip"
    ],
    "columns": [
      "Employee",
      "Period",
      "Gross",
      "Deductions",
      "Net pay",
      "Paid on"
    ],
    "fields": [
      "Period",
      "Pending",
      "Processed",
      "Paid",
      "Cancelled",
      "Employee type",
      "Teachers",
      "Staff",
      "Mark paid",
      "Set pending"
    ]
  },
  "/salaries": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Salaries"
    ],
    "headings": [
      "Salaries"
    ],
    "columns": [
      "Employee",
      "Role",
      "Amount",
      "Month"
    ],
    "fields": [
      "Paid",
      "Pending"
    ]
  },
  "/reports/hr": {
    "kind": "report",
    "list": false,
    "dialog": false,
    "stats": [
      "HR Reports",
      "Total staff",
      "Teachers",
      "Staff",
      "Active",
      "Payroll by month",
      "Leave requests",
      "Headcount by department"
    ],
    "headings": [
      "HR Reports",
      "Total staff",
      "Teachers",
      "Staff",
      "Active",
      "Payroll by month"
    ],
    "columns": [
      "Department",
      "Teachers",
      "Staff",
      "Total"
    ],
    "fields": [
      "Net payroll",
      "Active",
      "Graduated",
      "Inactive",
      "Suspended",
      "Transferred",
      "Dropped",
      "Completed",
      "Withdrawn",
      "Completed exams"
    ]
  },
  "/compliance": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Compliance"
    ],
    "headings": [
      "Compliance"
    ],
    "columns": [
      "Student",
      "Document",
      "Issued",
      "Expires",
      "Issued by",
      "Verification"
    ],
    "fields": []
  },
  "/communication/announcements": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Announcements",
      "pinned",
      "Total",
      "Published",
      "Drafts",
      "Pinned",
      "Title",
      "Message"
    ],
    "headings": [
      "Announcements",
      "pinned",
      "Total",
      "Published",
      "Drafts",
      "Pinned"
    ],
    "columns": [
      "Images",
      "Announcement",
      "Audience",
      "Type",
      "Priority",
      "Publish date",
      "Author"
    ],
    "fields": [
      "New Announcement",
      "Audience",
      "Message",
      "Type",
      "Priority",
      "Pinned",
      "Publish date",
      "Expiry date",
      "Author",
      "Created"
    ]
  },
  "/notifications": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Total",
      "Unread",
      "High priority",
      "Send Notification",
      "Send to",
      "Title",
      "Message",
      "Type"
    ],
    "headings": [
      "Total",
      "Unread",
      "High priority",
      "Send Notification",
      "Send to",
      "Title"
    ],
    "columns": [
      "Notification",
      "Type",
      "Priority",
      "When"
    ],
    "fields": [
      "General",
      "Announcement",
      "Academic",
      "Attendance",
      "Payment",
      "System",
      "Send Notification",
      "Unread",
      "Read",
      "Type"
    ]
  },
  "/communication/sms": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Total",
      "Pending",
      "Sent / delivered",
      "Failed",
      "Send to group",
      "Subject",
      "Message"
    ],
    "headings": [
      "Total",
      "Pending",
      "Sent / delivered",
      "Failed",
      "Send to group",
      "Subject"
    ],
    "columns": [
      "Recipient",
      "Subject",
      "Message",
      "Sent by",
      "Date"
    ],
    "fields": [
      "Pending",
      "Sent",
      "Delivered",
      "Failed",
      "Recipient",
      "Subject",
      "Message",
      "Sent by",
      "Date"
    ]
  },
  "/communication/email": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Total",
      "Pending",
      "Sent / delivered",
      "Failed",
      "Send to group",
      "Subject",
      "Message"
    ],
    "headings": [
      "Total",
      "Pending",
      "Sent / delivered",
      "Failed",
      "Send to group",
      "Subject"
    ],
    "columns": [
      "Recipient",
      "Subject",
      "Message",
      "Sent by",
      "Date"
    ],
    "fields": [
      "Pending",
      "Sent",
      "Delivered",
      "Failed",
      "Recipient",
      "Subject",
      "Message",
      "Sent by",
      "Date"
    ]
  },
  "/messaging": {
    "kind": "page",
    "list": false,
    "dialog": true,
    "stats": [
      "New conversation",
      "Back to conversations",
      "Video call",
      "Voice call",
      "Search in conversation",
      "Scroll to latest message",
      "Edit message",
      "Forward to…"
    ],
    "headings": [
      "New conversation",
      "Back to conversations",
      "Video call",
      "Voice call",
      "Search in conversation",
      "Scroll to latest message"
    ],
    "columns": [],
    "fields": [
      "All",
      "Mark as unread",
      "Contact info",
      "Export chat",
      "Disappearing messages",
      "Leave group",
      "Clear chat",
      "Close chat",
      "8 hours",
      "1 week"
    ]
  },
  "/messaging/new": {
    "kind": "form",
    "list": true,
    "dialog": true,
    "stats": [
      "New conversation",
      "Messaging type",
      "User",
      "Description (optional)",
      "Members"
    ],
    "headings": [
      "New conversation",
      "Messaging type",
      "User",
      "Description (optional)",
      "Members"
    ],
    "columns": [
      "Username",
      "Email",
      "Phone",
      "Role"
    ],
    "fields": [
      "Direct",
      "Group",
      "Create",
      "Role",
      "Active",
      "Inactive"
    ]
  },
  "/ports/messaging-types": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Messaging Types",
      "Type name",
      "Slug",
      "Description"
    ],
    "headings": [
      "Messaging Types",
      "Type name",
      "Slug",
      "Description"
    ],
    "columns": [
      "Name",
      "Slug",
      "Description",
      "Active",
      "Created",
      "Updated"
    ],
    "fields": [
      "Add Type"
    ]
  },
  "/support": {
    "kind": "dashboard",
    "list": false,
    "dialog": false,
    "stats": [
      "Support activity over the last 14 days",
      "Tickets by status",
      "Support Overview",
      "Open tickets",
      "Pending callbacks",
      "Unread messages",
      "Active social channels",
      "Support activity"
    ],
    "headings": [
      "Support activity over the last 14 days",
      "Tickets by status",
      "Support Overview",
      "Open tickets",
      "Pending callbacks",
      "Unread messages"
    ],
    "columns": [],
    "fields": [
      "Tickets",
      "Callbacks",
      "Messages"
    ]
  },
  "/support/call-center": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Call Center"
    ],
    "headings": [
      "Call Center"
    ],
    "columns": [
      "Caller",
      "Topic",
      "Email",
      "Preferred time",
      "Requested"
    ],
    "fields": []
  },
  "/support/tickets": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Support Tickets"
    ],
    "headings": [
      "Support Tickets"
    ],
    "columns": [
      "Subject",
      "Category",
      "Priority",
      "Location",
      "Reported by"
    ],
    "fields": [
      "Priority"
    ]
  },
  "/support/messages": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Messages"
    ],
    "headings": [
      "Messages"
    ],
    "columns": [
      "From",
      "Subject",
      "Category",
      "Source",
      "Received"
    ],
    "fields": []
  },
  "/support/social": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Social Media",
      "Channels",
      "Active",
      "Inactive",
      "Platform",
      "Link",
      "Display order",
      "Remove social channel"
    ],
    "headings": [
      "Social Media",
      "Channels",
      "Active",
      "Inactive",
      "Platform",
      "Link"
    ],
    "columns": [
      "Platform",
      "Link",
      "Order"
    ],
    "fields": [
      "Active",
      "Inactive",
      "Add Channel"
    ]
  },
  "/feedback": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Feedback",
      "Total",
      "Pending",
      "Resolved",
      "Average rating",
      "Give Feedback",
      "Subject",
      "Your feedback"
    ],
    "headings": [
      "Feedback",
      "Total",
      "Pending",
      "Resolved",
      "Average rating",
      "Give Feedback"
    ],
    "columns": [
      "Feedback",
      "From",
      "Type",
      "Rating",
      "Date"
    ],
    "fields": [
      "No rating",
      "★★★★★ Excellent",
      "★★★★ Good",
      "★★★ Okay",
      "★★ Poor",
      "★ Very poor",
      "No — show my name",
      "Yes — hide my name",
      "Give Feedback",
      "Type"
    ]
  },
  "/reports": {
    "kind": "hub",
    "list": false,
    "dialog": false,
    "stats": [],
    "headings": [],
    "columns": [],
    "fields": []
  },
  "/reports/academic": {
    "kind": "report",
    "list": false,
    "dialog": false,
    "stats": [
      "Academic Reports",
      "Average score",
      "Pass rate",
      "Graded results",
      "Active enrollments",
      "Average score by month",
      "Grade distribution",
      "Class performance"
    ],
    "headings": [
      "Academic Reports",
      "Average score",
      "Pass rate",
      "Graded results",
      "Active enrollments",
      "Average score by month"
    ],
    "columns": [
      "Class",
      "Average %",
      "Students graded"
    ],
    "fields": [
      "Average %",
      "Active",
      "Graduated",
      "Inactive",
      "Suspended",
      "Transferred",
      "Dropped",
      "Completed",
      "Withdrawn",
      "Completed exams"
    ]
  },
  "/reports/students": {
    "kind": "report",
    "list": false,
    "dialog": false,
    "stats": [
      "Student Reports",
      "Total students",
      "Active",
      "New this month",
      "Outstanding fees",
      "New enrollments",
      "Students by program",
      "Students by class"
    ],
    "headings": [
      "Student Reports",
      "Total students",
      "Active",
      "New this month",
      "Outstanding fees",
      "New enrollments"
    ],
    "columns": [
      "Class",
      "Students",
      "Attendance %",
      "Outstanding"
    ],
    "fields": [
      "New students",
      "Active",
      "Graduated",
      "Inactive",
      "Suspended",
      "Transferred",
      "Dropped",
      "Completed",
      "Withdrawn",
      "Completed exams"
    ]
  },
  "/reports/guardians": {
    "kind": "report",
    "list": false,
    "dialog": false,
    "stats": [
      "Guardian Reports",
      "Total guardians",
      "Multi child",
      "Students without guardian",
      "Guardians",
      "Students without guardian links",
      "Available Reports",
      "Selected"
    ],
    "headings": [
      "Guardian Reports",
      "Total guardians",
      "With portal",
      "Without portal",
      "Multi child",
      "Students without guardian"
    ],
    "columns": [
      "Guardian",
      "Linked students",
      "Linked names",
      "Phone",
      "Email",
      "Portal",
      "Student code",
      "Student name"
    ],
    "fields": [
      "Active",
      "Graduated",
      "Inactive",
      "Suspended",
      "Transferred",
      "Dropped",
      "Completed",
      "Withdrawn",
      "Completed exams",
      "Scheduled exams"
    ]
  },
  "/reports/enrollment": {
    "kind": "report",
    "list": false,
    "dialog": false,
    "stats": [
      "Enrollment Reports",
      "Total",
      "Active",
      "Completed",
      "Withdrawn",
      "Suspended",
      "Current period",
      "Previous period"
    ],
    "headings": [
      "Enrollment Reports",
      "Total",
      "Active",
      "Completed",
      "Withdrawn",
      "Suspended"
    ],
    "columns": [
      "Date",
      "Student code",
      "Student name",
      "Class",
      "Branch",
      "Month",
      "Total",
      "Active",
      "Completed",
      "Withdrawn",
      "Suspended"
    ],
    "fields": [
      "Active",
      "Graduated",
      "Inactive",
      "Suspended",
      "Transferred",
      "Dropped",
      "Completed",
      "Withdrawn",
      "Completed exams",
      "Scheduled exams"
    ]
  },
  "/reports/attendance": {
    "kind": "report",
    "list": false,
    "dialog": false,
    "stats": [
      "Attendance Reports",
      "Attendance rate",
      "Records",
      "Absences",
      "Late arrivals",
      "Monthly attendance",
      "Attendance by class",
      "Today present"
    ],
    "headings": [
      "Attendance Reports",
      "Attendance rate",
      "Records",
      "Absences",
      "Late arrivals",
      "Monthly attendance"
    ],
    "columns": [
      "Class",
      "Attendance %",
      "Absences",
      "Records"
    ],
    "fields": [
      "Present",
      "Absent",
      "Active",
      "Graduated",
      "Inactive",
      "Suspended",
      "Transferred",
      "Dropped",
      "Completed",
      "Withdrawn"
    ]
  },
  "/analytics/enrollment": {
    "kind": "report",
    "list": false,
    "dialog": false,
    "stats": [
      "Enrollment Analytics",
      "Total enrollments",
      "This month",
      "Last month",
      "Growth rate",
      "Top month",
      "Enrollment by month",
      "Enrollment by branch"
    ],
    "headings": [
      "Enrollment Analytics",
      "Total enrollments",
      "This month",
      "Last month",
      "Growth rate",
      "Top month"
    ],
    "columns": [
      "Day",
      "Enrollments",
      "Season",
      "Year",
      "Course",
      "Book",
      "Program"
    ],
    "fields": [
      "Branch"
    ]
  },
  "/analytics/branches": {
    "kind": "report",
    "list": false,
    "dialog": false,
    "stats": [
      "Branch Analytics",
      "Total students",
      "Active students",
      "Inactive students",
      "New students",
      "Graduated students",
      "Dropped students",
      "Suspended students"
    ],
    "headings": [
      "Branch Analytics",
      "Total students",
      "Active students",
      "Inactive students",
      "New students",
      "Graduated students"
    ],
    "columns": [
      "Branch",
      "Students",
      "Enrollments",
      "Graduated",
      "Dropped",
      "Revenue",
      "Expenses",
      "Retention",
      "Utilization",
      "Schedule",
      "Classes",
      "Day"
    ],
    "fields": [
      "Branch",
      "Student status",
      "Active",
      "Inactive",
      "Graduated",
      "Suspended",
      "Transferred",
      "Dropped",
      "Gender",
      "Male"
    ]
  },
  "/reports/branches": {
    "kind": "report",
    "list": false,
    "dialog": false,
    "stats": [
      "Branch Reports",
      "Branches",
      "Students",
      "Enrollments",
      "Graduated",
      "Dropped",
      "Revenue",
      "Expenses"
    ],
    "headings": [
      "Branch Reports",
      "Branches",
      "Students",
      "Enrollments",
      "Graduated",
      "Dropped"
    ],
    "columns": [
      "Branch",
      "Students",
      "Enrollments",
      "Graduated",
      "Dropped",
      "Revenue",
      "Expenses",
      "Retention",
      "Month"
    ],
    "fields": [
      "Active",
      "Graduated",
      "Inactive",
      "Suspended",
      "Transferred",
      "Dropped",
      "Completed",
      "Withdrawn",
      "Completed exams",
      "Scheduled exams"
    ]
  },
  "/inventory/reports": {
    "kind": "report",
    "list": false,
    "dialog": false,
    "stats": [
      "Inventory Reports",
      "Assets",
      "Stock items",
      "Suppliers",
      "Purchase orders",
      "Inventory report views",
      "Download reports",
      "QR code images (Zip)"
    ],
    "headings": [
      "Inventory Reports",
      "Assets",
      "Stock items",
      "Suppliers",
      "Purchase orders",
      "Inventory report views"
    ],
    "columns": [],
    "fields": []
  },
  "/reports/inventory": {
    "kind": "redirect",
    "list": false,
    "dialog": false,
    "stats": [],
    "headings": [],
    "columns": [],
    "fields": []
  },
  "/observers": {
    "kind": "dashboard",
    "list": false,
    "dialog": false,
    "stats": [
      "Traffic trend",
      "System Viewer",
      "Filters",
      "Client",
      "Active now",
      "Today visitors",
      "This month",
      "All time"
    ],
    "headings": [
      "Traffic trend",
      "System Viewer",
      "Filters",
      "Client",
      "Active now",
      "Today visitors"
    ],
    "columns": [
      "Path",
      "Views",
      "Uniques"
    ],
    "fields": [
      "All clients",
      "Website (browser)",
      "Mobile app",
      "Desktop app (EXE)",
      "Website",
      "PC browser",
      "Phone browser",
      "Tablet browser"
    ]
  },
  "/users": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Full Name",
      "Email",
      "Phone",
      "Role *",
      "Status *",
      "Business / branch",
      "Branch",
      "Password"
    ],
    "headings": [
      "User Management",
      "Full Name",
      "Email",
      "Phone",
      "Role *",
      "Status *"
    ],
    "columns": [
      "Images",
      "User",
      "Email",
      "Role"
    ],
    "fields": [
      "active",
      "inactive",
      "Add User",
      "Password",
      "Force Logout",
      "Force Login"
    ]
  },
  "/users/create": {
    "kind": "redirect",
    "list": false,
    "dialog": false,
    "stats": [],
    "headings": [],
    "columns": [],
    "fields": []
  },
  "/id-cards": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "ID Cards",
      "Select all people on this page",
      "Print front and back"
    ],
    "headings": [
      "ID Cards",
      "Select all people on this page",
      "Print front and back"
    ],
    "columns": [
      "Photo",
      "Name",
      "Card type",
      "ID number",
      "Role",
      "Department",
      "QR"
    ],
    "fields": [
      "Print front",
      "Print back",
      "Print selected",
      "Card design",
      "Refresh",
      "Category",
      "All people",
      "Students",
      "Teachers",
      "Employees"
    ]
  },
  "/users/roles": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Roles",
      "Role Name",
      "Slug",
      "Description",
      "Role ID",
      "Permissions",
      "Assign Permissions",
      "Module"
    ],
    "headings": [
      "Roles",
      "Role Name",
      "Slug",
      "Description",
      "Role ID",
      "Permissions"
    ],
    "columns": [
      "Role Name",
      "Description",
      "Slug",
      "Permissions"
    ],
    "fields": [
      "Add Role",
      "Permissions",
      "Has permissions",
      "No permissions",
      "Module",
      "Assign Permissions",
      "View Permissions"
    ]
  },
  "/users/permissions": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Permissions",
      "Add permission",
      "Module",
      "Custom permission name",
      "Delete permission"
    ],
    "headings": [
      "Permissions",
      "Add permission",
      "Module",
      "Custom permission name",
      "Delete permission"
    ],
    "columns": [
      "Name",
      "Module",
      "Action"
    ],
    "fields": [
      "All modules",
      "Add permission",
      "Module"
    ]
  },
  "/users/deletion-requests": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Account Deletion Requests",
      "Pending",
      "Accounts deleted",
      "Rejected",
      "Cancelled",
      "Deletion request"
    ],
    "headings": [
      "Account Deletion Requests",
      "Pending",
      "Accounts deleted",
      "Rejected",
      "Cancelled",
      "Deletion request"
    ],
    "columns": [
      "Requested",
      "Person",
      "Account",
      "Reason"
    ],
    "fields": [
      "No matching account",
      "In trash",
      "Inactive",
      "Active",
      "Source",
      "View details",
      "Delete account",
      "Reject",
      "Request #",
      "Name"
    ]
  },
  "/logs": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Activity Logs",
      "Events",
      "Creates",
      "Updates",
      "Deletes / restores",
      "Log event details",
      "From",
      "To"
    ],
    "headings": [
      "Activity Logs",
      "Events",
      "Creates",
      "Updates",
      "Deletes / restores",
      "Log event details"
    ],
    "columns": [
      "When",
      "Account",
      "Action",
      "Entity",
      "Summary"
    ],
    "fields": [
      "Action",
      "Entity",
      "Account",
      "View details"
    ]
  },
  "/users/login-history": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Login History",
      "Events",
      "Successful logins",
      "Failed attempts",
      "Unique accounts",
      "Login event details",
      "When",
      "Account"
    ],
    "headings": [
      "Login History",
      "Events",
      "Successful logins",
      "Failed attempts",
      "Unique accounts",
      "Login event details"
    ],
    "columns": [
      "When",
      "Account",
      "Event",
      "Device",
      "IP / Location"
    ],
    "fields": [
      "Login",
      "Logout",
      "Failed login",
      "Event",
      "Account",
      "Device",
      "View details"
    ]
  },
  "/observers/directory": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "System Viewer — Visitors",
      "Unique visitors",
      "Sessions",
      "Website",
      "Mobile app",
      "Desktop EXE",
      "PC browsers",
      "Phone browsers"
    ],
    "headings": [
      "System Viewer — Visitors",
      "Unique visitors",
      "Sessions",
      "Website",
      "Mobile app",
      "Desktop EXE"
    ],
    "columns": [
      "Visitor",
      "Client",
      "Screen",
      "Browser / OS",
      "Landing → Exit",
      "Pages",
      "Duration",
      "Source",
      "Last activity"
    ],
    "fields": [
      "Client",
      "All clients",
      "Website (browser)",
      "Mobile app",
      "Desktop app (EXE)",
      "Browser screen",
      "PC browser",
      "Phone browser",
      "Tablet browser"
    ]
  },
  "/trash": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Trash",
      "In trash",
      "Deleted today",
      "Older than 7 days",
      "Top type",
      "Trash item snapshot",
      "Delete forever?",
      "From"
    ],
    "headings": [
      "Trash",
      "In trash",
      "Deleted today",
      "Older than 7 days",
      "Top type",
      "Trash item snapshot"
    ],
    "columns": [
      "Name",
      "Type",
      "Deleted by",
      "In trash"
    ],
    "fields": [
      "User",
      "Business",
      "Role",
      "Permission",
      "Business Type",
      "Plan",
      "Messaging Type",
      "Type",
      "Deleted by",
      "View snapshot"
    ]
  },
  "/system/general": {
    "kind": "settings",
    "list": false,
    "dialog": false,
    "stats": [],
    "headings": [
      "General Settings"
    ],
    "columns": [],
    "fields": [
      "Institute name",
      "Tagline",
      "Email",
      "Phone",
      "Website",
      "About the institute",
      "Address",
      "City",
      "Country"
    ]
  },
  "/system/website": {
    "kind": "settings",
    "list": false,
    "dialog": false,
    "stats": [
      "Eyebrow",
      "Page title",
      "Page description",
      "Website pages",
      "Home hero",
      "Headline",
      "Highlighted words",
      "Headline rotation terms"
    ],
    "headings": [
      "Eyebrow",
      "Page title",
      "Page description",
      "Website pages",
      "Home hero",
      "Headline"
    ],
    "columns": [],
    "fields": [
      "Home",
      "Features",
      "Modules",
      "Pricing",
      "Docs",
      "Download",
      "About",
      "Businesses",
      "FAQ"
    ]
  },
  "/system/localization": {
    "kind": "settings",
    "list": false,
    "dialog": false,
    "stats": [
      "Localization"
    ],
    "headings": [
      "Localization"
    ],
    "columns": [],
    "fields": [
      "Date format",
      "DD/MM/YYYY",
      "MM/DD/YYYY",
      "YYYY-MM-DD",
      "Time format",
      "24-hour",
      "12-hour",
      "Timezone",
      "Asia/Kabul",
      "Asia/Karachi"
    ]
  },
  "/system/languages": {
    "kind": "settings",
    "list": false,
    "dialog": false,
    "stats": [
      "Languages"
    ],
    "headings": [
      "Languages"
    ],
    "columns": [],
    "fields": [
      "English",
      "Dari",
      "Pashto",
      "Arabic",
      "Default language",
      "Enabled languages",
      "Translate notifications",
      "Show the language switcher"
    ]
  },
  "/ports/plans": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Plans",
      "Plan name",
      "Slug",
      "Price",
      "Currency",
      "Billing interval",
      "Duration (months)",
      "Trial days"
    ],
    "headings": [
      "Plans",
      "Plan name",
      "Slug",
      "Price",
      "Currency",
      "Billing interval"
    ],
    "columns": [
      "Name",
      "Slug",
      "Price",
      "Duration",
      "Billing",
      "Users",
      "Storage",
      "Branches",
      "Trial",
      "Features",
      "Updated"
    ],
    "fields": [
      "Add Plan"
    ]
  },
  "/system/academic": {
    "kind": "settings",
    "list": false,
    "dialog": false,
    "stats": [],
    "headings": [
      "Academic Settings"
    ],
    "columns": [],
    "fields": [
      "Grading scale",
      "Percentage (0–100)",
      "Letter grades (A–F)",
      "GPA (0–4)",
      "Default passing mark (%)",
      "Minimum attendance (%)",
      "Maximum class size",
      "Exam weight (%)",
      "Academic year starts",
      "Auto-enroll admitted students"
    ]
  },
  "/system/finance": {
    "kind": "settings",
    "list": false,
    "dialog": false,
    "stats": [],
    "headings": [
      "Finance Settings"
    ],
    "columns": [],
    "fields": [
      "Default currency",
      "AFN — Afghan Afghani",
      "USD — US Dollar",
      "EUR — Euro",
      "PKR — Pakistani Rupee",
      "IRR — Iranian Rial",
      "Fiscal year starts",
      "Invoice prefix",
      "Payment terms (days)",
      "Tax rate (%)"
    ]
  },
  "/system/notifications": {
    "kind": "settings",
    "list": false,
    "dialog": false,
    "stats": [
      "Channels",
      "Categories",
      "Templates"
    ],
    "headings": [
      "Channels",
      "Categories",
      "Templates"
    ],
    "columns": [
      "Template",
      "Type",
      "Category",
      "Updated"
    ],
    "fields": [
      "Email",
      "Push",
      "SMS",
      "In-app",
      "Chat",
      "Academic",
      "Payments",
      "Attendance",
      "HR",
      "System"
    ]
  },
  "/system/session-management": {
    "kind": "settings",
    "list": false,
    "dialog": false,
    "stats": [
      "Require sign-in again",
      "Force login after",
      "Time unit",
      "How this works"
    ],
    "headings": [
      "Session Management",
      "Require sign-in again",
      "Force login after",
      "Time unit",
      "How this works"
    ],
    "columns": [],
    "fields": [
      "Minutes",
      "Hours",
      "Days"
    ]
  },
  "/system/integrations": {
    "kind": "settings",
    "list": false,
    "dialog": true,
    "stats": [
      "Integrations",
      "New API key created",
      "API keys",
      "Active keys",
      "Webhooks",
      "Failing hooks",
      "Name",
      "Expiry date"
    ],
    "headings": [
      "Integrations",
      "New API key created",
      "API keys",
      "Active keys",
      "Webhooks",
      "Failing hooks"
    ],
    "columns": [
      "Name",
      "Created",
      "Expires",
      "Last used",
      "Webhook",
      "Events",
      "Failures",
      "Last triggered"
    ],
    "fields": [
      "Student created",
      "Student updated",
      "Payment received",
      "Invoice created",
      "Attendance marked",
      "Leave submitted",
      "Exam graded",
      "Staff created",
      "Active",
      "Inactive"
    ]
  },
  "/system/ai": {
    "kind": "settings",
    "list": false,
    "dialog": true,
    "stats": [
      "Platform knowledge base",
      "Add knowledge document",
      "Title",
      "Module",
      "Language",
      "Or paste text",
      "Delete document",
      "Provider"
    ],
    "headings": [
      "AI Management",
      "Platform knowledge base",
      "Add knowledge document",
      "Title",
      "Module",
      "Language"
    ],
    "columns": [
      "Document",
      "Module",
      "Search",
      "Chunks",
      "Added",
      "Organization",
      "Requests",
      "Tokens",
      "Time",
      "User",
      "Type",
      "ms"
    ],
    "fields": [
      "Provider",
      "Usage",
      "Organizations",
      "Plans & Pricing",
      "Knowledge Base",
      "English",
      "Dari",
      "Pashto",
      "gemini-embedding-001",
      "Requests"
    ]
  },
  "/ports": {
    "kind": "redirect",
    "list": false,
    "dialog": false,
    "stats": [],
    "headings": [],
    "columns": [],
    "fields": []
  },
  "/settings": {
    "kind": "settings",
    "list": false,
    "dialog": false,
    "stats": [
      "Appearance"
    ],
    "headings": [
      "System Settings",
      "Appearance"
    ],
    "columns": [],
    "fields": [
      "Light",
      "Dark",
      "System"
    ]
  },
  "/settings/backup": {
    "kind": "settings",
    "list": false,
    "dialog": false,
    "stats": [
      "Backup",
      "Supported backup formats",
      "Full database backup",
      "Backup format",
      "Custom backup",
      "Tables",
      "Import backup",
      "Import mode"
    ],
    "headings": [
      "Backup",
      "Supported backup formats",
      "Full database backup",
      "Backup format",
      "Custom backup",
      "Tables"
    ],
    "columns": [],
    "fields": [
      "SQL (.sql)",
      "JSON (.json)",
      "Merge with current data",
      "Replace tables in the backup"
    ]
  },
  "/profile": {
    "kind": "settings",
    "list": false,
    "dialog": false,
    "stats": [
      "Profile",
      "Change photo",
      "Account details",
      "Full name",
      "Email",
      "Phone",
      "Role",
      "Address"
    ],
    "headings": [
      "Profile",
      "Change photo",
      "Account details",
      "Full name",
      "Email",
      "Phone"
    ],
    "columns": [],
    "fields": []
  },
  "/ai-assistant/settings": {
    "kind": "settings",
    "list": false,
    "dialog": true,
    "stats": [
      "Messages today",
      "Messages this month",
      "Plan",
      "Feedback",
      "Availability",
      "Who can use it",
      "Allowed roles",
      "Usage this month"
    ],
    "headings": [
      "AI Settings",
      "Messages today",
      "Messages this month",
      "Plan",
      "Feedback",
      "Availability"
    ],
    "columns": [
      "User",
      "Messages",
      "Document",
      "Module",
      "Search",
      "Chunks",
      "Added"
    ],
    "fields": [
      "Messages",
      "English",
      "Dari",
      "Pashto"
    ]
  },
  "/settings/manual": {
    "kind": "page",
    "list": false,
    "dialog": false,
    "stats": [],
    "headings": [],
    "columns": [],
    "fields": [
      "English",
      "دری",
      "پښتو"
    ]
  },
  "/settings/docs": {
    "kind": "page",
    "list": false,
    "dialog": false,
    "stats": [],
    "headings": [],
    "columns": [],
    "fields": [
      "English",
      "دری",
      "پښتو"
    ]
  },
  "/student": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Courses",
      "Attendance",
      "Upcoming exams",
      "Assignments",
      "Outstanding",
      "Latest grade",
      "Attendance overview",
      "Fee summary"
    ],
    "headings": [
      "Student Portal",
      "Courses",
      "Attendance",
      "Upcoming exams",
      "Assignments",
      "Outstanding"
    ],
    "columns": [
      "Date",
      "Check in",
      "Check out",
      "Late (min)",
      "Remarks",
      "Assignment",
      "Due date",
      "Max marks",
      "Submission",
      "Marks",
      "Feedback",
      "Attachment"
    ],
    "fields": [
      "Messages",
      "Documents",
      "Receipts",
      "Course completion",
      "Achievement",
      "Participation",
      "Merit",
      "Level completion"
    ]
  },
  "/guardian": {
    "kind": "portal",
    "list": false,
    "dialog": false,
    "stats": [
      "Children",
      "Average attendance",
      "Outstanding fees",
      "Average grade",
      "School announcements",
      "My Children",
      "Linked students",
      "Attendance"
    ],
    "headings": [
      "Guardian Portal",
      "Children",
      "Average attendance",
      "Outstanding fees",
      "Average grade",
      "School announcements"
    ],
    "columns": [
      "Child",
      "Class / program",
      "Attendance",
      "Avg grade",
      "Outstanding",
      "Enrolled",
      "Date",
      "Check in",
      "Check out",
      "Late",
      "Subject",
      "Score"
    ],
    "fields": []
  },
  "/teacher": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Classes",
      "Students",
      "Subjects",
      "Attendance pending",
      "Reviews pending",
      "Upcoming exams",
      "Attendance tasks",
      "pending"
    ],
    "headings": [
      "Classes",
      "Students",
      "Subjects",
      "Attendance pending",
      "Reviews pending",
      "Upcoming exams"
    ],
    "columns": [
      "Student",
      "Class",
      "Attendance",
      "Average grade",
      "Assignment",
      "Due",
      "Max marks",
      "Submissions",
      "Pending review",
      "Attachment",
      "Examination",
      "Subject"
    ],
    "fields": [
      "My students",
      "Assignments",
      "Messages",
      "All classes",
      "Present",
      "Absent",
      "Late",
      "Excused"
    ]
  },
  "/employee": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Attendance",
      "Leave taken",
      "Pending leave",
      "Net pay",
      "Tasks",
      "Weekly slots",
      "Attendance overview",
      "Leave requests"
    ],
    "headings": [
      "Employee Portal",
      "Attendance",
      "Leave taken",
      "Pending leave",
      "Net pay",
      "Tasks"
    ],
    "columns": [
      "Date",
      "Check in",
      "Check out",
      "Late (min)",
      "Remarks",
      "Type",
      "From",
      "To",
      "Reason",
      "Reviewed",
      "Reviewer note",
      "Period"
    ],
    "fields": [
      "Messages",
      "Documents",
      "Payslips",
      "Full day",
      "Half day",
      "Hourly",
      "Travel",
      "Transport",
      "Office supplies",
      "Meals"
    ]
  },
  "/leave": {
    "kind": "portal",
    "list": true,
    "dialog": true,
    "stats": [
      "Pending",
      "Approved",
      "Approved days",
      "Upcoming holidays",
      "Approvals",
      "Recent requests",
      "My Leave Requests",
      "Request leave"
    ],
    "headings": [
      "Leave Portal",
      "Pending",
      "Approved",
      "Approved days",
      "Upcoming holidays",
      "Approvals"
    ],
    "columns": [
      "Period",
      "Type",
      "Submitted",
      "Reason",
      "Reviewed",
      "Reviewer note",
      "Requester",
      "Holiday",
      "Date",
      "Day",
      "Recurring",
      "Notes"
    ],
    "fields": [
      "Request leave",
      "Pending",
      "Approved",
      "Rejected",
      "Cancelled",
      "Category",
      "Requester",
      "Student",
      "Employee",
      "Full day"
    ]
  },
  "/inventory": {
    "kind": "dashboard",
    "list": false,
    "dialog": false,
    "stats": [
      "Inventory items",
      "Total on hand",
      "At or below minimum",
      "Stock movements",
      "Registered assets",
      "Purchase orders",
      "Open purchase orders",
      "Received purchase value"
    ],
    "headings": [
      "Inventory Dashboard",
      "Inventory dashboard filters",
      "Inventory items",
      "Total on hand",
      "At or below minimum",
      "Stock movements"
    ],
    "columns": [],
    "fields": [
      "Comfortable",
      "At minimum",
      "Below minimum",
      "In",
      "Out",
      "Items",
      "Assets",
      "Orders",
      "Stock health",
      "Asset status"
    ]
  },
  "/inventory/statuses": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Inventory Statuses",
      "Tracked records",
      "Status values",
      "Stock alerts",
      "Status overview",
      "No statuses yet"
    ],
    "headings": [
      "Inventory Statuses",
      "Tracked records",
      "Status values",
      "Stock alerts",
      "Status overview",
      "No statuses yet"
    ],
    "columns": [
      "Record",
      "Type",
      "Updated"
    ],
    "fields": [
      "Record type"
    ]
  },
  "/inventory/assets": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Fully depreciated",
      "Asset name",
      "Tag number",
      "Holder",
      "Category",
      "Project",
      "Department",
      "Location"
    ],
    "headings": [
      "Fully depreciated",
      "Asset name",
      "Tag number",
      "Holder",
      "Category",
      "Project"
    ],
    "columns": [
      "Tag",
      "Asset",
      "Holder",
      "Department",
      "Location",
      "Program / Donor",
      "Qty",
      "Category",
      "Cost",
      "Annual depreciation",
      "Accumulated",
      "Book value"
    ],
    "fields": [
      "New asset",
      "Holder",
      "Restore",
      "Delete forever",
      "Copy tag",
      "Download QR code",
      "Transfer history",
      "Delete",
      "Tag",
      "Category"
    ]
  },
  "/inventory/handovers": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Overdue",
      "Total handovers",
      "Project handovers",
      "Employee handovers",
      "Pending approvals",
      "Active assignments",
      "Partially returned",
      "Overdue returns"
    ],
    "headings": [
      "Overdue",
      "Handover Management",
      "Total handovers",
      "Project handovers",
      "Employee handovers",
      "Pending approvals"
    ],
    "columns": [
      "Handover #",
      "Type",
      "Project / Employee",
      "Items",
      "Date",
      "Responsible",
      "Item",
      "Code",
      "Qty",
      "Returned",
      "Damaged",
      "Missing"
    ],
    "fields": [
      "Created",
      "Returned",
      "Assigned quantity",
      "Receiver (default)",
      "Submit for approval",
      "Approve",
      "Reject",
      "Confirm receipt",
      "Return items",
      "Cancel"
    ]
  },
  "/inventory/assets/trash": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Fully depreciated",
      "Asset name",
      "Tag number",
      "Holder",
      "Category",
      "Project",
      "Department",
      "Location"
    ],
    "headings": [
      "Fully depreciated",
      "Asset name",
      "Tag number",
      "Holder",
      "Category",
      "Project"
    ],
    "columns": [
      "Tag",
      "Asset",
      "Holder",
      "Department",
      "Location",
      "Program / Donor",
      "Qty",
      "Category",
      "Cost",
      "Annual depreciation",
      "Accumulated",
      "Book value"
    ],
    "fields": [
      "New asset",
      "Holder",
      "Restore",
      "Delete forever",
      "Copy tag",
      "Download QR code",
      "Transfer history",
      "Delete",
      "Tag",
      "Category"
    ]
  },
  "/inventory/holders": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Asset Holders",
      "First name",
      "Last name",
      "Email",
      "Phone",
      "Province",
      "Location",
      "Address"
    ],
    "headings": [
      "Asset Holders",
      "First name",
      "Last name",
      "Email",
      "Phone",
      "Province"
    ],
    "columns": [
      "First name",
      "Last name",
      "Email",
      "Phone",
      "Province",
      "Location"
    ],
    "fields": [
      "New holder",
      "View assets",
      "First name",
      "Last name",
      "Email",
      "Phone",
      "Province",
      "Location",
      "Address"
    ]
  },
  "/inventory/properties": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Asset Properties",
      "Type",
      "Description",
      "Delete property"
    ],
    "headings": [
      "Asset Properties",
      "Type",
      "Description",
      "Delete property"
    ],
    "columns": [
      "Type",
      "Description"
    ],
    "fields": [
      "New property",
      "Type",
      "Description"
    ]
  },
  "/inventory/projects": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Projects",
      "Title",
      "Donor",
      "Budget",
      "Start",
      "End",
      "Manager",
      "Stakeholder"
    ],
    "headings": [
      "Projects",
      "Title",
      "Donor",
      "Budget",
      "Start",
      "End"
    ],
    "columns": [
      "Project",
      "Donor",
      "Start",
      "End",
      "Budget"
    ],
    "fields": [
      "New project",
      "Donor",
      "Budget",
      "Start",
      "End",
      "Manager",
      "Stakeholder",
      "Description",
      "Objective",
      "Note"
    ]
  },
  "/inventory/asset-id-cards": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Asset ID Cards",
      "Print",
      "Card size & layout",
      "Width (mm)",
      "Height (mm)",
      "Cards per row",
      "Gap (mm)",
      "Page margin (mm)"
    ],
    "headings": [
      "Asset ID Cards",
      "Print",
      "Card size & layout",
      "Width (mm)",
      "Height (mm)",
      "Cards per row"
    ],
    "columns": [
      "Asset",
      "Assigned to",
      "Department",
      "Location"
    ],
    "fields": [
      "1 per row",
      "2 per row",
      "3 per row",
      "4 per row"
    ]
  },
  "/inventory/verification": {
    "kind": "dashboard",
    "list": false,
    "dialog": false,
    "stats": [
      "Asset Verification",
      "Expected assets",
      "Verified assets",
      "Assets found",
      "Assets not found",
      "Wrong location",
      "Unregistered",
      "Pending"
    ],
    "headings": [
      "Asset Verification",
      "Verification dashboard filters",
      "Expected assets",
      "Verified assets",
      "Assets found",
      "Assets not found"
    ],
    "columns": [
      "Branch",
      "Country",
      "Assigned officer",
      "Expected",
      "Verified",
      "Found",
      "Not found",
      "Wrong loc.",
      "Pending",
      "Completion",
      "Session",
      "Last verification"
    ],
    "fields": [
      "Verified",
      "Pending",
      "Completion %",
      "Campaign",
      "Branch"
    ]
  },
  "/inventory/verification/campaigns": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Verification campaigns",
      "Delete campaign"
    ],
    "headings": [
      "Verification campaigns",
      "Delete campaign"
    ],
    "columns": [
      "Campaign",
      "Priority",
      "Window",
      "Branches",
      "Expected",
      "Verified",
      "Completion",
      "Created by"
    ],
    "fields": [
      "Campaign status",
      "Campaign type",
      "Open sessions",
      "Edit campaign",
      "Start campaign",
      "Complete campaign",
      "Delete campaign",
      "New campaign"
    ]
  },
  "/inventory/verification/campaigns/new": {
    "kind": "form",
    "list": false,
    "dialog": false,
    "stats": [
      "Create verification campaign",
      "Campaign details"
    ],
    "headings": [
      "Create verification campaign",
      "Campaign details"
    ],
    "columns": [],
    "fields": []
  },
  "/inventory/verification/sessions": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Verification sessions"
    ],
    "headings": [
      "Verification sessions"
    ],
    "columns": [
      "Session",
      "Branch",
      "Officer",
      "Expected",
      "Verified",
      "Pending",
      "Completion",
      "Open issues",
      "Due"
    ],
    "fields": [
      "Campaign",
      "Session status"
    ]
  },
  "/inventory/verification/workspace": {
    "kind": "page",
    "list": false,
    "dialog": false,
    "stats": [
      "Physical verification workspace",
      "Open sessions"
    ],
    "headings": [
      "Physical verification workspace",
      "Open sessions"
    ],
    "columns": [],
    "fields": []
  },
  "/inventory/verification/discrepancies": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Verification discrepancies"
    ],
    "headings": [
      "Verification discrepancies"
    ],
    "columns": [
      "ID",
      "Asset",
      "Branch",
      "Type",
      "Priority",
      "Reported by",
      "Reported",
      "Reviewer"
    ],
    "fields": [
      "Discrepancy type",
      "Priority"
    ]
  },
  "/inventory/verification/reports": {
    "kind": "report",
    "list": false,
    "dialog": false,
    "stats": [
      "Verification reports",
      "Report filters"
    ],
    "headings": [
      "Verification reports",
      "Report filters"
    ],
    "columns": [],
    "fields": [
      "Branch physical verification",
      "Missing assets",
      "Wrong location",
      "Asset condition",
      "Unregistered assets",
      "Verification history",
      "Campaign",
      "Branch",
      "Country",
      "Department"
    ]
  },
  "/inventory/verification/settings": {
    "kind": "settings",
    "list": false,
    "dialog": false,
    "stats": [
      "Verification rules",
      "Campaign defaults",
      "Default due days",
      "Default priority"
    ],
    "headings": [
      "Verification settings",
      "Verification rules",
      "Campaign defaults",
      "Default due days",
      "Default priority"
    ],
    "columns": [],
    "fields": [
      "Require evidence for discrepancy results"
    ]
  },
  "/inventory/warehouses": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Warehouses"
    ],
    "headings": [
      "Warehouses"
    ],
    "columns": [],
    "fields": []
  },
  "/inventory/stock-in": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Item",
      "Date",
      "Quantity",
      "Invoice number",
      "Employee ID",
      "Holder",
      "Department",
      "Warehouse"
    ],
    "headings": [
      "Item",
      "Date",
      "Quantity",
      "Invoice number",
      "Employee ID",
      "Holder"
    ],
    "columns": [
      "Date",
      "Item",
      "Quantity",
      "Holder",
      "Department",
      "Warehouse"
    ],
    "fields": [
      "Item",
      "Warehouse",
      "Type",
      "Invoice",
      "Quantity",
      "Price",
      "Date",
      "Employee ID",
      "Holder",
      "Department"
    ]
  },
  "/inventory/stock-out": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Item",
      "Date",
      "Quantity",
      "Invoice number",
      "Employee ID",
      "Holder",
      "Department",
      "Warehouse"
    ],
    "headings": [
      "Item",
      "Date",
      "Quantity",
      "Invoice number",
      "Employee ID",
      "Holder"
    ],
    "columns": [
      "Date",
      "Item",
      "Quantity",
      "Holder",
      "Department",
      "Warehouse"
    ],
    "fields": [
      "Item",
      "Warehouse",
      "Type",
      "Invoice",
      "Quantity",
      "Price",
      "Date",
      "Employee ID",
      "Holder",
      "Department"
    ]
  },
  "/inventory/transfers": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Transfers",
      "New transfer",
      "Asset",
      "New holder",
      "New department",
      "New location",
      "New province",
      "Note"
    ],
    "headings": [
      "Transfers",
      "New transfer",
      "Asset",
      "New holder",
      "New department",
      "New location"
    ],
    "columns": [
      "Created at",
      "Asset",
      "Holder",
      "Department",
      "Location",
      "Province"
    ],
    "fields": [
      "New transfer",
      "Asset"
    ]
  },
  "/inventory/adjustments": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Adjustments",
      "Increases",
      "Decreases",
      "Net change",
      "Item",
      "Quantity change",
      "Reason",
      "Date"
    ],
    "headings": [
      "Adjustments",
      "Increases",
      "Decreases",
      "Net change",
      "Item",
      "Quantity change"
    ],
    "columns": [
      "Item",
      "Change",
      "On hand",
      "Reason",
      "Note",
      "Adjusted"
    ],
    "fields": [
      "Physical count",
      "Damage",
      "Loss",
      "Returned to supplier",
      "Data correction",
      "Other",
      "New adjustment",
      "Reason",
      "Item"
    ]
  },
  "/inventory/movements": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Movement Report",
      "Movements",
      "Quantity in",
      "Quantity out",
      "Net change"
    ],
    "headings": [
      "Movement Report",
      "Movements",
      "Quantity in",
      "Quantity out",
      "Net change"
    ],
    "columns": [
      "Date",
      "Type",
      "Item",
      "Quantity",
      "Holder",
      "Department",
      "Warehouse",
      "Invoice"
    ],
    "fields": [
      "Movement type",
      "Stock in",
      "Stock out",
      "Warehouse"
    ]
  },
  "/inventory/suppliers": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Suppliers",
      "Active",
      "Purchase orders",
      "Received value",
      "Supplier name",
      "Contact person",
      "Phone",
      "Email"
    ],
    "headings": [
      "Suppliers",
      "Active",
      "Purchase orders",
      "Received value",
      "Supplier name",
      "Contact person"
    ],
    "columns": [
      "Supplier",
      "Contact",
      "Address",
      "Purchases",
      "Received value",
      "Created at"
    ],
    "fields": [
      "New supplier",
      "Active",
      "Inactive"
    ]
  },
  "/inventory/purchases": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Purchases",
      "Purchase orders",
      "Ordered",
      "Received",
      "Received value",
      "Supplier",
      "Item",
      "Quantity"
    ],
    "headings": [
      "Purchases",
      "Purchase orders",
      "Ordered",
      "Received",
      "Received value",
      "Supplier"
    ],
    "columns": [
      "Purchase",
      "Item",
      "Quantity",
      "Unit price",
      "Total",
      "Dates"
    ],
    "fields": [
      "Draft",
      "Ordered",
      "Received",
      "Cancelled",
      "New purchase",
      "Supplier",
      "Item",
      "Mark received"
    ]
  },
  "/inventory/transactions": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Inventory Transactions"
    ],
    "headings": [
      "Inventory Transactions"
    ],
    "columns": [
      "Date",
      "Item",
      "Quantity",
      "Holder",
      "Department",
      "Warehouse"
    ],
    "fields": [
      "Type",
      "Stock in",
      "Stock out",
      "Item",
      "Warehouse",
      "Invoice",
      "Quantity",
      "Price",
      "Date",
      "Employee ID"
    ]
  },
  "/inventory/overview": {
    "kind": "dashboard",
    "list": false,
    "dialog": false,
    "stats": [
      "Inventory",
      "Inventory items",
      "Total on hand",
      "At or below minimum",
      "Movements (30 days)"
    ],
    "headings": [
      "Inventory",
      "Inventory items",
      "Total on hand",
      "At or below minimum",
      "Movements (30 days)"
    ],
    "columns": [],
    "fields": []
  },
  "/inventory/items": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Inventory Items",
      "Stock cards",
      "Bin card number",
      "Item name",
      "Unit",
      "Quantity",
      "Minimum quantity",
      "Unit price"
    ],
    "headings": [
      "Inventory Items",
      "Stock cards",
      "Bin card number",
      "Item name",
      "Unit",
      "Quantity"
    ],
    "columns": [
      "Bin card number",
      "Item name",
      "Unit",
      "Quantity",
      "Minimum quantity",
      "Unit price",
      "Total price",
      "Description",
      "Image"
    ],
    "fields": [
      "New item",
      "Unit",
      "Quantity level",
      "Low (at or below minimum)",
      "High (above minimum)",
      "Copy bin card",
      "Transactions",
      "Stock card",
      "Image",
      "Bin card"
    ]
  },
  "/inventory/categories": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Categories"
    ],
    "headings": [
      "Categories"
    ],
    "columns": [],
    "fields": []
  },
  "/inventory/units": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Units"
    ],
    "headings": [
      "Units"
    ],
    "columns": [],
    "fields": []
  },
  "/inventory/settings": {
    "kind": "settings",
    "list": false,
    "dialog": false,
    "stats": [
      "Loading",
      "Items",
      "Units",
      "Warehouses",
      "Transactions",
      "Organization",
      "Organization name",
      "Currency"
    ],
    "headings": [
      "Inventory Settings",
      "Loading",
      "Items",
      "Units",
      "Warehouses",
      "Transactions"
    ],
    "columns": [
      "Bin card number",
      "Item name",
      "Unit",
      "Quantity",
      "Minimum quantity",
      "Unit price",
      "Total price",
      "Description",
      "Image"
    ],
    "fields": [
      "Inventory items",
      "Transactions",
      "Units",
      "Warehouses",
      "Stock in",
      "Stock out",
      "Reports"
    ]
  },
  "/inventory/import": {
    "kind": "page",
    "list": false,
    "dialog": false,
    "stats": [
      "Upload Excel",
      "Choose a record type",
      "Record type",
      "Workbook",
      "Excel workbook (.xlsx)",
      "Import result",
      "Imported",
      "Skipped"
    ],
    "headings": [
      "Upload Excel",
      "Choose a record type",
      "Record type",
      "Workbook",
      "Excel workbook (.xlsx)",
      "Import result"
    ],
    "columns": [],
    "fields": [
      "Inventory items",
      "Assets",
      "Suppliers"
    ]
  },
  "/inventory/modified-assets": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Modified Assets"
    ],
    "headings": [
      "Modified Assets"
    ],
    "columns": [
      "Timestamp",
      "Action",
      "Name",
      "Detail",
      "Changed at",
      "Record"
    ],
    "fields": []
  },
  "/inventory/assignments": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Delete record"
    ],
    "headings": [
      "Delete record"
    ],
    "columns": [
      "Created at"
    ],
    "fields": [
      "New record"
    ]
  },
  "/inventory/transfer-requests": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Delete record"
    ],
    "headings": [
      "Delete record"
    ],
    "columns": [
      "Created at"
    ],
    "fields": [
      "New record"
    ]
  },
  "/inventory/handover": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Handover Report",
      "Handovers in range",
      "Total handovers",
      "Assets",
      "Assigned assets",
      "Current custody",
      "Unassigned"
    ],
    "headings": [
      "Handover Report",
      "Handovers in range",
      "Total handovers",
      "Assets",
      "Assigned assets",
      "Current custody"
    ],
    "columns": [
      "Created at",
      "Asset",
      "From",
      "To",
      "From province",
      "To province",
      "Note",
      "Tag",
      "Holder",
      "Department",
      "Location",
      "Province"
    ],
    "fields": [
      "Received by department"
    ]
  },
  "/inventory/exit-clearance": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Delete record"
    ],
    "headings": [
      "Delete record"
    ],
    "columns": [
      "Created at"
    ],
    "fields": [
      "New record"
    ]
  },
  "/inventory/damaged-lost": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Delete record"
    ],
    "headings": [
      "Delete record"
    ],
    "columns": [
      "Created at"
    ],
    "fields": [
      "New record"
    ]
  },
  "/inventory/disposal": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Delete record"
    ],
    "headings": [
      "Delete record"
    ],
    "columns": [
      "Created at"
    ],
    "fields": [
      "New record"
    ]
  },
  "/inventory/project-closure": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Delete record"
    ],
    "headings": [
      "Delete record"
    ],
    "columns": [
      "Created at"
    ],
    "fields": [
      "New record"
    ]
  },
  "/inventory/depreciation": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Depreciation",
      "Not depreciable",
      "Fully depreciated",
      "Depreciating",
      "Assets in view",
      "Total cost",
      "Annual depreciation",
      "Book value"
    ],
    "headings": [
      "Depreciation",
      "Not depreciable",
      "Fully depreciated",
      "Depreciating",
      "Assets in view",
      "Total cost"
    ],
    "columns": [
      "Tag",
      "Asset",
      "Quantity",
      "Cost",
      "Useful life (years)",
      "Salvage value",
      "Method",
      "Annual depreciation",
      "Accumulated",
      "Book value",
      "Life (yrs)",
      "Annual"
    ],
    "fields": [
      "Scope",
      "All depreciable",
      "Still depreciating",
      "Fully depreciated",
      "Every asset"
    ]
  },
  "/inventory/repairs": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Delete record"
    ],
    "headings": [
      "Delete record"
    ],
    "columns": [
      "Created at"
    ],
    "fields": [
      "New record"
    ]
  },
  "/inventory/service-schedules": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Delete record"
    ],
    "headings": [
      "Delete record"
    ],
    "columns": [
      "Created at"
    ],
    "fields": [
      "New record"
    ]
  },
  "/inventory/warranties": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Delete record"
    ],
    "headings": [
      "Delete record"
    ],
    "columns": [
      "Created at"
    ],
    "fields": [
      "New record"
    ]
  },
  "/inventory/vehicles": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Delete record"
    ],
    "headings": [
      "Delete record"
    ],
    "columns": [
      "Created at"
    ],
    "fields": [
      "New record"
    ]
  },
  "/inventory/vehicle-logs": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Delete record"
    ],
    "headings": [
      "Delete record"
    ],
    "columns": [
      "Created at"
    ],
    "fields": [
      "New record"
    ]
  },
  "/inventory/fuel-logs": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Delete record"
    ],
    "headings": [
      "Delete record"
    ],
    "columns": [
      "Created at"
    ],
    "fields": [
      "New record"
    ]
  },
  "/inventory/fleet-reports": {
    "kind": "report",
    "list": true,
    "dialog": false,
    "stats": [
      "Fleet Reports",
      "Vehicles",
      "Active",
      "Distance (km)",
      "Fuel cost"
    ],
    "headings": [
      "Fleet Reports",
      "Vehicles",
      "Active",
      "Distance (km)",
      "Fuel cost"
    ],
    "columns": [
      "Plate",
      "Make / model",
      "Type",
      "Driver",
      "Odometer",
      "Logged distance",
      "Fuel liters",
      "Fuel cost",
      "Distance (km)",
      "Fuel (L)"
    ],
    "fields": [
      "Vehicle status"
    ]
  },
  "/inventory/grn": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Delete record"
    ],
    "headings": [
      "Delete record"
    ],
    "columns": [
      "Created at"
    ],
    "fields": [
      "New record"
    ]
  },
  "/inventory/stock-balances": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Stock Balances",
      "Items in view",
      "Total quantity",
      "Stock value",
      "Low stock"
    ],
    "headings": [
      "Stock Balances",
      "Items in view",
      "Total quantity",
      "Stock value",
      "Low stock"
    ],
    "columns": [
      "Bin card",
      "Item",
      "Unit",
      "On hand",
      "Minimum",
      "Unit price",
      "Balance value",
      "Level"
    ],
    "fields": [
      "Quantity level",
      "Below minimum",
      "At minimum",
      "Above minimum"
    ]
  },
  "/inventory/stock-cards": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Stock Cards",
      "Print selected",
      "Inventory items",
      "Selected cards",
      "Movements shown",
      "Choose items",
      "Print card",
      "Print"
    ],
    "headings": [
      "Stock Cards",
      "Print selected",
      "Inventory items",
      "Selected cards",
      "Movements shown",
      "Choose items"
    ],
    "columns": [
      "Item",
      "On hand",
      "Movements"
    ],
    "fields": []
  },
  "/inventory/scans": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Delete record"
    ],
    "headings": [
      "Delete record"
    ],
    "columns": [
      "Created at"
    ],
    "fields": [
      "New record"
    ]
  },
  "/inventory/qr-printing": {
    "kind": "page",
    "list": false,
    "dialog": false,
    "stats": [
      "QR Tag Printing",
      "Filter labels"
    ],
    "headings": [
      "QR Tag Printing",
      "Filter labels"
    ],
    "columns": [],
    "fields": []
  },
  "/inventory/monthly-reports": {
    "kind": "report",
    "list": false,
    "dialog": false,
    "stats": [
      "Monthly Reports",
      "Month",
      "Stock in (qty)",
      "Stock out (qty)",
      "Net change",
      "Purchase value",
      "Download the month",
      "Month summary"
    ],
    "headings": [
      "Monthly Reports",
      "Month",
      "Stock in (qty)",
      "Stock out (qty)",
      "Net change",
      "Purchase value"
    ],
    "columns": [
      "Date",
      "Type",
      "Item",
      "Quantity",
      "Holder",
      "Warehouse",
      "GRN",
      "Qty",
      "Reference",
      "Supplier",
      "Total",
      "Ordered"
    ],
    "fields": []
  },
  "/inventory/ims-holders": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Delete record"
    ],
    "headings": [
      "Delete record"
    ],
    "columns": [
      "Created at"
    ],
    "fields": [
      "New record"
    ]
  },
  "/inventory/duty-stations": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Delete record"
    ],
    "headings": [
      "Delete record"
    ],
    "columns": [
      "Created at"
    ],
    "fields": [
      "New record"
    ]
  },
  "/inventory/documents": {
    "kind": "list",
    "list": true,
    "dialog": true,
    "stats": [
      "Delete record"
    ],
    "headings": [
      "Delete record"
    ],
    "columns": [
      "Created at"
    ],
    "fields": [
      "New record"
    ]
  },
  "/inventory/modified-projects": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Modified Projects"
    ],
    "headings": [
      "Modified Projects"
    ],
    "columns": [
      "Timestamp",
      "Action",
      "Name",
      "Detail",
      "Changed at",
      "Record"
    ],
    "fields": []
  },
  "/inventory/modified-holders": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Modified Asset Holders"
    ],
    "headings": [
      "Modified Asset Holders"
    ],
    "columns": [
      "Timestamp",
      "Action",
      "Name",
      "Detail",
      "Changed at",
      "Record"
    ],
    "fields": []
  },
  "/inventory/modified-settings": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [],
    "headings": [
      "Modified Inventory Settings"
    ],
    "columns": [
      "Timestamp",
      "Action",
      "Name",
      "Detail",
      "Changed at",
      "Record"
    ],
    "fields": []
  },
  "/inventory/security": {
    "kind": "page",
    "list": false,
    "dialog": false,
    "stats": [
      "Two-factor Security",
      "Policy",
      "Require two-factor authentication",
      "Confirm before deleting records",
      "Session timeout (minutes)",
      "Backup reminder (days)"
    ],
    "headings": [
      "Two-factor Security",
      "Policy",
      "Require two-factor authentication",
      "Confirm before deleting records",
      "Session timeout (minutes)",
      "Backup reminder (days)"
    ],
    "columns": [],
    "fields": [
      "Enabled",
      "Disabled"
    ]
  },
  "/inventory/backups": {
    "kind": "list",
    "list": true,
    "dialog": false,
    "stats": [
      "Database and storage backups",
      "Approved tables",
      "Storage buckets",
      "Queued jobs",
      "Backup job history",
      "Backups",
      "Total size",
      "Latest"
    ],
    "headings": [
      "Database and storage backups",
      "Approved tables",
      "Storage buckets",
      "Queued jobs",
      "Backup job history",
      "Backups"
    ],
    "columns": [
      "Backup file",
      "Type",
      "Size",
      "Created at"
    ],
    "fields": [
      "Download"
    ]
  },
  "/inventory/release-notes": {
    "kind": "page",
    "list": false,
    "dialog": false,
    "stats": [
      "Release Notes",
      "Inventory module releases",
      "About this page"
    ],
    "headings": [
      "Release Notes",
      "Inventory module releases",
      "About this page"
    ],
    "columns": [],
    "fields": []
  },
  "/employee/announcements": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Announcements",
      "Published",
      "Pinned",
      "Urgent",
      "This month",
      "Notice board",
      "pinned",
      "New announcement"
    ],
    "headings": [
      "Announcements",
      "Announcements",
      "Notice board",
      "New announcement",
      "Settings",
      "Appearance"
    ],
    "columns": [],
    "fields": [
      "Published",
      "Pinned",
      "Urgent",
      "This month",
      "pinned",
      "Title",
      "Message",
      "Type"
    ]
  },
  "/employee/attendance": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Employee Portal",
      "Attendance",
      "Leave taken",
      "Pending leave",
      "Net pay",
      "Tasks",
      "Weekly slots",
      "Attendance overview"
    ],
    "headings": [
      "My Attendance",
      "Employee Portal",
      "Attendance overview",
      "Today",
      "Leave requests",
      "Payroll summary"
    ],
    "columns": [
      "Date",
      "Status",
      "Check in",
      "Check out",
      "Late (min)",
      "Remarks",
      "Type",
      "From",
      "To",
      "Reason",
      "Reviewed",
      "Reviewer note"
    ],
    "fields": [
      "Attendance",
      "Leave taken",
      "Pending leave",
      "Net pay",
      "Tasks",
      "Weekly slots",
      "Employee code",
      "Full name"
    ]
  },
  "/employee/check-in": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Check In / Check Out",
      "Present days",
      "Late days",
      "Absent days",
      "Attendance",
      "Recent attendance",
      "Working Hours",
      "Total hours"
    ],
    "headings": [
      "Check In / Out",
      "Check In / Check Out",
      "Recent attendance",
      "Working Hours",
      "Daily hours",
      "Holidays"
    ],
    "columns": [
      "Date",
      "Check in",
      "Check out",
      "Worked",
      "Overtime",
      "Status",
      "Request",
      "Category",
      "Priority",
      "Submitted",
      "Resolved"
    ],
    "fields": [
      "Present days",
      "Late days",
      "Absent days",
      "Attendance",
      "Total hours",
      "Average day",
      "Longest day",
      "Days recorded"
    ]
  },
  "/employee/document-requests": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Document Requests",
      "Requests",
      "Pending",
      "Approved",
      "Issued",
      "My requests",
      "Request a document",
      "Document"
    ],
    "headings": [
      "Document Requests",
      "Document Requests",
      "My requests",
      "Request a document"
    ],
    "columns": [
      "Document",
      "Requested",
      "Status",
      "Approved",
      "Issued",
      "HR note"
    ],
    "fields": [
      "Requests",
      "Pending",
      "Approved",
      "Issued",
      "Document",
      "Purpose"
    ]
  },
  "/employee/documents": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Employee Portal",
      "Attendance",
      "Leave taken",
      "Pending leave",
      "Net pay",
      "Tasks",
      "Weekly slots",
      "Attendance overview"
    ],
    "headings": [
      "Employment Documents",
      "Employee Portal",
      "Attendance overview",
      "Today",
      "Leave requests",
      "Payroll summary"
    ],
    "columns": [
      "Date",
      "Status",
      "Check in",
      "Check out",
      "Late (min)",
      "Remarks",
      "Type",
      "From",
      "To",
      "Reason",
      "Reviewed",
      "Reviewer note"
    ],
    "fields": [
      "Attendance",
      "Leave taken",
      "Pending leave",
      "Net pay",
      "Tasks",
      "Weekly slots",
      "Employee code",
      "Full name"
    ]
  },
  "/employee/expenses": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Employee Portal",
      "Attendance",
      "Leave taken",
      "Pending leave",
      "Net pay",
      "Tasks",
      "Weekly slots",
      "Attendance overview"
    ],
    "headings": [
      "Expense Claims",
      "Employee Portal",
      "Attendance overview",
      "Today",
      "Leave requests",
      "Payroll summary"
    ],
    "columns": [
      "Date",
      "Status",
      "Check in",
      "Check out",
      "Late (min)",
      "Remarks",
      "Type",
      "From",
      "To",
      "Reason",
      "Reviewed",
      "Reviewer note"
    ],
    "fields": [
      "Attendance",
      "Leave taken",
      "Pending leave",
      "Net pay",
      "Tasks",
      "Weekly slots",
      "Employee code",
      "Full name"
    ]
  },
  "/employee/holidays": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Check In / Check Out",
      "Present days",
      "Late days",
      "Absent days",
      "Attendance",
      "Recent attendance",
      "Working Hours",
      "Total hours"
    ],
    "headings": [
      "Holidays",
      "Check In / Check Out",
      "Recent attendance",
      "Working Hours",
      "Daily hours",
      "Holidays"
    ],
    "columns": [
      "Date",
      "Check in",
      "Check out",
      "Worked",
      "Overtime",
      "Status",
      "Request",
      "Category",
      "Priority",
      "Submitted",
      "Resolved"
    ],
    "fields": [
      "Present days",
      "Late days",
      "Absent days",
      "Attendance",
      "Total hours",
      "Average day",
      "Longest day",
      "Days recorded"
    ]
  },
  "/employee/hours": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Check In / Check Out",
      "Present days",
      "Late days",
      "Absent days",
      "Attendance",
      "Recent attendance",
      "Working Hours",
      "Total hours"
    ],
    "headings": [
      "Working Hours",
      "Check In / Check Out",
      "Recent attendance",
      "Working Hours",
      "Daily hours",
      "Holidays"
    ],
    "columns": [
      "Date",
      "Check in",
      "Check out",
      "Worked",
      "Overtime",
      "Status",
      "Request",
      "Category",
      "Priority",
      "Submitted",
      "Resolved"
    ],
    "fields": [
      "Present days",
      "Late days",
      "Absent days",
      "Attendance",
      "Total hours",
      "Average day",
      "Longest day",
      "Days recorded"
    ]
  },
  "/employee/leaves": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Employee Portal",
      "Attendance",
      "Leave taken",
      "Pending leave",
      "Net pay",
      "Tasks",
      "Weekly slots",
      "Attendance overview"
    ],
    "headings": [
      "Leave Requests",
      "Employee Portal",
      "Attendance overview",
      "Today",
      "Leave requests",
      "Payroll summary"
    ],
    "columns": [
      "Date",
      "Status",
      "Check in",
      "Check out",
      "Late (min)",
      "Remarks",
      "Type",
      "From",
      "To",
      "Reason",
      "Reviewed",
      "Reviewer note"
    ],
    "fields": [
      "Attendance",
      "Leave taken",
      "Pending leave",
      "Net pay",
      "Tasks",
      "Weekly slots",
      "Employee code",
      "Full name"
    ]
  },
  "/employee/payslips": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Employee Portal",
      "Attendance",
      "Leave taken",
      "Pending leave",
      "Net pay",
      "Tasks",
      "Weekly slots",
      "Attendance overview"
    ],
    "headings": [
      "Payslips",
      "Employee Portal",
      "Attendance overview",
      "Today",
      "Leave requests",
      "Payroll summary"
    ],
    "columns": [
      "Date",
      "Status",
      "Check in",
      "Check out",
      "Late (min)",
      "Remarks",
      "Type",
      "From",
      "To",
      "Reason",
      "Reviewed",
      "Reviewer note"
    ],
    "fields": [
      "Attendance",
      "Leave taken",
      "Pending leave",
      "Net pay",
      "Tasks",
      "Weekly slots",
      "Employee code",
      "Full name"
    ]
  },
  "/employee/performance": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Employee Portal",
      "Attendance",
      "Leave taken",
      "Pending leave",
      "Net pay",
      "Tasks",
      "Weekly slots",
      "Attendance overview"
    ],
    "headings": [
      "Performance",
      "Employee Portal",
      "Attendance overview",
      "Today",
      "Leave requests",
      "Payroll summary"
    ],
    "columns": [
      "Date",
      "Status",
      "Check in",
      "Check out",
      "Late (min)",
      "Remarks",
      "Type",
      "From",
      "To",
      "Reason",
      "Reviewed",
      "Reviewer note"
    ],
    "fields": [
      "Attendance",
      "Leave taken",
      "Pending leave",
      "Net pay",
      "Tasks",
      "Weekly slots",
      "Employee code",
      "Full name"
    ]
  },
  "/employee/profile": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Employee Portal",
      "Attendance",
      "Leave taken",
      "Pending leave",
      "Net pay",
      "Tasks",
      "Weekly slots",
      "Attendance overview"
    ],
    "headings": [
      "Employment Profile",
      "Employee Portal",
      "Attendance overview",
      "Today",
      "Leave requests",
      "Payroll summary"
    ],
    "columns": [
      "Date",
      "Status",
      "Check in",
      "Check out",
      "Late (min)",
      "Remarks",
      "Type",
      "From",
      "To",
      "Reason",
      "Reviewed",
      "Reviewer note"
    ],
    "fields": [
      "Attendance",
      "Leave taken",
      "Pending leave",
      "Net pay",
      "Tasks",
      "Weekly slots",
      "Employee code",
      "Full name"
    ]
  },
  "/employee/requests": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Check In / Check Out",
      "Present days",
      "Late days",
      "Absent days",
      "Attendance",
      "Recent attendance",
      "Working Hours",
      "Total hours"
    ],
    "headings": [
      "HR Requests",
      "Check In / Check Out",
      "Recent attendance",
      "Working Hours",
      "Daily hours",
      "Holidays"
    ],
    "columns": [
      "Date",
      "Check in",
      "Check out",
      "Worked",
      "Overtime",
      "Status",
      "Request",
      "Category",
      "Priority",
      "Submitted",
      "Resolved"
    ],
    "fields": [
      "Present days",
      "Late days",
      "Absent days",
      "Attendance",
      "Total hours",
      "Average day",
      "Longest day",
      "Days recorded"
    ]
  },
  "/employee/schedule": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Check In / Check Out",
      "Present days",
      "Late days",
      "Absent days",
      "Attendance",
      "Recent attendance",
      "Working Hours",
      "Total hours"
    ],
    "headings": [
      "My Schedule",
      "Check In / Check Out",
      "Recent attendance",
      "Working Hours",
      "Daily hours",
      "Holidays"
    ],
    "columns": [
      "Date",
      "Check in",
      "Check out",
      "Worked",
      "Overtime",
      "Status",
      "Request",
      "Category",
      "Priority",
      "Submitted",
      "Resolved"
    ],
    "fields": [
      "Present days",
      "Late days",
      "Absent days",
      "Attendance",
      "Total hours",
      "Average day",
      "Longest day",
      "Days recorded"
    ]
  },
  "/employee/settings": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Published",
      "Pinned",
      "Urgent",
      "This month",
      "Notice board",
      "pinned",
      "New announcement",
      "Title"
    ],
    "headings": [
      "Settings",
      "Notice board",
      "New announcement",
      "Settings",
      "Appearance",
      "Language"
    ],
    "columns": [],
    "fields": [
      "Published",
      "Pinned",
      "Urgent",
      "This month",
      "pinned",
      "Title",
      "Message",
      "Type"
    ]
  },
  "/employee/shifts": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Check In / Check Out",
      "Present days",
      "Late days",
      "Absent days",
      "Attendance",
      "Recent attendance",
      "Working Hours",
      "Total hours"
    ],
    "headings": [
      "My Shift",
      "Check In / Check Out",
      "Recent attendance",
      "Working Hours",
      "Daily hours",
      "Holidays"
    ],
    "columns": [
      "Date",
      "Check in",
      "Check out",
      "Worked",
      "Overtime",
      "Status",
      "Request",
      "Category",
      "Priority",
      "Submitted",
      "Resolved"
    ],
    "fields": [
      "Present days",
      "Late days",
      "Absent days",
      "Attendance",
      "Total hours",
      "Average day",
      "Longest day",
      "Days recorded"
    ]
  },
  "/employee/tasks": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Employee Portal",
      "Attendance",
      "Leave taken",
      "Pending leave",
      "Net pay",
      "Tasks",
      "Weekly slots",
      "Attendance overview"
    ],
    "headings": [
      "Tasks & Schedule",
      "Employee Portal",
      "Attendance overview",
      "Today",
      "Leave requests",
      "Payroll summary"
    ],
    "columns": [
      "Date",
      "Status",
      "Check in",
      "Check out",
      "Late (min)",
      "Remarks",
      "Type",
      "From",
      "To",
      "Reason",
      "Reviewed",
      "Reviewer note"
    ],
    "fields": [
      "Attendance",
      "Leave taken",
      "Pending leave",
      "Net pay",
      "Tasks",
      "Weekly slots",
      "Employee code",
      "Full name"
    ]
  },
  "/guardian/announcements": {
    "kind": "portal",
    "list": false,
    "dialog": false,
    "stats": [
      "Guardian Portal",
      "Children",
      "Average attendance",
      "Outstanding fees",
      "Average grade",
      "School announcements",
      "My Children",
      "Linked students"
    ],
    "headings": [
      "Guardian Announcements",
      "Guardian Portal",
      "School announcements",
      "My Children",
      "Linked students",
      "Attendance"
    ],
    "columns": [
      "Child",
      "Class / program",
      "Status",
      "Attendance",
      "Avg grade",
      "Outstanding",
      "Enrolled",
      "Date",
      "Check in",
      "Check out",
      "Late",
      "Subject"
    ],
    "fields": [
      "Children",
      "Average attendance",
      "Outstanding fees",
      "Average grade",
      "Total outstanding",
      "Overdue",
      "Paid to date",
      "Invoices"
    ]
  },
  "/guardian/assistant": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [],
    "headings": [],
    "columns": [],
    "fields": []
  },
  "/guardian/attendance": {
    "kind": "portal",
    "list": false,
    "dialog": false,
    "stats": [
      "Guardian Portal",
      "Children",
      "Average attendance",
      "Outstanding fees",
      "Average grade",
      "School announcements",
      "My Children",
      "Linked students"
    ],
    "headings": [
      "Children Attendance",
      "Guardian Portal",
      "School announcements",
      "My Children",
      "Linked students",
      "Attendance"
    ],
    "columns": [
      "Child",
      "Class / program",
      "Status",
      "Attendance",
      "Avg grade",
      "Outstanding",
      "Enrolled",
      "Date",
      "Check in",
      "Check out",
      "Late",
      "Subject"
    ],
    "fields": [
      "Children",
      "Average attendance",
      "Outstanding fees",
      "Average grade",
      "Total outstanding",
      "Overdue",
      "Paid to date",
      "Invoices"
    ]
  },
  "/guardian/children": {
    "kind": "portal",
    "list": false,
    "dialog": false,
    "stats": [
      "Guardian Portal",
      "Children",
      "Average attendance",
      "Outstanding fees",
      "Average grade",
      "School announcements",
      "My Children",
      "Linked students"
    ],
    "headings": [
      "My Children",
      "Guardian Portal",
      "School announcements",
      "My Children",
      "Linked students",
      "Attendance"
    ],
    "columns": [
      "Child",
      "Class / program",
      "Status",
      "Attendance",
      "Avg grade",
      "Outstanding",
      "Enrolled",
      "Date",
      "Check in",
      "Check out",
      "Late",
      "Subject"
    ],
    "fields": [
      "Children",
      "Average attendance",
      "Outstanding fees",
      "Average grade",
      "Total outstanding",
      "Overdue",
      "Paid to date",
      "Invoices"
    ]
  },
  "/guardian/finance": {
    "kind": "portal",
    "list": false,
    "dialog": false,
    "stats": [
      "Guardian Portal",
      "Children",
      "Average attendance",
      "Outstanding fees",
      "Average grade",
      "School announcements",
      "My Children",
      "Linked students"
    ],
    "headings": [
      "Fees & Invoices",
      "Guardian Portal",
      "School announcements",
      "My Children",
      "Linked students",
      "Attendance"
    ],
    "columns": [
      "Child",
      "Class / program",
      "Status",
      "Attendance",
      "Avg grade",
      "Outstanding",
      "Enrolled",
      "Date",
      "Check in",
      "Check out",
      "Late",
      "Subject"
    ],
    "fields": [
      "Children",
      "Average attendance",
      "Outstanding fees",
      "Average grade",
      "Total outstanding",
      "Overdue",
      "Paid to date",
      "Invoices"
    ]
  },
  "/guardian/profile": {
    "kind": "portal",
    "list": false,
    "dialog": false,
    "stats": [
      "Guardian Portal",
      "Children",
      "Average attendance",
      "Outstanding fees",
      "Average grade",
      "School announcements",
      "My Children",
      "Linked students"
    ],
    "headings": [
      "Guardian Profile",
      "Guardian Portal",
      "School announcements",
      "My Children",
      "Linked students",
      "Attendance"
    ],
    "columns": [
      "Child",
      "Class / program",
      "Status",
      "Attendance",
      "Avg grade",
      "Outstanding",
      "Enrolled",
      "Date",
      "Check in",
      "Check out",
      "Late",
      "Subject"
    ],
    "fields": [
      "Children",
      "Average attendance",
      "Outstanding fees",
      "Average grade",
      "Total outstanding",
      "Overdue",
      "Paid to date",
      "Invoices"
    ]
  },
  "/guardian/results": {
    "kind": "portal",
    "list": false,
    "dialog": false,
    "stats": [
      "Guardian Portal",
      "Children",
      "Average attendance",
      "Outstanding fees",
      "Average grade",
      "School announcements",
      "My Children",
      "Linked students"
    ],
    "headings": [
      "Children Results",
      "Guardian Portal",
      "School announcements",
      "My Children",
      "Linked students",
      "Attendance"
    ],
    "columns": [
      "Child",
      "Class / program",
      "Status",
      "Attendance",
      "Avg grade",
      "Outstanding",
      "Enrolled",
      "Date",
      "Check in",
      "Check out",
      "Late",
      "Subject"
    ],
    "fields": [
      "Children",
      "Average attendance",
      "Outstanding fees",
      "Average grade",
      "Total outstanding",
      "Overdue",
      "Paid to date",
      "Invoices"
    ]
  },
  "/leave/approvals": {
    "kind": "portal",
    "list": true,
    "dialog": true,
    "stats": [
      "Leave Portal",
      "Pending",
      "Approved",
      "Approved days",
      "Upcoming holidays",
      "Approvals",
      "Recent requests",
      "My Leave Requests"
    ],
    "headings": [
      "Leave Approvals",
      "Leave Portal",
      "Approvals",
      "Recent requests",
      "Upcoming holidays",
      "My Leave Requests"
    ],
    "columns": [
      "Period",
      "Type",
      "Status",
      "Submitted",
      "Reason",
      "Reviewed",
      "Reviewer note",
      "Requester",
      "Actions",
      "Holiday",
      "Date",
      "Day"
    ],
    "fields": [
      "Pending",
      "Approved",
      "Approved days",
      "Upcoming holidays",
      "Leave category",
      "From",
      "To",
      "Reason"
    ]
  },
  "/leave/holidays": {
    "kind": "portal",
    "list": true,
    "dialog": true,
    "stats": [
      "Leave Portal",
      "Pending",
      "Approved",
      "Approved days",
      "Upcoming holidays",
      "Approvals",
      "Recent requests",
      "My Leave Requests"
    ],
    "headings": [
      "Holidays",
      "Leave Portal",
      "Approvals",
      "Recent requests",
      "Upcoming holidays",
      "My Leave Requests"
    ],
    "columns": [
      "Period",
      "Type",
      "Status",
      "Submitted",
      "Reason",
      "Reviewed",
      "Reviewer note",
      "Requester",
      "Actions",
      "Holiday",
      "Date",
      "Day"
    ],
    "fields": [
      "Pending",
      "Approved",
      "Approved days",
      "Upcoming holidays",
      "Leave category",
      "From",
      "To",
      "Reason"
    ]
  },
  "/leave/requests": {
    "kind": "portal",
    "list": true,
    "dialog": true,
    "stats": [
      "Leave Portal",
      "Pending",
      "Approved",
      "Approved days",
      "Upcoming holidays",
      "Approvals",
      "Recent requests",
      "My Leave Requests"
    ],
    "headings": [
      "My Leave Requests",
      "Leave Portal",
      "Approvals",
      "Recent requests",
      "Upcoming holidays",
      "My Leave Requests"
    ],
    "columns": [
      "Period",
      "Type",
      "Status",
      "Submitted",
      "Reason",
      "Reviewed",
      "Reviewer note",
      "Requester",
      "Actions",
      "Holiday",
      "Date",
      "Day"
    ],
    "fields": [
      "Pending",
      "Approved",
      "Approved days",
      "Upcoming holidays",
      "Leave category",
      "From",
      "To",
      "Reason"
    ]
  },
  "/leave/settings": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Published",
      "Pinned",
      "Urgent",
      "This month",
      "Notice board",
      "pinned",
      "New announcement",
      "Title"
    ],
    "headings": [
      "Leave Portal Settings",
      "Notice board",
      "New announcement",
      "Settings",
      "Appearance",
      "Language"
    ],
    "columns": [],
    "fields": [
      "Published",
      "Pinned",
      "Urgent",
      "This month",
      "pinned",
      "Title",
      "Message",
      "Type"
    ]
  },
  "/student/academics": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Student Portal",
      "Courses",
      "Attendance",
      "Upcoming exams",
      "Assignments",
      "Outstanding",
      "Latest grade",
      "Today"
    ],
    "headings": [
      "My Academics",
      "Student Portal",
      "Today",
      "Attendance overview",
      "Fee summary",
      "Upcoming examinations"
    ],
    "columns": [
      "Date",
      "Status",
      "Check in",
      "Check out",
      "Late (min)",
      "Remarks",
      "Assignment",
      "Due date",
      "Max marks",
      "Submission",
      "Marks",
      "Feedback"
    ],
    "fields": [
      "Courses",
      "Attendance",
      "Upcoming exams",
      "Assignments",
      "Outstanding",
      "Latest grade",
      "pending",
      "Email"
    ]
  },
  "/student/announcements": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Announcements",
      "Published",
      "Pinned",
      "Urgent",
      "This month",
      "Notice board",
      "pinned",
      "New announcement"
    ],
    "headings": [
      "Announcements",
      "Announcements",
      "Notice board",
      "New announcement",
      "Settings",
      "Appearance"
    ],
    "columns": [],
    "fields": [
      "Published",
      "Pinned",
      "Urgent",
      "This month",
      "pinned",
      "Title",
      "Message",
      "Type"
    ]
  },
  "/student/assignments": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Student Portal",
      "Courses",
      "Attendance",
      "Upcoming exams",
      "Assignments",
      "Outstanding",
      "Latest grade",
      "Today"
    ],
    "headings": [
      "My Assignments",
      "Student Portal",
      "Today",
      "Attendance overview",
      "Fee summary",
      "Upcoming examinations"
    ],
    "columns": [
      "Date",
      "Status",
      "Check in",
      "Check out",
      "Late (min)",
      "Remarks",
      "Assignment",
      "Due date",
      "Max marks",
      "Submission",
      "Marks",
      "Feedback"
    ],
    "fields": [
      "Courses",
      "Attendance",
      "Upcoming exams",
      "Assignments",
      "Outstanding",
      "Latest grade",
      "pending",
      "Email"
    ]
  },
  "/student/assistant": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [],
    "headings": [],
    "columns": [],
    "fields": []
  },
  "/student/attendance": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Student Portal",
      "Courses",
      "Attendance",
      "Upcoming exams",
      "Assignments",
      "Outstanding",
      "Latest grade",
      "Today"
    ],
    "headings": [
      "My Attendance",
      "Student Portal",
      "Today",
      "Attendance overview",
      "Fee summary",
      "Upcoming examinations"
    ],
    "columns": [
      "Date",
      "Status",
      "Check in",
      "Check out",
      "Late (min)",
      "Remarks",
      "Assignment",
      "Due date",
      "Max marks",
      "Submission",
      "Marks",
      "Feedback"
    ],
    "fields": [
      "Courses",
      "Attendance",
      "Upcoming exams",
      "Assignments",
      "Outstanding",
      "Latest grade",
      "pending",
      "Email"
    ]
  },
  "/student/calendar": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "My Submissions",
      "Submitted",
      "Graded",
      "Awaiting review",
      "Assignments",
      "Submission history",
      "Grades & Marks",
      "Average"
    ],
    "headings": [
      "My Calendar",
      "My Submissions",
      "Submission history",
      "Grades & Marks",
      "Results",
      "Examination schedule"
    ],
    "columns": [
      "Assignment",
      "Submitted",
      "Due",
      "Status",
      "Marks",
      "Teacher feedback",
      "Examination",
      "Subject",
      "Score",
      "Percentage",
      "Grade",
      "Graded"
    ],
    "fields": [
      "Submitted",
      "Graded",
      "Awaiting review",
      "Assignments",
      "Average",
      "Results",
      "Passed",
      "Exams"
    ]
  },
  "/student/certificates": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Student Portal",
      "Courses",
      "Attendance",
      "Upcoming exams",
      "Assignments",
      "Outstanding",
      "Latest grade",
      "Today"
    ],
    "headings": [
      "Certificates",
      "Student Portal",
      "Today",
      "Attendance overview",
      "Fee summary",
      "Upcoming examinations"
    ],
    "columns": [
      "Date",
      "Status",
      "Check in",
      "Check out",
      "Late (min)",
      "Remarks",
      "Assignment",
      "Due date",
      "Max marks",
      "Submission",
      "Marks",
      "Feedback"
    ],
    "fields": [
      "Courses",
      "Attendance",
      "Upcoming exams",
      "Assignments",
      "Outstanding",
      "Latest grade",
      "pending",
      "Email"
    ]
  },
  "/student/documents": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Student Portal",
      "Courses",
      "Attendance",
      "Upcoming exams",
      "Assignments",
      "Outstanding",
      "Latest grade",
      "Today"
    ],
    "headings": [
      "My Documents",
      "Student Portal",
      "Today",
      "Attendance overview",
      "Fee summary",
      "Upcoming examinations"
    ],
    "columns": [
      "Date",
      "Status",
      "Check in",
      "Check out",
      "Late (min)",
      "Remarks",
      "Assignment",
      "Due date",
      "Max marks",
      "Submission",
      "Marks",
      "Feedback"
    ],
    "fields": [
      "Courses",
      "Attendance",
      "Upcoming exams",
      "Assignments",
      "Outstanding",
      "Latest grade",
      "pending",
      "Email"
    ]
  },
  "/student/enrollment": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Student Portal",
      "Courses",
      "Attendance",
      "Upcoming exams",
      "Assignments",
      "Outstanding",
      "Latest grade",
      "Today"
    ],
    "headings": [
      "My Enrollment",
      "Student Portal",
      "Today",
      "Attendance overview",
      "Fee summary",
      "Upcoming examinations"
    ],
    "columns": [
      "Date",
      "Status",
      "Check in",
      "Check out",
      "Late (min)",
      "Remarks",
      "Assignment",
      "Due date",
      "Max marks",
      "Submission",
      "Marks",
      "Feedback"
    ],
    "fields": [
      "Courses",
      "Attendance",
      "Upcoming exams",
      "Assignments",
      "Outstanding",
      "Latest grade",
      "pending",
      "Email"
    ]
  },
  "/student/exams": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Student Portal",
      "Courses",
      "Attendance",
      "Upcoming exams",
      "Assignments",
      "Outstanding",
      "Latest grade",
      "Today"
    ],
    "headings": [
      "Exams & Results",
      "Student Portal",
      "Today",
      "Attendance overview",
      "Fee summary",
      "Upcoming examinations"
    ],
    "columns": [
      "Date",
      "Status",
      "Check in",
      "Check out",
      "Late (min)",
      "Remarks",
      "Assignment",
      "Due date",
      "Max marks",
      "Submission",
      "Marks",
      "Feedback"
    ],
    "fields": [
      "Courses",
      "Attendance",
      "Upcoming exams",
      "Assignments",
      "Outstanding",
      "Latest grade",
      "pending",
      "Email"
    ]
  },
  "/student/fee-structure": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "My Submissions",
      "Submitted",
      "Graded",
      "Awaiting review",
      "Assignments",
      "Submission history",
      "Grades & Marks",
      "Average"
    ],
    "headings": [
      "Fee Structure",
      "My Submissions",
      "Submission history",
      "Grades & Marks",
      "Results",
      "Examination schedule"
    ],
    "columns": [
      "Assignment",
      "Submitted",
      "Due",
      "Status",
      "Marks",
      "Teacher feedback",
      "Examination",
      "Subject",
      "Score",
      "Percentage",
      "Grade",
      "Graded"
    ],
    "fields": [
      "Submitted",
      "Graded",
      "Awaiting review",
      "Assignments",
      "Average",
      "Results",
      "Passed",
      "Exams"
    ]
  },
  "/student/feedback": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Leave Requests",
      "Requests",
      "Pending",
      "Approved",
      "Rejected",
      "My leave history",
      "Request leave",
      "From"
    ],
    "headings": [
      "Feedback",
      "Leave Requests",
      "My leave history",
      "Request leave",
      "Academic Progress",
      "Subject performance"
    ],
    "columns": [
      "Leave period",
      "Type",
      "Reason",
      "Status",
      "Approved",
      "Office note",
      "Examination",
      "Date",
      "Score",
      "Grade",
      "Comments",
      "Subject"
    ],
    "fields": [
      "Requests",
      "Pending",
      "Approved",
      "Rejected",
      "From",
      "To",
      "Reason",
      "Overall average"
    ]
  },
  "/student/finance": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Student Portal",
      "Courses",
      "Attendance",
      "Upcoming exams",
      "Assignments",
      "Outstanding",
      "Latest grade",
      "Today"
    ],
    "headings": [
      "Fees & Invoices",
      "Student Portal",
      "Today",
      "Attendance overview",
      "Fee summary",
      "Upcoming examinations"
    ],
    "columns": [
      "Date",
      "Status",
      "Check in",
      "Check out",
      "Late (min)",
      "Remarks",
      "Assignment",
      "Due date",
      "Max marks",
      "Submission",
      "Marks",
      "Feedback"
    ],
    "fields": [
      "Courses",
      "Attendance",
      "Upcoming exams",
      "Assignments",
      "Outstanding",
      "Latest grade",
      "pending",
      "Email"
    ]
  },
  "/student/invoices": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "My Submissions",
      "Submitted",
      "Graded",
      "Awaiting review",
      "Assignments",
      "Submission history",
      "Grades & Marks",
      "Average"
    ],
    "headings": [
      "My Invoices",
      "My Submissions",
      "Submission history",
      "Grades & Marks",
      "Results",
      "Examination schedule"
    ],
    "columns": [
      "Assignment",
      "Submitted",
      "Due",
      "Status",
      "Marks",
      "Teacher feedback",
      "Examination",
      "Subject",
      "Score",
      "Percentage",
      "Grade",
      "Graded"
    ],
    "fields": [
      "Submitted",
      "Graded",
      "Awaiting review",
      "Assignments",
      "Average",
      "Results",
      "Passed",
      "Exams"
    ]
  },
  "/student/leaves": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Leave Requests",
      "Requests",
      "Pending",
      "Approved",
      "Rejected",
      "My leave history",
      "Request leave",
      "From"
    ],
    "headings": [
      "Leave Requests",
      "Leave Requests",
      "My leave history",
      "Request leave",
      "Academic Progress",
      "Subject performance"
    ],
    "columns": [
      "Leave period",
      "Type",
      "Reason",
      "Status",
      "Approved",
      "Office note",
      "Examination",
      "Date",
      "Score",
      "Grade",
      "Comments",
      "Subject"
    ],
    "fields": [
      "Requests",
      "Pending",
      "Approved",
      "Rejected",
      "From",
      "To",
      "Reason",
      "Overall average"
    ]
  },
  "/student/library": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Leave Requests",
      "Requests",
      "Pending",
      "Approved",
      "Rejected",
      "My leave history",
      "Request leave",
      "From"
    ],
    "headings": [
      "Library",
      "Leave Requests",
      "My leave history",
      "Request leave",
      "Academic Progress",
      "Subject performance"
    ],
    "columns": [
      "Leave period",
      "Type",
      "Reason",
      "Status",
      "Approved",
      "Office note",
      "Examination",
      "Date",
      "Score",
      "Grade",
      "Comments",
      "Subject"
    ],
    "fields": [
      "Requests",
      "Pending",
      "Approved",
      "Rejected",
      "From",
      "To",
      "Reason",
      "Overall average"
    ]
  },
  "/student/materials": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "My Submissions",
      "Submitted",
      "Graded",
      "Awaiting review",
      "Assignments",
      "Submission history",
      "Grades & Marks",
      "Average"
    ],
    "headings": [
      "Learning Materials",
      "My Submissions",
      "Submission history",
      "Grades & Marks",
      "Results",
      "Examination schedule"
    ],
    "columns": [
      "Assignment",
      "Submitted",
      "Due",
      "Status",
      "Marks",
      "Teacher feedback",
      "Examination",
      "Subject",
      "Score",
      "Percentage",
      "Grade",
      "Graded"
    ],
    "fields": [
      "Submitted",
      "Graded",
      "Awaiting review",
      "Assignments",
      "Average",
      "Results",
      "Passed",
      "Exams"
    ]
  },
  "/student/placement-tests": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Leave Requests",
      "Requests",
      "Pending",
      "Approved",
      "Rejected",
      "My leave history",
      "Request leave",
      "From"
    ],
    "headings": [
      "Placement Tests",
      "Leave Requests",
      "My leave history",
      "Request leave",
      "Academic Progress",
      "Subject performance"
    ],
    "columns": [
      "Leave period",
      "Type",
      "Reason",
      "Status",
      "Approved",
      "Office note",
      "Examination",
      "Date",
      "Score",
      "Grade",
      "Comments",
      "Subject"
    ],
    "fields": [
      "Requests",
      "Pending",
      "Approved",
      "Rejected",
      "From",
      "To",
      "Reason",
      "Overall average"
    ]
  },
  "/student/profile": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Student Portal",
      "Courses",
      "Attendance",
      "Upcoming exams",
      "Assignments",
      "Outstanding",
      "Latest grade",
      "Today"
    ],
    "headings": [
      "Student Profile",
      "Student Portal",
      "Today",
      "Attendance overview",
      "Fee summary",
      "Upcoming examinations"
    ],
    "columns": [
      "Date",
      "Status",
      "Check in",
      "Check out",
      "Late (min)",
      "Remarks",
      "Assignment",
      "Due date",
      "Max marks",
      "Submission",
      "Marks",
      "Feedback"
    ],
    "fields": [
      "Courses",
      "Attendance",
      "Upcoming exams",
      "Assignments",
      "Outstanding",
      "Latest grade",
      "pending",
      "Email"
    ]
  },
  "/student/progress": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Leave Requests",
      "Requests",
      "Pending",
      "Approved",
      "Rejected",
      "My leave history",
      "Request leave",
      "From"
    ],
    "headings": [
      "Academic Progress",
      "Leave Requests",
      "My leave history",
      "Request leave",
      "Academic Progress",
      "Subject performance"
    ],
    "columns": [
      "Leave period",
      "Type",
      "Reason",
      "Status",
      "Approved",
      "Office note",
      "Examination",
      "Date",
      "Score",
      "Grade",
      "Comments",
      "Subject"
    ],
    "fields": [
      "Requests",
      "Pending",
      "Approved",
      "Rejected",
      "From",
      "To",
      "Reason",
      "Overall average"
    ]
  },
  "/student/results": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "My Submissions",
      "Submitted",
      "Graded",
      "Awaiting review",
      "Assignments",
      "Submission history",
      "Grades & Marks",
      "Average"
    ],
    "headings": [
      "My Results",
      "My Submissions",
      "Submission history",
      "Grades & Marks",
      "Results",
      "Examination schedule"
    ],
    "columns": [
      "Assignment",
      "Submitted",
      "Due",
      "Status",
      "Marks",
      "Teacher feedback",
      "Examination",
      "Subject",
      "Score",
      "Percentage",
      "Grade",
      "Graded"
    ],
    "fields": [
      "Submitted",
      "Graded",
      "Awaiting review",
      "Assignments",
      "Average",
      "Results",
      "Passed",
      "Exams"
    ]
  },
  "/student/settings": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Published",
      "Pinned",
      "Urgent",
      "This month",
      "Notice board",
      "pinned",
      "New announcement",
      "Title"
    ],
    "headings": [
      "Settings",
      "Notice board",
      "New announcement",
      "Settings",
      "Appearance",
      "Language"
    ],
    "columns": [],
    "fields": [
      "Published",
      "Pinned",
      "Urgent",
      "This month",
      "pinned",
      "Title",
      "Message",
      "Type"
    ]
  },
  "/student/submissions": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "My Submissions",
      "Submitted",
      "Graded",
      "Awaiting review",
      "Assignments",
      "Submission history",
      "Grades & Marks",
      "Average"
    ],
    "headings": [
      "My Submissions",
      "My Submissions",
      "Submission history",
      "Grades & Marks",
      "Results",
      "Examination schedule"
    ],
    "columns": [
      "Assignment",
      "Submitted",
      "Due",
      "Status",
      "Marks",
      "Teacher feedback",
      "Examination",
      "Subject",
      "Score",
      "Percentage",
      "Grade",
      "Graded"
    ],
    "fields": [
      "Submitted",
      "Graded",
      "Awaiting review",
      "Assignments",
      "Average",
      "Results",
      "Passed",
      "Exams"
    ]
  },
  "/student/support": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "My Submissions",
      "Submitted",
      "Graded",
      "Awaiting review",
      "Assignments",
      "Submission history",
      "Grades & Marks",
      "Average"
    ],
    "headings": [
      "Support",
      "My Submissions",
      "Submission history",
      "Grades & Marks",
      "Results",
      "Examination schedule"
    ],
    "columns": [
      "Assignment",
      "Submitted",
      "Due",
      "Status",
      "Marks",
      "Teacher feedback",
      "Examination",
      "Subject",
      "Score",
      "Percentage",
      "Grade",
      "Graded"
    ],
    "fields": [
      "Submitted",
      "Graded",
      "Awaiting review",
      "Assignments",
      "Average",
      "Results",
      "Passed",
      "Exams"
    ]
  },
  "/student/timetable": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Student Portal",
      "Courses",
      "Attendance",
      "Upcoming exams",
      "Assignments",
      "Outstanding",
      "Latest grade",
      "Today"
    ],
    "headings": [
      "My Timetable",
      "Student Portal",
      "Today",
      "Attendance overview",
      "Fee summary",
      "Upcoming examinations"
    ],
    "columns": [
      "Date",
      "Status",
      "Check in",
      "Check out",
      "Late (min)",
      "Remarks",
      "Assignment",
      "Due date",
      "Max marks",
      "Submission",
      "Marks",
      "Feedback"
    ],
    "fields": [
      "Courses",
      "Attendance",
      "Upcoming exams",
      "Assignments",
      "Outstanding",
      "Latest grade",
      "pending",
      "Email"
    ]
  },
  "/student/transcript": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "My Submissions",
      "Submitted",
      "Graded",
      "Awaiting review",
      "Assignments",
      "Submission history",
      "Grades & Marks",
      "Average"
    ],
    "headings": [
      "Academic Transcript",
      "My Submissions",
      "Submission history",
      "Grades & Marks",
      "Results",
      "Examination schedule"
    ],
    "columns": [
      "Assignment",
      "Submitted",
      "Due",
      "Status",
      "Marks",
      "Teacher feedback",
      "Examination",
      "Subject",
      "Score",
      "Percentage",
      "Grade",
      "Graded"
    ],
    "fields": [
      "Submitted",
      "Graded",
      "Awaiting review",
      "Assignments",
      "Average",
      "Results",
      "Passed",
      "Exams"
    ]
  },
  "/teacher/announcements": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Announcements",
      "Published",
      "Pinned",
      "Urgent",
      "This month",
      "Notice board",
      "pinned",
      "New announcement"
    ],
    "headings": [
      "Announcements",
      "Announcements",
      "Notice board",
      "New announcement",
      "Settings",
      "Appearance"
    ],
    "columns": [],
    "fields": [
      "Published",
      "Pinned",
      "Urgent",
      "This month",
      "pinned",
      "Title",
      "Message",
      "Type"
    ]
  },
  "/teacher/assignments": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Classes",
      "Students",
      "Subjects",
      "Attendance pending",
      "Reviews pending",
      "Upcoming exams",
      "Today",
      "Attendance tasks"
    ],
    "headings": [
      "Assignments",
      "Today",
      "Attendance tasks",
      "Pending reviews",
      "Class performance",
      "Upcoming examinations"
    ],
    "columns": [
      "Student",
      "Class",
      "Attendance",
      "Average grade",
      "Status",
      "Assignment",
      "Due",
      "Max marks",
      "Submissions",
      "Pending review",
      "Attachment",
      "Examination"
    ],
    "fields": [
      "Classes",
      "Students",
      "Subjects",
      "Attendance pending",
      "Reviews pending",
      "Upcoming exams",
      "pending",
      "Email"
    ]
  },
  "/teacher/attendance": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Classes",
      "Students",
      "Subjects",
      "Attendance pending",
      "Reviews pending",
      "Upcoming exams",
      "Today",
      "Attendance tasks"
    ],
    "headings": [
      "Take Attendance",
      "Today",
      "Attendance tasks",
      "Pending reviews",
      "Class performance",
      "Upcoming examinations"
    ],
    "columns": [
      "Student",
      "Class",
      "Attendance",
      "Average grade",
      "Status",
      "Assignment",
      "Due",
      "Max marks",
      "Submissions",
      "Pending review",
      "Attachment",
      "Examination"
    ],
    "fields": [
      "Classes",
      "Students",
      "Subjects",
      "Attendance pending",
      "Reviews pending",
      "Upcoming exams",
      "pending",
      "Email"
    ]
  },
  "/teacher/attendance-history": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "My Subjects",
      "Subjects",
      "Assignments",
      "Classes",
      "Students",
      "Subject assignments",
      "Attendance History",
      "Records"
    ],
    "headings": [
      "Attendance History",
      "My Subjects",
      "Subject assignments",
      "Attendance History",
      "Attendance records",
      "Attendance Reports"
    ],
    "columns": [
      "Date",
      "Student",
      "Class",
      "Status",
      "Late minutes",
      "Remarks",
      "Submitted",
      "Marks",
      "File",
      "Examination",
      "Subject",
      "Score"
    ],
    "fields": [
      "Subjects",
      "Assignments",
      "Classes",
      "Students",
      "Records",
      "Present",
      "Late",
      "Absent"
    ]
  },
  "/teacher/attendance-reports": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "My Subjects",
      "Subjects",
      "Assignments",
      "Classes",
      "Students",
      "Subject assignments",
      "Attendance History",
      "Records"
    ],
    "headings": [
      "Attendance Reports",
      "My Subjects",
      "Subject assignments",
      "Attendance History",
      "Attendance records",
      "Attendance Reports"
    ],
    "columns": [
      "Date",
      "Student",
      "Class",
      "Status",
      "Late minutes",
      "Remarks",
      "Submitted",
      "Marks",
      "File",
      "Examination",
      "Subject",
      "Score"
    ],
    "fields": [
      "Subjects",
      "Assignments",
      "Classes",
      "Students",
      "Records",
      "Present",
      "Late",
      "Absent"
    ]
  },
  "/teacher/classes": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Classes",
      "Students",
      "Subjects",
      "Attendance pending",
      "Reviews pending",
      "Upcoming exams",
      "Today",
      "Attendance tasks"
    ],
    "headings": [
      "My Classes",
      "Today",
      "Attendance tasks",
      "Pending reviews",
      "Class performance",
      "Upcoming examinations"
    ],
    "columns": [
      "Student",
      "Class",
      "Attendance",
      "Average grade",
      "Status",
      "Assignment",
      "Due",
      "Max marks",
      "Submissions",
      "Pending review",
      "Attachment",
      "Examination"
    ],
    "fields": [
      "Classes",
      "Students",
      "Subjects",
      "Attendance pending",
      "Reviews pending",
      "Upcoming exams",
      "pending",
      "Email"
    ]
  },
  "/teacher/exams": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Classes",
      "Students",
      "Subjects",
      "Attendance pending",
      "Reviews pending",
      "Upcoming exams",
      "Today",
      "Attendance tasks"
    ],
    "headings": [
      "Examinations",
      "Today",
      "Attendance tasks",
      "Pending reviews",
      "Class performance",
      "Upcoming examinations"
    ],
    "columns": [
      "Student",
      "Class",
      "Attendance",
      "Average grade",
      "Status",
      "Assignment",
      "Due",
      "Max marks",
      "Submissions",
      "Pending review",
      "Attachment",
      "Examination"
    ],
    "fields": [
      "Classes",
      "Students",
      "Subjects",
      "Attendance pending",
      "Reviews pending",
      "Upcoming exams",
      "pending",
      "Email"
    ]
  },
  "/teacher/grades": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "My Subjects",
      "Subjects",
      "Assignments",
      "Classes",
      "Students",
      "Subject assignments",
      "Attendance History",
      "Records"
    ],
    "headings": [
      "Enter Marks",
      "My Subjects",
      "Subject assignments",
      "Attendance History",
      "Attendance records",
      "Attendance Reports"
    ],
    "columns": [
      "Date",
      "Student",
      "Class",
      "Status",
      "Late minutes",
      "Remarks",
      "Submitted",
      "Marks",
      "File",
      "Examination",
      "Subject",
      "Score"
    ],
    "fields": [
      "Subjects",
      "Assignments",
      "Classes",
      "Students",
      "Records",
      "Present",
      "Late",
      "Absent"
    ]
  },
  "/teacher/leaves": {
    "kind": "portal",
    "list": false,
    "dialog": false,
    "stats": [
      "Teaching Workload",
      "Assigned hours",
      "Maximum hours",
      "Utilisation",
      "Classes",
      "Workload summary",
      "Load guidance",
      "Class load"
    ],
    "headings": [
      "Student Leave Requests",
      "Teaching Workload",
      "Workload summary",
      "Load guidance",
      "Class load",
      "Student Leave Requests"
    ],
    "columns": [
      "Class",
      "Students",
      "Weekly slots",
      "Assignments",
      "Exams",
      "Attendance",
      "Student",
      "Leave period",
      "Reason",
      "Status",
      "Approved",
      "Office note"
    ],
    "fields": [
      "Assigned hours",
      "Maximum hours",
      "Utilisation",
      "Classes",
      "Requests",
      "Pending",
      "Approved",
      "Rejected"
    ]
  },
  "/teacher/materials": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Classes",
      "Students",
      "Subjects",
      "Attendance pending",
      "Reviews pending",
      "Upcoming exams",
      "Today",
      "Attendance tasks"
    ],
    "headings": [
      "Learning Materials",
      "Today",
      "Attendance tasks",
      "Pending reviews",
      "Class performance",
      "Upcoming examinations"
    ],
    "columns": [
      "Student",
      "Class",
      "Attendance",
      "Average grade",
      "Status",
      "Assignment",
      "Due",
      "Max marks",
      "Submissions",
      "Pending review",
      "Attachment",
      "Examination"
    ],
    "fields": [
      "Classes",
      "Students",
      "Subjects",
      "Attendance pending",
      "Reviews pending",
      "Upcoming exams",
      "pending",
      "Email"
    ]
  },
  "/teacher/profile": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Classes",
      "Students",
      "Subjects",
      "Attendance pending",
      "Reviews pending",
      "Upcoming exams",
      "Today",
      "Attendance tasks"
    ],
    "headings": [
      "Teacher Profile",
      "Today",
      "Attendance tasks",
      "Pending reviews",
      "Class performance",
      "Upcoming examinations"
    ],
    "columns": [
      "Student",
      "Class",
      "Attendance",
      "Average grade",
      "Status",
      "Assignment",
      "Due",
      "Max marks",
      "Submissions",
      "Pending review",
      "Attachment",
      "Examination"
    ],
    "fields": [
      "Classes",
      "Students",
      "Subjects",
      "Attendance pending",
      "Reviews pending",
      "Upcoming exams",
      "pending",
      "Email"
    ]
  },
  "/teacher/reports": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Classes",
      "Students",
      "Subjects",
      "Attendance pending",
      "Reviews pending",
      "Upcoming exams",
      "Today",
      "Attendance tasks"
    ],
    "headings": [
      "Teaching Reports",
      "Today",
      "Attendance tasks",
      "Pending reviews",
      "Class performance",
      "Upcoming examinations"
    ],
    "columns": [
      "Student",
      "Class",
      "Attendance",
      "Average grade",
      "Status",
      "Assignment",
      "Due",
      "Max marks",
      "Submissions",
      "Pending review",
      "Attachment",
      "Examination"
    ],
    "fields": [
      "Classes",
      "Students",
      "Subjects",
      "Attendance pending",
      "Reviews pending",
      "Upcoming exams",
      "pending",
      "Email"
    ]
  },
  "/teacher/results": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "My Subjects",
      "Subjects",
      "Assignments",
      "Classes",
      "Students",
      "Subject assignments",
      "Attendance History",
      "Records"
    ],
    "headings": [
      "Result History",
      "My Subjects",
      "Subject assignments",
      "Attendance History",
      "Attendance records",
      "Attendance Reports"
    ],
    "columns": [
      "Date",
      "Student",
      "Class",
      "Status",
      "Late minutes",
      "Remarks",
      "Submitted",
      "Marks",
      "File",
      "Examination",
      "Subject",
      "Score"
    ],
    "fields": [
      "Subjects",
      "Assignments",
      "Classes",
      "Students",
      "Records",
      "Present",
      "Late",
      "Absent"
    ]
  },
  "/teacher/schedule": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Classes",
      "Students",
      "Subjects",
      "Attendance pending",
      "Reviews pending",
      "Upcoming exams",
      "Today",
      "Attendance tasks"
    ],
    "headings": [
      "Teaching Schedule",
      "Today",
      "Attendance tasks",
      "Pending reviews",
      "Class performance",
      "Upcoming examinations"
    ],
    "columns": [
      "Student",
      "Class",
      "Attendance",
      "Average grade",
      "Status",
      "Assignment",
      "Due",
      "Max marks",
      "Submissions",
      "Pending review",
      "Attachment",
      "Examination"
    ],
    "fields": [
      "Classes",
      "Students",
      "Subjects",
      "Attendance pending",
      "Reviews pending",
      "Upcoming exams",
      "pending",
      "Email"
    ]
  },
  "/teacher/settings": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Published",
      "Pinned",
      "Urgent",
      "This month",
      "Notice board",
      "pinned",
      "New announcement",
      "Title"
    ],
    "headings": [
      "Settings",
      "Notice board",
      "New announcement",
      "Settings",
      "Appearance",
      "Language"
    ],
    "columns": [],
    "fields": [
      "Published",
      "Pinned",
      "Urgent",
      "This month",
      "pinned",
      "Title",
      "Message",
      "Type"
    ]
  },
  "/teacher/students": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "Classes",
      "Students",
      "Subjects",
      "Attendance pending",
      "Reviews pending",
      "Upcoming exams",
      "Today",
      "Attendance tasks"
    ],
    "headings": [
      "My Students",
      "Today",
      "Attendance tasks",
      "Pending reviews",
      "Class performance",
      "Upcoming examinations"
    ],
    "columns": [
      "Student",
      "Class",
      "Attendance",
      "Average grade",
      "Status",
      "Assignment",
      "Due",
      "Max marks",
      "Submissions",
      "Pending review",
      "Attachment",
      "Examination"
    ],
    "fields": [
      "Classes",
      "Students",
      "Subjects",
      "Attendance pending",
      "Reviews pending",
      "Upcoming exams",
      "pending",
      "Email"
    ]
  },
  "/teacher/subjects": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "My Subjects",
      "Subjects",
      "Assignments",
      "Classes",
      "Students",
      "Subject assignments",
      "Attendance History",
      "Records"
    ],
    "headings": [
      "My Subjects",
      "My Subjects",
      "Subject assignments",
      "Attendance History",
      "Attendance records",
      "Attendance Reports"
    ],
    "columns": [
      "Date",
      "Student",
      "Class",
      "Status",
      "Late minutes",
      "Remarks",
      "Submitted",
      "Marks",
      "File",
      "Examination",
      "Subject",
      "Score"
    ],
    "fields": [
      "Subjects",
      "Assignments",
      "Classes",
      "Students",
      "Records",
      "Present",
      "Late",
      "Absent"
    ]
  },
  "/teacher/submissions": {
    "kind": "portal",
    "list": false,
    "dialog": true,
    "stats": [
      "My Subjects",
      "Subjects",
      "Assignments",
      "Classes",
      "Students",
      "Subject assignments",
      "Attendance History",
      "Records"
    ],
    "headings": [
      "Student Submissions",
      "My Subjects",
      "Subject assignments",
      "Attendance History",
      "Attendance records",
      "Attendance Reports"
    ],
    "columns": [
      "Date",
      "Student",
      "Class",
      "Status",
      "Late minutes",
      "Remarks",
      "Submitted",
      "Marks",
      "File",
      "Examination",
      "Subject",
      "Score"
    ],
    "fields": [
      "Subjects",
      "Assignments",
      "Classes",
      "Students",
      "Records",
      "Present",
      "Late",
      "Absent"
    ]
  },
  "/teacher/workload": {
    "kind": "portal",
    "list": false,
    "dialog": false,
    "stats": [
      "Teaching Workload",
      "Assigned hours",
      "Maximum hours",
      "Utilisation",
      "Classes",
      "Workload summary",
      "Load guidance",
      "Class load"
    ],
    "headings": [
      "Teaching Workload",
      "Teaching Workload",
      "Workload summary",
      "Load guidance",
      "Class load",
      "Student Leave Requests"
    ],
    "columns": [
      "Class",
      "Students",
      "Weekly slots",
      "Assignments",
      "Exams",
      "Attendance",
      "Student",
      "Leave period",
      "Reason",
      "Status",
      "Approved",
      "Office note"
    ],
    "fields": [
      "Assigned hours",
      "Maximum hours",
      "Utilisation",
      "Classes",
      "Requests",
      "Pending",
      "Approved",
      "Rejected"
    ]
  }
};
