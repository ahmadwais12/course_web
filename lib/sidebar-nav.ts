import type { Metadata } from 'next';
import {
  Activity,
  ArrowLeftRight,
  Archive,
  Award,
  BadgeCheck,
  Banknote,
  BarChart3,
  Bell,
  BellRing,
  Bot,
  BookMarked,
  BookOpen,
  Boxes,
  Briefcase,
  Building2,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CalendarOff,
  CalendarRange,
  ClipboardCheck,
  ClipboardList,
  Cog,
  Coins,
  Contact,
  CreditCard,
  Database,
  DoorOpen,
  Download,
  FileInput,
  FileSignature,
  FileText,
  FolderKanban,
  FolderTree,
  Gauge,
  Gem,
  GitBranch,
  Globe,
  GraduationCap,
  Group,
  Headphones,
  History,
  Hourglass,
  IdCard,
  Inbox,
  KeyRound,
  Landmark,
  Languages,
  Layers,
  LayoutDashboard,
  Library,
  LineChart,
  ListTree,
  Mail,
  Megaphone,
  MessageSquare,
  MessageSquarePlus,
  MessageSquareText,
  MessagesSquare,
  Network,
  Package,
  PackageMinus,
  PackagePlus,
  PhoneCall,
  PieChart,
  Plug,
  Plus,
  Presentation,
  QrCode,
  Receipt,
  RotateCcw,
  Ruler,
  Scale,
  School,
  ScrollText,
  Settings,
  Share2,
  Shield,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Tags,
  Ticket,
  Timer,
  Trash2,
  TrendingDown,
  TrendingUp,
  Truck,
  UserCheck,
  UserCog,
  UserPlus,
  UserSearch,
  UserX,
  Users,
  Wallet,
  Warehouse,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import type { Language } from '@/lib/i18n';
import { privateAppPageMetadata } from '@/lib/seo';

export type NavLabel = Record<Language, string>;

export type SidebarItem = {
  href: string;
  icon: LucideIcon;
  label: NavLabel;
  /** Only highlight on an exact pathname match (parent routes with sibling items). */
  exact?: boolean;
  /** Set only for modules without a page yet — rendered by `ModulePlaceholder`. */
  description?: string;
  /** Hidden unless `/api/ai/status` grants this access (the API enforces it regardless). */
  requires?: 'ai' | 'aiOrgAdmin' | 'aiPlatformAdmin';
};

export type SidebarGroup = {
  id: string;
  icon?: LucideIcon;
  label: NavLabel;
  items: SidebarItem[];
};

export type SidebarSection = {
  id: string;
  icon: LucideIcon;
  label: NavLabel;
  /** Ability required to see the section (see `usePermissions().can`). */
  permission?: string;
  /** All items of the section, flattened — used by breadcrumbs, search, and route helpers. */
  items: SidebarItem[];
  /** Optional nested dropdowns; when set the sidebar renders these instead of `items` directly. */
  groups?: SidebarGroup[];
};

export const DASHBOARD_NAV_ITEM: SidebarItem = {
  href: '/dashboard',
  icon: LayoutDashboard,
  label: { en: 'Dashboard', dr: 'داشبورد', ps: 'داشبورډ' },
};

export const AI_ASSISTANT_NAV_ITEM: SidebarItem = {
  href: '/ai-assistant',
  icon: Sparkles,
  label: { en: 'AI Assistant', dr: 'دستیار هوش مصنوعی', ps: 'د مصنوعي ځيرکتيا مرستندوی' },
  exact: true,
  requires: 'ai',
};

/** Section segments that group modules but have no index page of their own. */
export const NAV_GROUP_PREFIXES = [
  '/organization',
  '/academic',
  '/admissions',
  '/finance',
  '/hr',
  '/communication',
  '/system',
] as const;

const departments: SidebarItem = {
  href: '/organization/departments',
  icon: Network,
  label: { en: 'Departments', dr: 'دیپارتمنت‌ها', ps: 'دیپارټمنټونه' },
  description: 'Define institute departments and assign staff and programs to them.',
};

const financeReports: SidebarItem = {
  href: '/reports/finance',
  icon: LineChart,
  label: { en: 'Finance Reports', dr: 'گزارشات مالی', ps: 'مالي راپورونه' },
  description: 'Fee collection, income, expense, and balance reports.',
};

const hrReports: SidebarItem = {
  href: '/reports/hr',
  icon: PieChart,
  label: { en: 'HR Reports', dr: 'گزارشات منابع بشری', ps: 'د بشري منابعو راپورونه' },
  description: 'Headcount, staff attendance, leave, and payroll reports.',
};

const inventoryReports: SidebarItem = {
  href: '/inventory/reports',
  icon: BarChart3,
  label: { en: 'Inventory Reports', dr: 'گزارشات انبار', ps: 'د ګدام راپورونه' },
};

const inventoryGroups: SidebarGroup[] = [
  {
    id: 'dashboard',
    icon: LayoutDashboard,
    label: { en: 'Dashboard', dr: 'داشبورد', ps: 'ډشبورډ' },
    items: [
      {
        href: '/inventory',
        icon: Gauge,
        label: { en: 'Inventory Dashboard', dr: 'داشبورد انبار', ps: 'د ګدام داشبورډ' },
        exact: true,
      },
    ],
  },
  {
    id: 'assets',
    icon: Archive,
    label: { en: 'Asset Management', dr: 'مدیریت دارایی‌ها', ps: 'د شتمنیو مدیریت' },
    items: [
      {
        href: '/inventory/statuses',
        icon: ClipboardList,
        label: { en: 'Statuses', dr: 'وضعیت‌ها', ps: 'وضعیتونه' },
        description: 'Review all asset, project, stock, and purchase statuses together.',
      },
      {
        href: '/inventory/assets',
        icon: Archive,
        label: { en: 'Assets', dr: 'دارایی‌ها', ps: 'شتمنۍ' },
      },
      {
        href: '/inventory/handovers',
        icon: ClipboardCheck,
        label: { en: 'Handover Management', dr: 'مدیریت تحویلی', ps: 'د سپارلو مدیریت' },
        description: 'Project and employee custody with approvals, receipts, and returns.',
      },
      {
        href: '/inventory/assets/trash',
        icon: Trash2,
        label: { en: 'Asset Trash', dr: 'زباله دارایی', ps: 'د شتمنۍ کثافات' },
      },
      {
        href: '/inventory/holders',
        icon: Contact,
        label: { en: 'Asset Holders', dr: 'نگهدارنده‌ها', ps: 'د شتمنۍ ساتونکي' },
      },
      {
        href: '/inventory/properties',
        icon: SlidersHorizontal,
        label: { en: 'Asset Properties', dr: 'ویژگی‌های دارایی', ps: 'د شتمنۍ ځانګړتیاوې' },
      },
      {
        href: '/inventory/projects',
        icon: FolderKanban,
        label: { en: 'Projects', dr: 'پروژه‌ها', ps: 'پروژې' },
      },
      {
        href: '/inventory/asset-id-cards',
        icon: QrCode,
        label: {
          en: 'Asset ID Cards',
          dr: 'کارت شناسایی دارایی',
          ps: 'د شتمنۍ پېژندنې کارت',
        },
      },
      {
        href: '/finance/assets-inventory',
        icon: Boxes,
        label: { en: 'Assets & Inventory Valuation', dr: 'ارزش‌گذاری دارایی‌ها و انبار', ps: 'د شتمنیو او ګدام ارزونه' },
        description: 'Fixed-asset book value, depreciation, stock valuation, and purchase commitments.',
      },
    ],
  },
  {
    id: 'asset-verification',
    icon: BadgeCheck,
    label: { en: 'Asset Verification', dr: 'تأیید دارایی‌ها', ps: 'د شتمنیو تصدیق' },
    items: [
      {
        href: '/inventory/verification',
        icon: LayoutDashboard,
        label: { en: 'Verification Dashboard', dr: 'داشبورد تأیید', ps: 'د تصدیق ډشبورډ' },
        exact: true,
      },
      {
        href: '/inventory/verification/campaigns',
        icon: ClipboardList,
        label: { en: 'Verification Campaigns', dr: 'کمپاین‌های تأیید', ps: 'د تصدیق کمپاینونه' },
        exact: true,
      },
      {
        href: '/inventory/verification/campaigns/new',
        icon: Plus,
        label: { en: 'Create Verification Campaign', dr: 'ایجاد کمپاین تأیید', ps: 'د تصدیق کمپاین جوړول' },
      },
      {
        href: '/inventory/verification/sessions',
        icon: ClipboardCheck,
        label: { en: 'Verification Sessions', dr: 'نشست‌های تأیید', ps: 'د تصدیق ناستې' },
      },
      {
        href: '/inventory/verification/workspace',
        icon: QrCode,
        label: { en: 'Physical Verification Workspace', dr: 'ورک‌اسپیس تأیید فزیکی', ps: 'د فزیکي تصدیق کاري ځای' },
      },
      {
        href: '/inventory/verification/discrepancies',
        icon: ScrollText,
        label: { en: 'Discrepancies', dr: 'مغایرت‌ها', ps: 'توپیرونه' },
      },
      {
        href: '/inventory/verification/reports',
        icon: BarChart3,
        label: { en: 'Verification Reports', dr: 'گزارش‌های تأیید', ps: 'د تصدیق راپورونه' },
      },
      {
        href: '/inventory/verification/settings',
        icon: Cog,
        label: { en: 'Verification Settings', dr: 'تنظیمات تأیید', ps: 'د تصدیق تنظیمات' },
      },
    ],
  },
  {
    id: 'warehouses',
    icon: Warehouse,
    label: { en: 'Warehouse Management', dr: 'مدیریت گدام', ps: 'د ګدام مدیریت' },
    items: [
      {
        href: '/inventory/warehouses',
        icon: Warehouse,
        label: { en: 'Warehouses', dr: 'گدام‌ها', ps: 'ګدامونه' },
      },
      {
        href: '/inventory/stock-in',
        icon: PackagePlus,
        label: { en: 'Stock In', dr: 'ورود اجناس', ps: 'د توکو راتګ' },
      },
      {
        href: '/inventory/stock-out',
        icon: PackageMinus,
        label: { en: 'Stock Out', dr: 'خروج اجناس', ps: 'د توکو وتل' },
      },
      {
        href: '/inventory/transfers',
        icon: ArrowLeftRight,
        label: { en: 'Transfers', dr: 'انتقالات', ps: 'لېږدونه' },
      },
      {
        href: '/inventory/adjustments',
        icon: SlidersHorizontal,
        label: { en: 'Adjustments', dr: 'تعدیلات', ps: 'سمونې' },
        description: 'Correct stock quantities after counts, damage, or loss.',
      },
      {
        href: '/inventory/movements',
        icon: ArrowLeftRight,
        label: { en: 'Movements', dr: 'حرکت‌ها', ps: 'حرکتونه' },
        description: 'Review stock in and stock out activity for any date range.',
      },
    ],
  },
  {
    id: 'procurement',
    icon: ShoppingCart,
    label: { en: 'Procurement', dr: 'تدارکات', ps: 'تدارکات' },
    items: [
      {
        href: '/inventory/suppliers',
        icon: Truck,
        label: { en: 'Suppliers', dr: 'تأمین‌کنندگان', ps: 'عرضه کوونکي' },
        description: 'Manage suppliers and their contact details.',
      },
      {
        href: '/inventory/purchases',
        icon: ShoppingCart,
        label: { en: 'Purchase', dr: 'خریداری', ps: 'پېرود' },
        description: 'Create purchase orders and receive goods from suppliers.',
      },
      {
        href: '/inventory/transactions',
        icon: Activity,
        label: { en: 'Transactions', dr: 'تراکنش‌ها', ps: 'کارونې' },
      },
    ],
  },
  {
    id: 'stock',
    icon: Boxes,
    label: { en: 'Inventory', dr: 'انبار', ps: 'ګدام' },
    items: [
      {
        href: '/inventory/overview',
        icon: Gauge,
        label: { en: 'Inventory', dr: 'انبار', ps: 'ګدام' },
      },
      {
        href: '/inventory/items',
        icon: Package,
        label: { en: 'Inventory Items', dr: 'اقلام انبار', ps: 'د ګدام توکي' },
      },
      {
        href: '/inventory/categories',
        icon: Tags,
        label: { en: 'Categories', dr: 'دسته‌بندی‌ها', ps: 'کټګورۍ' },
      },
      {
        href: '/inventory/units',
        icon: Ruler,
        label: { en: 'Units', dr: 'واحدها', ps: 'واحدونه' },
      },
      {
        href: '/inventory/settings',
        icon: Settings,
        label: { en: 'Inventory Settings', dr: 'تنظیمات انبار', ps: 'د ګدام تنظیمات' },
      },
      {
        href: '/inventory/import',
        icon: FileInput,
        label: { en: 'Upload Excel', dr: 'آپلود اکسل', ps: 'اکسل پورته کول' },
        description: 'Import items, assets, or suppliers from a workbook.',
      },
    ],
  },
  {
    id: 'lifecycle',
    icon: History,
    label: { en: 'Asset Lifecycle', dr: 'چرخه عمر دارایی', ps: 'د شتمنۍ ژوند دوران' },
    items: [
      {
        href: '/inventory/modified-assets',
        icon: History,
        label: { en: 'Modified Assets', dr: 'دارایی‌های تغییریافته', ps: 'بدل شوې شتمنۍ' },
      },
      {
        href: '/inventory/assignments',
        icon: UserCheck,
        label: { en: 'Assignments', dr: 'تخصیص‌ها', ps: 'ټاکل' },
      },
      {
        href: '/inventory/transfer-requests',
        icon: ArrowLeftRight,
        label: { en: 'Transfer Requests', dr: 'درخواست‌های انتقال', ps: 'د لېږد غوښتنې' },
      },
      {
        href: '/inventory/handover',
        icon: FileSignature,
        label: { en: 'Handovers', dr: 'تحویل‌ها', ps: 'سپارنې' },
      },
      {
        href: '/inventory/exit-clearance',
        icon: DoorOpen,
        label: { en: 'Exit Clearance', dr: 'تصفیه خروج', ps: 'د وتلو تصفیه' },
      },
      {
        href: '/inventory/damaged-lost',
        icon: TrendingDown,
        label: { en: 'Damaged & Lost', dr: 'خراب و مفقود', ps: 'خراب او ورک' },
      },
      {
        href: '/inventory/disposal',
        icon: Trash2,
        label: { en: 'Disposal', dr: 'امحا', ps: 'له منځه وړل' },
      },
      {
        href: '/inventory/project-closure',
        icon: FolderKanban,
        label: { en: 'Project Closure', dr: 'اختتام پروژه', ps: 'د پروژې پای' },
      },
      {
        href: '/inventory/depreciation',
        icon: TrendingDown,
        label: { en: 'Depreciation', dr: 'استهلاک', ps: 'استهلاک' },
      },
      {
        href: '/inventory/repairs',
        icon: Wrench,
        label: { en: 'Repairs & Service', dr: 'تعمیر و سرویس', ps: 'ترمیم او خدمت' },
      },
      {
        href: '/inventory/service-schedules',
        icon: CalendarClock,
        label: { en: 'Service Schedules', dr: 'برنامه سرویس', ps: 'د خدمت مهالوېش' },
      },
      {
        href: '/inventory/warranties',
        icon: Shield,
        label: { en: 'Warranties', dr: 'گارانتی‌ها', ps: 'تضمینونه' },
      },
    ],
  },
  {
    id: 'fleet',
    icon: Truck,
    label: { en: 'Fleet', dr: 'موترها', ps: 'موټرونه' },
    items: [
      {
        href: '/inventory/vehicles',
        icon: Truck,
        label: { en: 'Vehicles', dr: 'موترها', ps: 'موټرونه' },
      },
      {
        href: '/inventory/vehicle-logs',
        icon: ClipboardList,
        label: { en: 'Vehicle Logs', dr: 'سوابق موتر', ps: 'د موټر ثبتونه' },
      },
      {
        href: '/inventory/fuel-logs',
        icon: TrendingUp,
        label: { en: 'Fuel Logs', dr: 'سوابق تیل', ps: 'د تېلو ثبتونه' },
      },
      {
        href: '/inventory/fleet-reports',
        icon: BarChart3,
        label: { en: 'Fleet Reports', dr: 'گزارش موترها', ps: 'د موټرو راپورونه' },
        description: 'Distance, fuel consumption, and fleet running costs.',
      },
    ],
  },
  {
    id: 'stock-control',
    icon: ClipboardCheck,
    label: { en: 'Stock Control', dr: 'کنترل موجودی', ps: 'د توکو کنټرول' },
    items: [
      {
        href: '/inventory/grn',
        icon: ClipboardCheck,
        label: { en: 'Goods Received (GRN)', dr: 'رسید اجناس (GRN)', ps: 'د توکو رسید (GRN)' },
      },
      {
        href: '/inventory/stock-balances',
        icon: Boxes,
        label: { en: 'Stock Balances', dr: 'موجودی انبار', ps: 'د توکو موجودي' },
      },
      {
        href: '/inventory/stock-cards',
        icon: ClipboardCheck,
        label: { en: 'Stock Cards', dr: 'کارت موجودی', ps: 'د توکو کارت' },
      },
      {
        href: '/inventory/scans',
        icon: QrCode,
        label: { en: 'Scan & Field Work', dr: 'اسکن و کار میدانی', ps: 'سکن او ساحوي کار' },
      },
      {
        href: '/inventory/qr-printing',
        icon: QrCode,
        label: { en: 'QR Tag Printing', dr: 'چاپ تګ QR', ps: 'د QR ټاګ چاپ' },
      },
      {
        href: '/inventory/monthly-reports',
        icon: CalendarRange,
        label: { en: 'Monthly Reports', dr: 'گزارش‌های ماهانه', ps: 'میاشتني راپورونه' },
      },
    ],
  },
  {
    id: 'administration',
    icon: Database,
    label: { en: 'Administration', dr: 'اداریه', ps: 'ادارې' },
    items: [
      {
        href: '/inventory/ims-holders',
        icon: Users,
        label: { en: 'IMS Asset Holders', dr: 'نگهدارنده‌های IMS', ps: 'د IMS ساتونکي' },
      },
      {
        href: '/inventory/duty-stations',
        icon: Building2,
        label: { en: 'Duty Stations', dr: 'ایستگاه‌های وظیفه', ps: 'د دندې مرکزونه' },
      },
      {
        href: '/inventory/documents',
        icon: FileText,
        label: { en: 'Document Archive', dr: 'آرشیف اسناد', ps: 'د اسنادو آرشیف' },
      },
      {
        href: '/inventory/modified-projects',
        icon: FolderKanban,
        label: { en: 'Modified Projects', dr: 'پروژه‌های تغییریافته', ps: 'بدل شوې پروژې' },
      },
      {
        href: '/inventory/modified-holders',
        icon: Contact,
        label: { en: 'Modified Holders', dr: 'نگهدارنده‌های تغییریافته', ps: 'بدل شوي ساتونکي' },
      },
      {
        href: '/inventory/modified-settings',
        icon: Settings,
        label: { en: 'Modified Settings', dr: 'تنظیمات تغییریافته', ps: 'بدل شوي تنظیمات' },
      },
      {
        href: '/inventory/security',
        icon: Shield,
        label: { en: 'Two-Factor Security', dr: 'امنیت دو مرحله‌ای', ps: 'دوه‌پړاوه امنیت' },
      },
      {
        href: '/inventory/backups',
        icon: Database,
        label: { en: 'Backups', dr: 'پشتیبان‌گیری', ps: 'بیک اپ' },
      },
      {
        href: '/inventory/release-notes',
        icon: ScrollText,
        label: { en: 'Release Notes', dr: 'یادداشت‌های نسخه', ps: 'د خپرېدو یادښتونه' },
      },
    ],
  },
  {
    id: 'reports',
    icon: BarChart3,
    label: { en: 'Reports', dr: 'گزارش‌ها', ps: 'راپورونه' },
    items: [
      {
        href: '/inventory/reports',
        icon: Download,
        label: { en: 'Inventory Reports', dr: 'گزارش‌های انبار', ps: 'د ګدام راپورونه' },
        description: 'Stock summaries, verification, handovers, movements, and downloadable reports.',
      },
    ],
  },
];

const organizationGroups: SidebarGroup[] = [
  {
    id: 'org-business',
    icon: Building2,
    label: { en: 'Business', dr: 'کسب‌وکار', ps: 'سوداګري' },
    items: [
      {
        href: '/business',
        icon: Building2,
        label: { en: 'Business / Institute', dr: 'کسب‌وکار / مؤسسه', ps: 'سوداګري / مؤسسه' },
        exact: true,
      },
      {
        href: '/business/create',
        icon: Plus,
        label: { en: 'Create Business', dr: 'ایجاد کسب‌وکار', ps: 'سوداګري جوړول' },
      },
      {
        href: '/business/branches',
        icon: GitBranch,
        label: { en: 'Branches', dr: 'شعبه‌ها', ps: 'څانګې' },
      },
      {
        href: '/ports/business-types',
        icon: FolderTree,
        label: { en: 'Business Types', dr: 'انواع کسب‌وکار', ps: 'د سوداګرۍ ډولونه' },
      },
    ],
  },
  {
    id: 'org-structure',
    icon: Network,
    label: { en: 'Structure', dr: 'ساختار', ps: 'جوړښت' },
    items: [
      departments,
      {
        href: '/organization/academic-years',
        icon: CalendarRange,
        label: { en: 'Academic Years', dr: 'سال‌های تعلیمی', ps: 'تعلیمي کلونه' },
        description: 'Create academic years and mark the current active year.',
      },
      {
        href: '/organization/terms',
        icon: CalendarClock,
        label: { en: 'Terms / Semesters', dr: 'ترم‌ها / سمسترها', ps: 'ترمونه / سمسټرونه' },
        description: 'Split each academic year into terms or semesters with start and end dates.',
      },
    ],
  },
];

/** Shown at the bottom of the sidebar, after all other sections. */
const settingsGroups: SidebarGroup[] = [
  {
    id: 'app-settings',
    icon: Settings,
    label: { en: 'Settings', dr: 'تنظیمات', ps: 'ترتیبات' },
    items: [
      {
        href: '/settings',
        icon: Settings,
        label: { en: 'Settings', dr: 'تنظیمات', ps: 'ترتیبات' },
      },
      {
        href: '/settings/backup',
        icon: Database,
        label: { en: 'Backup', dr: 'پشتیبان‌گیری', ps: 'بیک اپ' },
        description: 'Download a full or custom database backup as SQL or JSON, and import a saved backup file.',
      },
      {
        href: '/settings/manual',
        icon: BookOpen,
        label: { en: 'User Manual', dr: 'راهنمای کاربر', ps: 'د کارونکي لارښود' },
        description: 'Complete operating manual for CEO and Super Admin in English, Dari, and Pashto.',
      },
      {
        href: '/settings/docs',
        icon: FileText,
        label: { en: 'System Docs', dr: 'اسناد سیستم', ps: 'د سیسټم اسناد' },
        description: 'Full system documentation: page purposes, module relations, and finance architecture.',
      },
      {
        href: '/profile',
        icon: Contact,
        label: { en: 'Profile', dr: 'پروفایل', ps: 'پروفایل' },
      },
      {
        href: '/ai-assistant/settings',
        icon: Bot,
        label: { en: 'AI Settings', dr: 'تنظیمات هوش مصنوعی', ps: 'د مصنوعي ځيرکتيا ترتیبات' },
        requires: 'aiOrgAdmin',
      },
    ],
  },
];

const academicGroups: SidebarGroup[] = [
  {
    id: 'academic-curriculum',
    icon: BookOpen,
    label: { en: 'Curriculum', dr: 'برنامه درسی', ps: 'درسي پروګرام' },
    items: [
      {
        href: '/courses',
        icon: BookOpen,
        label: { en: 'Programs / Courses', dr: 'برنامه‌ها / کورس‌ها', ps: 'پروګرامونه / کورسونه' },
      },
      {
        href: '/ports/programs',
        icon: SlidersHorizontal,
        label: { en: 'Program Setup', dr: 'تنظیم برنامه‌ها', ps: 'د پروګرام تنظیم' },
      },
      {
        href: '/ports/durations',
        icon: Timer,
        label: { en: 'Durations', dr: 'مدت‌ها', ps: 'مودې' },
      },
      {
        href: '/academic/subjects',
        icon: Library,
        label: { en: 'Subjects', dr: 'مضامین', ps: 'مضمونونه' },
        description: 'Manage subjects taught across programs, levels, and classes.',
      },
      {
        href: '/ports/student-levels',
        icon: Layers,
        label: { en: 'Levels / Grades', dr: 'سطوح / درجه‌ها', ps: 'کچې / درجې' },
      },
    ],
  },
  {
    id: 'academic-classes',
    icon: School,
    label: { en: 'Classes & Rooms', dr: 'صنوف و اتاق‌ها', ps: 'ټولګي او خونې' },
    items: [
      {
        href: '/classes',
        icon: School,
        label: { en: 'Classes', dr: 'صنوف', ps: 'ټولګي' },
      },
      {
        href: '/ports/classes',
        icon: Group,
        label: { en: 'Sections / Groups', dr: 'بخش‌ها / گروپ‌ها', ps: 'برخې / ډلې' },
      },
      {
        href: '/academic/classrooms',
        icon: DoorOpen,
        label: { en: 'Classrooms', dr: 'اتاق‌های درسی', ps: 'درسي خونې' },
        description: 'Manage physical classrooms, capacity, and room availability.',
      },
      {
        href: '/academic/timetable',
        icon: CalendarDays,
        label: { en: 'Timetable', dr: 'تقسیم اوقات', ps: 'مهالوېش' },
        description: 'Build weekly class timetables by teacher, classroom, and section.',
      },
    ],
  },
  {
    id: 'academic-people',
    icon: Users,
    label: { en: 'People', dr: 'افراد', ps: 'خلک' },
    items: [
      {
        href: '/academic/teachers',
        icon: Presentation,
        label: { en: 'Teachers', dr: 'استادان', ps: 'ښوونکي' },
        description: 'Manage teachers, their subjects, and class assignments.',
      },
      {
        href: '/students',
        icon: Users,
        label: { en: 'Students', dr: 'شاگردان', ps: 'زدکونکي' },
        exact: true,
      },
      {
        href: '/academic/enrollment',
        icon: UserCheck,
        label: { en: 'Enrollment', dr: 'ثبت‌نام', ps: 'نوم‌لیکنه' },
        description: 'Enroll students into programs, classes, and sections for a term.',
      },
      {
        href: '/attendance',
        icon: CalendarCheck,
        label: { en: 'Attendance', dr: 'حاضری', ps: 'حاضري' },
      },
    ],
  },
  {
    id: 'academic-assessment',
    icon: ClipboardList,
    label: { en: 'Assessment', dr: 'ارزیابی', ps: 'ارزونه' },
    items: [
      {
        href: '/academic/exams',
        icon: FileSignature,
        label: { en: 'Exams', dr: 'امتحانات', ps: 'ازموینې' },
        description: 'Schedule exams, define exam types, and manage exam sessions.',
      },
      {
        href: '/grades',
        icon: ClipboardList,
        label: { en: 'Results', dr: 'نتایج', ps: 'پایلې' },
      },
      {
        href: '/academic/certificates',
        icon: Award,
        label: { en: 'Certificates', dr: 'شهادت‌نامه‌ها', ps: 'سندونه' },
        description: 'Design and issue completion certificates to students.',
      },
    ],
  },
  {
    id: 'academic-library',
    icon: BookMarked,
    label: { en: 'Library', dr: 'کتابخانه', ps: 'کتابتون' },
    items: [
      {
        href: '/books',
        icon: BookMarked,
        label: { en: 'Library Books', dr: 'کتاب‌ها', ps: 'کتابونه' },
      },
    ],
  },
];

const admissionsGroups: SidebarGroup[] = [
  {
    id: 'admissions-intake',
    icon: FileInput,
    label: { en: 'Applications', dr: 'درخواست‌ها', ps: 'غوښتنلیکونه' },
    items: [
      {
        href: '/admissions/applications',
        icon: FileInput,
        label: { en: 'Applications', dr: 'درخواست‌ها', ps: 'غوښتنلیکونه' },
        description: 'Review incoming admission applications and their status.',
      },
      {
        href: '/students/create',
        icon: UserPlus,
        label: { en: 'Admission', dr: 'پذیرش شاگرد', ps: 'د زده‌کوونکي داخله' },
        exact: true,
      },
      {
        href: '/admissions/waiting-list',
        icon: Hourglass,
        label: { en: 'Waiting List', dr: 'لست انتظار', ps: 'د انتظار لست' },
        description: 'Track applicants waiting for an open seat in a program or class.',
      },
    ],
  },
  {
    id: 'admissions-placement',
    icon: ClipboardCheck,
    label: { en: 'Enrollment & Transfers', dr: 'ثبت‌نام و انتقالات', ps: 'نوم‌لیکنه او لېږدونه' },
    items: [
      {
        href: '/admissions/enrollment',
        icon: ClipboardCheck,
        label: { en: 'Student Enrollment', dr: 'ثبت‌نام شاگردان', ps: 'د زده‌کوونکو نوم‌لیکنه' },
        description: 'Convert accepted applications into enrolled students.',
      },
      {
        href: '/admissions/transfers',
        icon: ArrowLeftRight,
        label: { en: 'Transfers', dr: 'انتقالات', ps: 'لېږدونه' },
        description: 'Handle student transfers between branches, classes, and institutes.',
      },
    ],
  },
];

const financeGroups: SidebarGroup[] = [
  {
    id: 'finance-overview',
    icon: Gauge,
    label: { en: 'Overview', dr: 'نمای کلی', ps: 'عمومي کتنه' },
    items: [
      { href: '/finance', icon: Gauge, label: { en: 'Finance Dashboard', dr: 'داشبورد مالی', ps: 'مالي ډشبورډ' }, description: 'Revenue, expenses, cash, receivables, and recent journals.' },
    ],
  },
  {
    id: 'finance-fees',
    icon: Receipt,
    label: { en: 'Fees & Payments', dr: 'فیس و پرداخت', ps: 'فیس او تادیات' },
    items: [
      { href: '/finance/fee-structures', icon: ListTree, label: { en: 'Fee Structures', dr: 'ساختار فیس‌ها', ps: 'د فیسونو جوړښت' }, description: 'Define fee plans per program, level, and term.' },
      { href: '/finance/student-fees', icon: Receipt, label: { en: 'Student Fees', dr: 'فیس شاگردان', ps: 'د زده‌کوونکو فیسونه' }, description: 'Assign fees to students and track dues, discounts, and balances.' },
      { href: '/finance/invoices', icon: FileText, label: { en: 'Invoices & Credit Notes', dr: 'بل‌ها و اعتبارنامه‌ها', ps: 'بلونه او کریډیټ نوټونه' }, description: 'Issue invoices with currency, tax, and outstanding balances.' },
      { href: '/payments', icon: CreditCard, label: { en: 'Payments & Receipts', dr: 'پرداخت‌ها و رسیدها', ps: 'تادیات او رسیدونه' } },
      { href: '/finance/refunds', icon: RotateCcw, label: { en: 'Refunds & Discounts', dr: 'برگشتی و تخفیف', ps: 'بیرته ورکړه او تخفیف' }, description: 'Student refunds linked to original invoices and payments.' },
      { href: '/finance/customers', icon: Users, label: { en: 'Customers & Sponsors', dr: 'مشتریان و حامیان', ps: 'پیرودونکي او ملاتړي' }, description: 'Sponsor and other debtor receivable statements.' },
      { href: '/finance/income', icon: TrendingUp, label: { en: 'Income & Revenue', dr: 'عواید', ps: 'عواید' }, description: 'Record income from fees and other revenue sources.' },
      { href: '/finance/expenses', icon: TrendingDown, label: { en: 'Expenses', dr: 'مصارف', ps: 'لګښتونه' }, description: 'Record and categorize institute expenses.' },
    ],
  },
  {
    id: 'finance-accounting',
    icon: BookMarked,
    label: { en: 'Accounting', dr: 'حسابداری', ps: 'محاسبه' },
    items: [
      { href: '/finance/chart-of-accounts', icon: FolderTree, label: { en: 'Chart of Accounts', dr: 'جدول حساب‌ها', ps: 'د حسابونو چارټ' }, description: 'Organize accounts into assets, liabilities, equity, income, and expenses.' },
      { href: '/finance/mappings', icon: GitBranch, label: { en: 'Account Mapping', dr: 'نگاشت حساب‌ها', ps: 'د حسابونو نقشه' }, description: 'Map every transaction type to debit and credit accounts.' },
      { href: '/finance/accounts', icon: Wallet, label: { en: 'Accounts', dr: 'حساب‌ها', ps: 'حسابونه' }, description: 'Manage cash, bank, and ledger accounts with running balances.' },
      { href: '/finance/journals', icon: FileText, label: { en: 'Journal Entries', dr: 'اسناد حسابداری', ps: 'د حساب اسناد' }, description: 'Create balanced journals with approval and reversal.' },
      { href: '/finance/vouchers', icon: FileText, label: { en: 'Journal Vouchers', dr: 'واوچرها', ps: 'واوچرونه' }, description: 'Create payment, receipt, and journal vouchers.' },
      { href: '/finance/general-ledger', icon: BookMarked, label: { en: 'General Ledger', dr: 'دفتر کل', ps: 'عمومي لیجر' }, description: 'Trace posted debits and credits to their source vouchers.' },
      { href: '/finance/opening-balances', icon: Banknote, label: { en: 'Opening Balances', dr: 'مانده‌های افتتاحیه', ps: 'د پیل بیلانسونه' }, description: 'Review opening entries against the approved trial balance.' },
    ],
  },
  {
    id: 'finance-treasury',
    icon: Landmark,
    label: { en: 'Treasury & Payables', dr: 'خزانه و پرداختنی', ps: 'خزانه او پورونه' },
    items: [
      { href: '/finance/cash-bank', icon: Landmark, label: { en: 'Cash & Bank', dr: 'نقد و بانک', ps: 'نغد او بانک' }, description: 'AFN and USD cash, bank, deposits, and withdrawals.' },
      { href: '/finance/bank-reconciliation', icon: ClipboardCheck, label: { en: 'Bank Reconciliation', dr: 'تطبیق بانکی', ps: 'بانکي تطبیق' }, description: 'Match statements to posted bank books.' },
      { href: '/finance/payables', icon: FileInput, label: { en: 'Accounts Payable', dr: 'حساب‌های پرداختنی', ps: 'د ورکړې حسابونه' }, description: 'Supplier balances, due dates, and outstanding bills.' },
      { href: '/finance/purchases', icon: Truck, label: { en: 'Suppliers & Purchases', dr: 'تأمین‌کنندگان و خرید', ps: 'عرضه کوونکي او پیرود' }, description: 'Purchase invoices posted to inventory or expense and payables.' },
      { href: '/finance/payroll-accounting', icon: Banknote, label: { en: 'Payroll Accounting', dr: 'حسابداری معاشات', ps: 'د معاش محاسبه' }, description: 'Post existing payroll to salary expense and payables.' },
    ],
  },
  {
    id: 'finance-control',
    icon: Boxes,
    label: { en: 'Control & Funds', dr: 'کنترل و صندوق‌ها', ps: 'کنټرول او صندوقونه' },
    items: [
      { href: '/finance/budgets', icon: BarChart3, label: { en: 'Budgets', dr: 'بودجه', ps: 'بودیجه' }, description: 'Annual, monthly, department, and account budgets.' },
      { href: '/finance/inventory-accounting', icon: Boxes, label: { en: 'Inventory Accounting', dr: 'حسابداری موجودی', ps: 'د موجودۍ محاسبه' }, description: 'Inventory valuation and purchase journals.' },
      { href: '/finance/fixed-assets', icon: Building2, label: { en: 'Fixed Assets', dr: 'دارایی‌های ثابت', ps: 'ثابتې شتمنۍ' }, description: 'Asset register and depreciation posting.' },
      { href: '/finance/assets-inventory', icon: Boxes, label: { en: 'Assets & Inventory', dr: 'دارایی‌ها و انبار', ps: 'شتمنۍ او ګدام' }, description: 'Fixed-asset valuation, depreciation, stock value, and purchase commitments.' },
      { href: '/finance/funds', icon: Gem, label: { en: 'Donations & Funds', dr: 'کمک‌ها و صندوق‌ها', ps: 'مرستې او صندوقونه' }, description: 'Restricted donations, Zakat, Waqf, and scholarship funds.' },
      { href: '/finance/taxes', icon: Scale, label: { en: 'Taxes', dr: 'مالیات', ps: 'مالیه' }, description: 'Configurable tax rates and tax accounts.' },
      { href: '/finance/cost-centers', icon: Building2, label: { en: 'Cost Centers', dr: 'مراکز هزینه', ps: 'د لګښت مرکزونه' }, description: 'Departments, programs, courses, and branch dimensions.' },
    ],
  },
  {
    id: 'finance-period',
    icon: CalendarRange,
    label: { en: 'Currency & Period', dr: 'ارز و دوره', ps: 'اسعار او دوره' },
    items: [
      { href: '/finance/currencies', icon: Coins, label: { en: 'Currencies', dr: 'ارزها', ps: 'اسعار' }, description: 'Tenant currency setup and display precision.' },
      { href: '/finance/exchange-rates', icon: ArrowLeftRight, label: { en: 'Exchange Rates', dr: 'نرخ تبادله', ps: 'د تبادلې نرخونه' }, description: 'Manage tenant currency pairs and effective-dated exchange rates.' },
      { href: '/finance/fx', icon: ArrowLeftRight, label: { en: 'FX Gain / Loss', dr: 'سود و زیان اسعار', ps: 'د اسعارو ګټه او زیان' }, description: 'Realized FX journals and revaluation.' },
      { href: '/finance/fiscal-years', icon: CalendarRange, label: { en: 'Fiscal Years', dr: 'سال‌های مالی', ps: 'مالي کلونه' }, description: 'Set accounting year dates and reporting periods.' },
      { href: '/finance/fiscal-year-closing', icon: FileSignature, label: { en: 'Fiscal Year Closing', dr: 'بستن سال مالی', ps: 'د مالي کال بندول' }, description: 'Review ledger readiness for year-end closing.' },
      { href: '/finance/settings', icon: Cog, label: { en: 'Finance Settings', dr: 'تنظیمات مالی', ps: 'مالي تنظیمات' }, description: 'Posting controls and accounting audit trail.' },
    ],
  },
  {
    id: 'finance-reports',
    icon: BarChart3,
    label: { en: 'Finance Reports', dr: 'گزارشات مالی', ps: 'مالي راپورونه' },
    items: [
      { href: '/finance/reports', icon: BarChart3, label: { en: 'Accounting Reports', dr: 'گزارش‌های حسابداری', ps: 'د محاسبې راپورونه' }, description: 'Review trial balance, income and expense, and balance sheet.' },
      { ...financeReports, label: { en: 'Financial Reports', dr: 'گزارشات مالی', ps: 'مالي راپورونه' } },
    ],
  },
];

const hrGroups: SidebarGroup[] = [
  {
    id: 'hr-staff',
    icon: UserSearch,
    label: { en: 'Staff', dr: 'کارمندان', ps: 'کارکوونکي' },
    items: [
      {
        href: '/hr/staff',
        icon: UserSearch,
        label: { en: 'Employees', dr: 'کارمندان', ps: 'کارکوونکي' },
      },
      departments,
      {
        href: '/hr/designations',
        icon: IdCard,
        label: { en: 'Designations', dr: 'بست‌ها', ps: 'بستونه' },
        description: 'Manage job titles and designations for employees.',
      },
      {
        href: '/hr/contracts',
        icon: FileSignature,
        label: { en: 'Contracts', dr: 'قراردادها', ps: 'قراردادونه' },
        description: 'Track employee contracts, terms, and renewal dates.',
      },
      {
        href: '/hr/recruitment',
        icon: UserPlus,
        label: { en: 'Recruitment', dr: 'استخدام', ps: 'استخدام' },
      },
    ],
  },
  {
    id: 'hr-time',
    icon: CalendarCheck,
    label: { en: 'Attendance & Leave', dr: 'حاضری و رخصتی', ps: 'حاضري او رخصتي' },
    items: [
      {
        href: '/hr/attendance',
        icon: CalendarCheck,
        label: { en: 'Attendance', dr: 'حاضری', ps: 'حاضري' },
      },
      {
        href: '/leaves',
        icon: CalendarOff,
        label: { en: 'Leave', dr: 'رخصتی', ps: 'رخصتي' },
      },
    ],
  },
  {
    id: 'hr-pay',
    icon: Banknote,
    label: { en: 'Payroll', dr: 'معاشات', ps: 'معاشونه' },
    items: [
      {
        href: '/hr/payroll',
        icon: Banknote,
        label: { en: 'Payroll', dr: 'لیست معاشات', ps: 'د معاشونو لړلیک' },
        description: 'Run monthly payroll with allowances, deductions, and payslips.',
      },
      {
        href: '/salaries',
        icon: Coins,
        label: { en: 'Salaries', dr: 'معاشات', ps: 'معاشونه' },
      },
      hrReports,
      {
        href: '/compliance',
        icon: BadgeCheck,
        label: { en: 'Compliance', dr: 'تطبیق', ps: 'تطبیق' },
      },
    ],
  },
];

const communicationGroups: SidebarGroup[] = [
  {
    id: 'comm-broadcast',
    icon: Megaphone,
    label: { en: 'Broadcast', dr: 'اطلاع‌رسانی', ps: 'خبرتیا' },
    items: [
      {
        href: '/communication/announcements',
        icon: Megaphone,
        label: { en: 'Announcements', dr: 'اعلانات', ps: 'اعلانونه' },
      },
      {
        href: '/notifications',
        icon: Bell,
        label: { en: 'Notifications', dr: 'اعلان‌ها', ps: 'خبرتیاوې' },
      },
      {
        href: '/communication/sms',
        icon: MessageSquareText,
        label: { en: 'SMS', dr: 'پیام کوتاه', ps: 'لنډ پیغام' },
      },
      {
        href: '/communication/email',
        icon: Mail,
        label: { en: 'Email', dr: 'ایمیل', ps: 'برېښنالیک' },
      },
      {
        href: '/messaging',
        icon: MessagesSquare,
        label: { en: 'Messages', dr: 'پیام‌ها', ps: 'پیغامونه' },
        exact: true,
      },
      {
        href: '/messaging/new',
        icon: MessageSquarePlus,
        label: { en: 'New Conversation', dr: 'گفتگوی جدید', ps: 'نوې خبرې اترې' },
        description: 'Start a direct chat or create a group conversation.',
      },
      {
        href: '/ports/messaging-types',
        icon: MessageSquarePlus,
        label: { en: 'Messaging Types', dr: 'انواع پیام‌رسانی', ps: 'د پیغام ډولونه' },
      },
    ],
  },
  {
    id: 'comm-support',
    icon: Headphones,
    label: { en: 'Support', dr: 'پشتیبانی', ps: 'ملاتړ' },
    items: [
      {
        href: '/support',
        icon: Headphones,
        label: { en: 'Support Overview', dr: 'نمای کلی پشتیبانی', ps: 'د ملاتړ عمومي کتنه' },
        exact: true,
      },
      {
        href: '/support/call-center',
        icon: PhoneCall,
        label: { en: 'Call Center', dr: 'مرکز تماس', ps: 'د زنګ مرکز' },
      },
      {
        href: '/support/tickets',
        icon: Ticket,
        label: { en: 'Support Tickets', dr: 'تکت‌های پشتیبانی', ps: 'د ملاتړ ټکټونه' },
      },
      {
        href: '/support/messages',
        icon: Inbox,
        label: { en: 'Support Inbox', dr: 'صندوق پشتیبانی', ps: 'د ملاتړ صندوق' },
      },
      {
        href: '/support/social',
        icon: Share2,
        label: { en: 'Social Media', dr: 'رسانه‌های اجتماعی', ps: 'ټولنیزې رسنۍ' },
      },
      {
        href: '/feedback',
        icon: MessageSquare,
        label: { en: 'Feedback', dr: 'بازخورد', ps: 'فیډبیک' },
      },
    ],
  },
];

const reportsGroups: SidebarGroup[] = [
  {
    id: 'reports-academic',
    icon: GraduationCap,
    label: { en: 'Academic', dr: 'تعلیمی', ps: 'تعلیمي' },
    items: [
      {
        href: '/reports/academic',
        icon: GraduationCap,
        label: { en: 'Academic Reports', dr: 'گزارشات تعلیمی', ps: 'تعلیمي راپورونه' },
        description: 'Program, class, exam, and result reports.',
      },
      {
        href: '/reports/students',
        icon: Users,
        label: { en: 'Student Reports', dr: 'گزارشات شاگردان', ps: 'د زده‌کوونکو راپورونه' },
        description: 'Student enrollment, profile, and progress reports.',
      },
      {
        href: '/reports/guardians',
        icon: Contact,
        label: { en: 'Guardian Reports', dr: 'گزارشات سرپرست', ps: 'د سرپرست راپورونه' },
        description: 'Guardian coverage, linked students, and portal access status.',
      },
      {
        href: '/reports/enrollment',
        icon: UserPlus,
        label: { en: 'Enrollment Reports', dr: 'گزارشات ثبت‌نام', ps: 'د نوم‌لیکنې راپورونه' },
        description: 'Enrollment status trends, monthly counts, and period changes.',
      },
      {
        href: '/reports/attendance',
        icon: CalendarCheck,
        label: { en: 'Attendance Reports', dr: 'گزارشات حاضری', ps: 'د حاضرۍ راپورونه' },
        description: 'Daily, monthly, and per-class attendance reports.',
      },
      {
        href: '/analytics/enrollment',
        icon: BarChart3,
        label: { en: 'Enrollment Analytics', dr: 'تحلیل ثبت‌نام', ps: 'د نوم‌لیکنې تحلیل' },
        description: 'Enrollment trends by month, day, season, branch, and academic entities.',
      },
    ],
  },
  {
    id: 'reports-ops',
    icon: LineChart,
    label: { en: 'Operations', dr: 'عملیات', ps: 'عملیات' },
    items: [
      {
        href: '/analytics/branches',
        icon: Activity,
        label: { en: 'Branch Analytics', dr: 'تحلیل شعبه‌ها', ps: 'د څانګو تحلیل' },
        description: 'Branch KPIs, enrollment trends, book stats, and comparisons.',
      },
      {
        href: '/reports/branches',
        icon: GitBranch,
        label: { en: 'Branch Reports', dr: 'گزارشات شعبه‌ها', ps: 'د څانګو راپورونه' },
        description: 'Branch-level students, enrollments, and financial performance.',
      },
      financeReports,
      hrReports,
      inventoryReports,
    ],
  },
  {
    id: 'reports-all',
    icon: FileText,
    label: { en: 'All Reports', dr: 'همه گزارشات', ps: 'ټول راپورونه' },
    items: [
      {
        href: '/reports',
        icon: FileText,
        label: { en: 'All Reports', dr: 'همه گزارشات', ps: 'ټول راپورونه' },
        exact: true,
      },
      {
        href: '/observers',
        icon: Activity,
        label: { en: 'System Viewer', dr: 'بیننده سیستم', ps: 'سیسټم لیدونکی' },
        exact: true,
        description: 'Website, mobile app, and desktop EXE visitors with session details.',
      },
    ],
  },
];

const usersSecurityGroups: SidebarGroup[] = [
  {
    id: 'users-accounts',
    icon: Users,
    label: { en: 'Accounts', dr: 'حساب‌ها', ps: 'حسابونه' },
    items: [
      {
        href: '/users',
        icon: Users,
        label: { en: 'Users', dr: 'کاربران', ps: 'کاروونکي' },
        exact: true,
      },
      {
        href: '/id-cards',
        icon: IdCard,
        label: { en: 'ID Cards', dr: 'کارت هویت', ps: 'پېژند کارتونه' },
      },
      {
        href: '/users/roles',
        icon: Shield,
        label: { en: 'Roles', dr: 'نقش‌ها', ps: 'رولونه' },
      },
      {
        href: '/users/permissions',
        icon: KeyRound,
        label: { en: 'Permissions', dr: 'مجوزها', ps: 'اجازې' },
        description: 'Create module permissions. Assign them to roles from Roles.',
      },
      {
        href: '/users/deletion-requests',
        icon: UserX,
        label: { en: 'Deletion Requests', dr: 'درخواست‌های حذف حساب', ps: 'د حساب د ړنګولو غوښتنې' },
      },
    ],
  },
  {
    id: 'users-audit',
    icon: ScrollText,
    label: { en: 'Audit', dr: 'بازرسی', ps: 'بررسۍ' },
    items: [
      {
        href: '/logs',
        icon: ScrollText,
        label: { en: 'Activity Logs', dr: 'گزارش فعالیت‌ها', ps: 'د فعالیتونو لوګونه' },
      },
      {
        href: '/users/login-history',
        icon: History,
        label: { en: 'Login History', dr: 'تاریخچه ورود', ps: 'د ننوتلو تاریخچه' },
        description: 'Review sign-in history by user, device, and IP address.',
      },
      {
        href: '/observers/directory',
        icon: Contact,
        label: { en: 'Visitors', dr: 'بازدیدکنندگان', ps: 'لیدونکي' },
        description: 'Who opened the website, mobile app, or desktop EXE, with session details.',
      },
      {
        href: '/trash',
        icon: Trash2,
        label: { en: 'Trash', dr: 'سطل زباله', ps: 'کثافات' },
      },
    ],
  },
];

const systemGroups: SidebarGroup[] = [
  {
    id: 'system-general',
    icon: Settings,
    label: { en: 'General', dr: 'عمومی', ps: 'عمومي' },
    items: [
      {
        href: '/system/general',
        icon: Settings,
        label: { en: 'General Settings', dr: 'تنظیمات عمومی', ps: 'عمومي ترتیبات' },
        description: 'Institute name, contact details, branding, and defaults.',
      },
      {
        href: '/system/website',
        icon: Globe,
        label: { en: 'Website Content', dr: 'محتوای ویب‌سایت', ps: 'د وېبپاڼې منځپانګه' },
        description: 'Edit every public page: home, businesses, features, modules, pricing, docs, download, and about.',
      },
      {
        href: '/system/localization',
        icon: Globe,
        label: { en: 'Localization', dr: 'بومی‌سازی', ps: 'محلي کول' },
        description: 'Time zone, date format, currency, and calendar preferences.',
      },
      {
        href: '/system/languages',
        icon: Languages,
        label: { en: 'Languages', dr: 'زبان‌ها', ps: 'ژبې' },
        description: 'Enable interface languages and manage translations.',
      },
      {
        href: '/ports/plans',
        icon: Gem,
        label: { en: 'Subscription / Plan', dr: 'اشتراک / پلان', ps: 'ګډون / پلان' },
      },
    ],
  },
  {
    id: 'system-modules',
    icon: SlidersHorizontal,
    label: { en: 'Module Settings', dr: 'تنظیمات ماژول', ps: 'د ماډل ترتیبات' },
    items: [
      {
        href: '/system/academic',
        icon: GraduationCap,
        label: { en: 'Academic Settings', dr: 'تنظیمات تعلیمی', ps: 'تعلیمي ترتیبات' },
        description: 'Grading scales, pass marks, and attendance rules.',
      },
      {
        href: '/system/finance',
        icon: Landmark,
        label: { en: 'Finance Settings', dr: 'تنظیمات مالی', ps: 'مالي ترتیبات' },
        description: 'Currencies, tax, invoice numbering, and payment methods.',
      },
      {
        href: '/system/notifications',
        icon: BellRing,
        label: { en: 'Notification Settings', dr: 'تنظیمات اعلان‌ها', ps: 'د خبرتیاوو ترتیبات' },
        description: 'Choose which events send in-app, SMS, and email notifications.',
      },
      {
        href: '/system/session-management',
        icon: KeyRound,
        label: { en: 'Session Management', dr: 'مدیریت نشست', ps: 'د ناستې مدیریت' },
        description: 'Set when users must sign in again to verify their identity.',
      },
    ],
  },
  {
    id: 'system-integrations',
    icon: Plug,
    label: { en: 'Integrations', dr: 'ادغام‌ها', ps: 'یوځای کېدنې' },
    items: [
      {
        href: '/system/integrations',
        icon: Plug,
        label: { en: 'Integrations', dr: 'ادغام‌ها', ps: 'یوځای کېدنې' },
        description: 'Connect SMS gateways, email providers, and payment services.',
      },
      {
        href: '/system/ai',
        icon: Bot,
        label: { en: 'AI Management', dr: 'مدیریت هوش مصنوعی', ps: 'د مصنوعي ځيرکتيا مدیریت' },
        requires: 'aiPlatformAdmin',
      },
    ],
  },
];

export const SIDEBAR_SECTIONS: SidebarSection[] = [
  {
    id: 'organization',
    icon: Building2,
    label: { en: 'Organization', dr: 'سازمان', ps: 'سازمان' },
    items: organizationGroups.flatMap((group) => group.items),
    groups: organizationGroups,
  },
  {
    id: 'academic',
    icon: GraduationCap,
    label: { en: 'Academic', dr: 'تعلیمی', ps: 'تعلیمي' },
    items: academicGroups.flatMap((group) => group.items),
    groups: academicGroups,
  },
  {
    id: 'admissions',
    icon: UserPlus,
    label: { en: 'Admissions', dr: 'پذیرش', ps: 'داخلې' },
    items: admissionsGroups.flatMap((group) => group.items),
    groups: admissionsGroups,
  },
  {
    id: 'finance',
    icon: Landmark,
    label: { en: 'Finance', dr: 'مالی', ps: 'مالي' },
    items: financeGroups.flatMap((group) => group.items),
    groups: financeGroups,
  },
  {
    id: 'hr',
    icon: Briefcase,
    label: { en: 'HR', dr: 'منابع بشری', ps: 'بشري منابع' },
    items: hrGroups.flatMap((group) => group.items),
    groups: hrGroups,
  },
  {
    id: 'inventory',
    icon: Boxes,
    label: { en: 'Asset & Inventory', dr: 'دارایی و انبار', ps: 'شتمنۍ او ګدام' },
    items: inventoryGroups.flatMap((group) => group.items),
    groups: inventoryGroups,
  },
  {
    id: 'communication',
    icon: MessagesSquare,
    label: { en: 'Communication', dr: 'ارتباطات', ps: 'اړیکې' },
    items: communicationGroups.flatMap((group) => group.items),
    groups: communicationGroups,
  },
  {
    id: 'reports',
    icon: BarChart3,
    label: { en: 'Reports', dr: 'گزارشات', ps: 'راپورونه' },
    items: reportsGroups.flatMap((group) => group.items),
    groups: reportsGroups,
  },
  {
    id: 'users-security',
    icon: UserCog,
    label: { en: 'Users & Security', dr: 'کاربران و امنیت', ps: 'کاروونکي او امنیت' },
    items: usersSecurityGroups.flatMap((group) => group.items),
    groups: usersSecurityGroups,
  },
  {
    id: 'system',
    icon: Cog,
    label: { en: 'System', dr: 'سیستم', ps: 'سیسټم' },
    items: systemGroups.flatMap((group) => group.items),
    groups: systemGroups,
  },
  {
    id: 'settings',
    icon: Settings,
    label: { en: 'Settings', dr: 'تنظیمات', ps: 'ترتیبات' },
    items: settingsGroups.flatMap((group) => group.items),
    groups: settingsGroups,
  },
];

export function isNavItemActive(pathname: string, item: Pick<SidebarItem, 'href' | 'exact'>) {
  if (pathname === item.href) return true;
  return !item.exact && pathname.startsWith(`${item.href}/`);
}

export function findNavItem(href: string): SidebarItem | undefined {
  for (const section of SIDEBAR_SECTIONS) {
    const item = section.items.find((i) => i.href === href);
    if (item) return item;
  }
  return undefined;
}

export function findNavSection(href: string): SidebarSection | undefined {
  return SIDEBAR_SECTIONS.find((section) => section.items.some((i) => i.href === href));
}

/** Modules listed in the sidebar that do not have a page yet. */
export function findPlannedNavItem(href: string): SidebarItem | undefined {
  const item = findNavItem(href);
  return item?.description ? item : undefined;
}

/** `generateStaticParams` for a `[slug]` placeholder route under `prefix` (e.g. `/finance`). */
export function plannedModuleParams(prefix: string): { slug: string }[] {
  const seen = new Set<string>();
  for (const section of SIDEBAR_SECTIONS) {
    for (const item of section.items) {
      if (!item.description || !item.href.startsWith(`${prefix}/`)) continue;
      const slug = item.href.slice(prefix.length + 1);
      if (!slug.includes('/')) seen.add(slug);
    }
  }
  return [...seen].map((slug) => ({ slug }));
}

export function plannedModuleMetadata(path: string): Metadata {
  const item = findPlannedNavItem(path);
  return privateAppPageMetadata(
    item?.label.en ?? 'Module',
    item?.description ?? 'This Pouyan module is coming soon.',
    path
  );
}
