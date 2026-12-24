import { t, type PageGuide } from './types';

const fin = t('Finance', 'مالی', 'مالي');

export const FINANCE_PAGE_GUIDES: PageGuide[] = [
  {
    href: '/finance',
    section: fin,
    title: t('Finance Dashboard', 'داشبورد مالی', 'مالي ډشبورډ'),
    why: t(
      'The finance dashboard is the control room for money. It exists so leadership can see cash, receivables, revenue, expenses, and recent journals without opening every ledger page. It reads posted books, not unofficial notes.',
      'داشبورد مالی اتاق کنترول پول است. ساخته شد تا رهبری نقد، دریافتنی، عاید، مصرف و اسناد اخیر را بدون باز کردن همه صفحات دفتر ببیند. این صفحه دفاتر ثبت‌شده را می‌خواند، نه یادداشت غیررسمی.',
      'مالي ډشبورډ د پیسو کنټرول خونه ده. جوړ شوی ترڅو رهبري نغدي، ترلاسه کېدونکي، عواید، لګښت او وروستي اسناد پرته له ټولو لیجر پاڼو وویني. دا پاڼه ثبت شوي کتابونه لولي، غیر رسمي یادښتونه نه.'
    ),
    how: t(
      'Open Finance → Overview. First initialize the institute finance template if the chart is empty. Then review cards and jump to fees, cash, or reports. Unposted operational entries will not yet appear in accounting totals.',
      'مالی → نمای کلی را باز کنید. اگر جدول حساب خالی است اول قالب مالی مؤسسه را راه‌اندازی کنید. بعد کارت‌ها را ببینید و به فیس، نقد یا گزارش بروید. ثبت‌های عملیاتی ارسال‌نشده هنوز در جمع حسابداری ظاهر نمی‌شوند.',
      'مالي → عمومي کتنه پرانیزئ. که د حسابونو چارټ خالي وي لومړی د مؤسسې مالي قالب پیل کړئ. بیا کارتونه وګورئ او فیس، نغدي یا راپور ته لاړ شئ. نه ثبت شوي عملیاتي ثبتونه لا د محاسبې په ټولګه کې نه راځي.'
    ),
    related: ['/finance/chart-of-accounts', '/finance/student-fees', '/finance/reports', '/payments'],
  },
  {
    href: '/finance/fee-structures',
    section: fin,
    title: t('Fee Structures', 'ساختار فیس‌ها', 'د فیسونو جوړښت'),
    why: t(
      'Fee structures define the official price of a program, level, or term. Without this catalog, student fees would be typed by hand and invoices would not match institute policy.',
      'ساختار فیس قیمت رسمی برنامه، سطح یا ترم را تعریف می‌کند. بدون این فهرست، فیس شاگرد دستی نوشته می‌شد و بل با پالیسی مؤسسه مطابقت نمی‌داشت.',
      'د فیس جوړښت د پروګرام، کچې یا ترم رسمي بیه ټاکي. پرته له دې لړلیک د زده‌کوونکي فیس لاسي لیکل کېده او بل به د مؤسسې له پالیسۍ سره سمون نه درلود.'
    ),
    how: t(
      'Create a structure with currency, amount, and academic scope, then assign it from Student Fees. Changes affect future assignments; already issued invoices stay as recorded.',
      'ساختار را با ارز، مبلغ و محدوده تعلیمی بسازید و بعد از فیس شاگردان تعیین کنید. تغییرها روی تعیین‌های آینده اثر دارد؛ بل‌های صادرشده همان‌طور که ثبت شده‌اند می‌مانند.',
      'جوړښت د اسعارو، مبلغ او تعلیمي ساحې سره جوړ کړئ او بیا له د زده‌کوونکو فیسونو وټاکئ. بدلونونه پر راتلونکو ټاکنو اغېز لري؛ صادر شوي بلونه هماغسې پاتې کېږي.'
    ),
    related: ['/finance/student-fees', '/courses', '/organization/terms', '/finance/invoices'],
  },
  {
    href: '/finance/student-fees',
    section: fin,
    title: t('Student Fees', 'فیس شاگردان', 'د زده‌کوونکو فیسونه'),
    why: t(
      'Student fees attach a fee plan to a real student. This is the receivable starting point: dues, discounts, and balances live here before invoices and payments.',
      'فیس شاگرد یک پلان فیس را به شاگرد واقعی وصل می‌کند. این نقطه آغاز دریافتنی است: بدهی، تخفیف و مانده پیش از بل و پرداخت اینجا زندگی می‌کند.',
      'د زده‌کوونکي فیس د فیس پلان له ریښتیني زده‌کوونکي سره تړي. دا د ترلاسه کېدونکو پیل دی: پور، تخفیف او بیلانس له بل او تادیې مخکې دلته وي.'
    ),
    how: t(
      'Select a student, assign the structure, apply discount or scholarship if policy allows, then raise an invoice. Track remaining balance until Payments clears it.',
      'شاگرد را انتخاب کنید، ساختار را تعیین کنید، در صورت اجازه پالیسی تخفیف یا بورسیه بدهید و بعد بل صادر کنید. مانده را تا وقتی پرداخت آن را تسویه کند پیگیری کنید.',
      'زده‌کوونکی وټاکئ، جوړښت وټاکئ، که پالیسي اجازه ورکړي تخفیف یا بورس ورکړئ او بیا بل صادر کړئ. پاتې بیلانس تعقیب کړئ تر هغه چې تادیه یې تصفیه کړي.'
    ),
    related: ['/students', '/finance/fee-structures', '/finance/invoices', '/payments'],
  },
  {
    href: '/finance/invoices',
    section: fin,
    title: t('Invoices & Credit Notes', 'بل‌ها و اعتبارنامه‌ها', 'بلونه او کریډیټ نوټونه'),
    why: t(
      'Invoices are the legal claim for tuition and other charges. Credit notes reverse or reduce that claim. Accounting posts earned revenue to student receivable 1100 when the invoice is recognized.',
      'بل ادعای قانونی فیس و سایر هزینه‌ها است. اعتبارنامه آن ادعا را برمی‌گرداند یا کم می‌کند. حسابداری هنگام تحقق بل، عاید را به دریافتنی شاگرد ۱۱۰۰ ثبت می‌کند.',
      'بل د فیس او نورو لګښتونو قانوني ادعا ده. کریډیټ نوټ هغه ادعا بېرته یا کموي. محاسبه د بل د تحقق پر مهال عواید د زده‌کوونکي ۱۱۰0 ترلاسه کېدونکو ته ثبتوي.'
    ),
    how: t(
      'Issue an invoice from a student fee or directly, choose currency, and review status. Use a credit note instead of deleting a posted invoice. Payments reduce the remaining balance.',
      'بل را از فیس شاگرد یا مستقیم صادر کنید، ارز را انتخاب کنید و وضعیت را ببینید. به‌جای حذف بل ثبت‌شده از اعتبارنامه استفاده کنید. پرداخت‌ها مانده را کم می‌کنند.',
      'بل د زده‌کوونکي له فیس یا مستقیم صادر کړئ، اسعار وټاکئ او وضعیت وګورئ. د ثبت شوي بل د ړنګولو پر ځای کریډیټ نوټ وکاروئ. تادیات پاتې بیلانس کموي.'
    ),
    related: ['/finance/student-fees', '/payments', '/finance/refunds', '/finance/journals'],
  },
  {
    href: '/payments',
    section: fin,
    title: t('Payments & Receipts', 'پرداخت‌ها و رسیدها', 'تادیات او رسیدونه'),
    why: t(
      'Payments record money actually received. The page exists so cashiers can issue receipts and so the books can debit cash or bank and credit student receivable.',
      'پرداخت پولی را ثبت می‌کند که واقعاً دریافت شده. صفحه برای این است که صندوقدار رسید بدهد و دفاتر نقد یا بانک را بدهکار و دریافتنی شاگرد را بستانکار کنند.',
      'تادیه هغه پیسې ثبتوي چې واقعاً ترلاسه شوې. پاڼه د دې لپاره ده چې صندوقدار رسید ورکړي او کتابونه نغدي یا بانک ډېبټ او د زده‌کوونکي ترلاسه کېدونکي کرېډیټ کړي.'
    ),
    how: t(
      'Open the student invoice, enter amount and method (cash, bank, online), and print the receipt. A successful payment posts through account mapping. Do not edit a posted receipt; reverse it if it was wrong.',
      'بل شاگرد را باز کنید، مبلغ و روش (نقد، بانک، آنلاین) را وارد کنید و رسید چاپ کنید. پرداخت موفق از طریق نگاشت حساب ثبت می‌شود. رسید ثبت‌شده را ویرایش نکنید؛ اگر اشتباه بود آن را برگشت دهید.',
      'د زده‌کوونکي بل پرانیزئ، مبلغ او طریقه (نغدي، بانک، انلاین) ولیکئ او رسید چاپ کړئ. بریالۍ تادیه د حساب د نقشې له لارې ثبتېږي. ثبت شوی رسید مه سموئ؛ که غلط وي بېرته یې وګرځوئ.'
    ),
    related: ['/finance/invoices', '/finance/cash-bank', '/finance/journals', '/finance/fx'],
  },
  {
    href: '/finance/refunds',
    section: fin,
    title: t('Refunds & Discounts', 'برگشتی و تخفیف', 'بیرته ورکړه او تخفیف'),
    why: t(
      'Refunds and discounts reduce what the institute keeps. They exist so waivers and returned money stay linked to the original invoice instead of disappearing into a cash drawer.',
      'برگشتی و تخفیف آنچه مؤسسه نگه می‌دارد را کم می‌کند. ساخته شد تا معافیت و پول برگشتی به بل اصلی وصل بماند و در صندوق ناپدید نشود.',
      'بیرته ورکړه او تخفیف هغه څه کموي چې مؤسسه یې ساتي. جوړ شوي ترڅو معافیت او بېرته ورکړل شوې پیسې له اصلي بل سره وتړل شي او په صندوق کې ورکې نه شي.'
    ),
    how: t(
      'Select the original invoice or payment, enter the refund or discount reason, and post. Paid refunds reduce cash; unpaid reversals reduce receivable. Discounts hit contra-revenue accounts 4400 or 4410.',
      'بل یا پرداخت اصلی را انتخاب کنید، دلیل برگشتی یا تخفیف را وارد کنید و ثبت کنید. برگشتی پرداخت‌شده نقد را کم می‌کند؛ برگشت پرداخت‌نشده دریافتنی را کم می‌کند. تخفیف به حساب‌های کاهنده عاید ۴۴۰۰ یا ۴۴۱۰ می‌رود.',
      'اصلي بل یا تادیه وټاکئ، د بیرته ورکړې یا تخفیف دلیل ولیکئ او ثبت کړئ. تادیه شوې بیرته ورکړه نغدي کموي؛ نه تادیه شوې بیرته ګرځېدنه ترلاسه کېدونکي کموي. تخفیف د عوایدو کمونکو حسابونو ۴۴۰۰ یا ۴۴۱۰ ته ځي.'
    ),
    related: ['/finance/invoices', '/payments', '/finance/funds', '/finance/journals'],
  },
  {
    href: '/finance/customers',
    section: fin,
    title: t('Customers & Sponsors', 'مشتریان و حامیان', 'پیرودونکي او ملاتړي'),
    why: t(
      'Not every receivable is a student. Sponsors, donors’ partners, and other customers need their own statements so 1110 and 1120 stay clean.',
      'هر دریافتنی شاگرد نیست. حامیان، شریکان و سایر مشتریان به صورت‌حساب خود نیاز دارند تا ۱۱۱۰ و ۱۱۲۰ پاک بماند.',
      'هر ترلاسه کېدونکی زده‌کوونکی نه دی. ملاتړي، شریکان او نور پیرودونکي خپل حساب ته اړتیا لري ترڅو ۱۱۱۰ او ۱۱۲0 پاک پاتې شي.'
    ),
    how: t(
      'Create the sponsor or customer, issue invoices if needed, and collect payments. Review the statement before year-end.',
      'حامی یا مشتری را بسازید، در صورت نیاز بل صادر کنید و پرداخت بگیرید. پیش از پایان سال صورت‌حساب را ببینید.',
      'ملاتړی یا پیرودونکی جوړ کړئ، که اړتیا وي بل صادر کړئ او تادیه واخلئ. له کال پای مخکې حساب وګورئ.'
    ),
    related: ['/finance/invoices', '/payments', '/finance/general-ledger'],
  },
  {
    href: '/finance/income',
    section: fin,
    title: t('Income & Revenue', 'عواید', 'عواید'),
    why: t(
      'This page records non-tuition income such as book sales, events, rent, or other services. Tuition normally starts from student fees and invoices.',
      'این صفحه عاید غیر از فیس مانند فروش کتاب، رویداد، کرایه یا سایر خدمات را ثبت می‌کند. فیس معمولاً از فیس شاگرد و بل آغاز می‌شود.',
      'دا پاڼه له فیس پرته عواید لکه د کتاب پلور، پیښه، کرایه یا نور خدمتونه ثبتوي. فیس معمولاً د زده‌کوونکي له فیس او بل پیلېږي.'
    ),
    how: t(
      'Enter the income source, amount, currency, and cash or bank account. The engine posts to the mapped revenue account.',
      'منبع عاید، مبلغ، ارز و حساب نقد یا بانک را وارد کنید. موتور به حساب عاید نگاشت‌شده ثبت می‌کند.',
      'د عوایدو سرچینه، مبلغ، اسعار او نغدي یا بانک حساب ولیکئ. انجن یې نقشه‌شوي عوایدو حساب ته ثبتوي.'
    ),
    related: ['/finance/invoices', '/finance/cash-bank', '/finance/reports'],
  },
  {
    href: '/finance/expenses',
    section: fin,
    title: t('Expenses', 'مصارف', 'لګښتونه'),
    why: t(
      'Expenses capture institute spending: rent, utilities, teaching supplies, and similar costs. They exist so cash leaving the drawer becomes a classified expense, not an unexplained withdrawal.',
      'مصارف خرج مؤسسه را می‌گیرد: کرایه، خدمات، لوازم تدریس و هزینه‌های مشابه. ساخته شد تا پولی که از صندوق می‌رود مصرف طبقه‌بندی‌شده شود، نه برداشت بی‌دلیل.',
      'لګښتونه د مؤسسې لګښت نیسي: کرایه، خدمتونه، تدریسي توکي او ورته لګښتونه. جوړ شوي ترڅو هغه پیسې چې له صندوق ځي طبقه بندي شوی لګښت شي، نه بې دلیله ایستل.'
    ),
    how: t(
      'Choose category, amount, payment method, and date. Paid expenses credit cash or bank; unpaid expenses create a payable. Categories map to accounts such as 5101 rent or 5401 office.',
      'دسته، مبلغ، روش پرداخت و تاریخ را انتخاب کنید. مصرف پرداخت‌شده نقد یا بانک را بستانکار می‌کند؛ مصرف پرداخت‌نشده پرداختنی می‌سازد. دسته‌ها به حساب‌هایی مانند کرایه ۵۱۰۱ یا اداری ۵۴۰۱ نگاشت می‌شوند.',
      'کټګوري، مبلغ، د تادیې طریقه او نېټه وټاکئ. تادیه شوی لګښت نغدي یا بانک کرېډیټ کوي؛ نه تادیه شوی لګښت د ورکړې حساب جوړوي. کټګورۍ حسابونو لکه کرایه ۵۱۰۱ یا دفتر ۵۴۰۱ ته نقشې کېږي.'
    ),
    related: ['/finance/cash-bank', '/finance/payables', '/finance/cost-centers', '/finance/journals'],
  },
  {
    href: '/finance/chart-of-accounts',
    section: fin,
    title: t('Chart of Accounts', 'جدول حساب‌ها', 'د حسابونو چارټ'),
    why: t(
      'The chart is the skeleton of accounting. Codes 1000–1999 are assets, 2000–2999 liabilities, 3000–3999 equity and funds, 4000–4999 revenue, and 5000–5999 expenses. Group accounts organize; only posting accounts receive journals.',
      'جدول اسکلت حسابداری است. کدهای ۱۰۰۰–۱۹۹۹ دارایی، ۲۰۰۰–۲۹۹۹ بدهی، ۳۰۰۰–۳۹۹۹ سرمایه و صندوق، ۴۰۰۰–۴۹۹۹ عاید و ۵۰۰۰–۵۹۹۹ مصرف است. حساب گروهی سازمان می‌دهد؛ فقط حساب ثبت‌پذیر سند می‌گیرد.',
      'چارټ د محاسبې اسکلیټ دی. کوډونه ۱۰۰۰–۱۹۹۹ شتمنۍ، ۲۰۰۰–۲۹۹۹ پورونه، ۳۰۰۰–۳۹۹۹ پانګه او صندوقونه، ۴۰۰۰–۴۹۹۹ عواید او ۵۰۰۰–۵۹۹۹ لګښتونه دي. ډله‌ییز حساب تنظیم کوي؛ یوازې د ثبت حساب سند اخلي.'
    ),
    how: t(
      'Initialize finance first so the template chart is created. Add a child account only under the correct parent. Do not post to group accounts. Inactive accounts cannot receive new journals.',
      'اول مالی را راه‌اندازی کنید تا جدول قالب ساخته شود. حساب فرزند را فقط زیر والد درست اضافه کنید. به حساب گروهی ثبت نکنید. حساب غیرفعال سند جدید نمی‌گیرد.',
      'لومړی مالي پیل کړئ ترڅو د قالب چارټ جوړ شي. فرعي حساب یوازې د سم مور لاندې زیات کړئ. ډله‌ییز حساب ته مه ثبتوئ. غیر فعال حساب نوی سند نه اخلي.'
    ),
    related: ['/finance/accounts', '/finance/mappings', '/finance/general-ledger', '/finance/settings'],
  },
  {
    href: '/finance/mappings',
    section: fin,
    title: t('Account Mapping', 'نگاشت حساب‌ها', 'د حسابونو نقشه'),
    why: t(
      'Mapping tells the engine which debit and credit accounts to use for each business event: tuition invoice, cash payment, payroll, purchase, donation, FX, and more. Staff should not pick accounts by memory on every cashier screen.',
      'نگاشت به موتور می‌گوید برای هر رویداد کاری کدام حساب بدهکار و بستانکار استفاده شود: بل فیس، پرداخت نقد، معاش، خرید، کمک، اسعار و بیشتر. کارمند نباید در هر صفحه صندوقداری حساب را از حافظه انتخاب کند.',
      'نقشه انجن ته وايي چې د هرې کاري پیښې لپاره کوم ډېبټ او کرېډیټ حساب وکارول شي: د فیس بل، نغدي تادیه، معاش، پېرود، مرسته، اسعار او نور. کارکوونکی باید په هره صندوقدارۍ پاڼه حساب له حافظې ونه ټاکي.'
    ),
    how: t(
      'After initialization, review each mapping. Change a mapping only when the chart and policy require it. Broken mappings stop automatic journals even if the operational receipt saved.',
      'بعد از راه‌اندازی هر نگاشت را ببینید. نگاشت را فقط وقتی عوض کنید که جدول و پالیسی لازم بداند. نگاشت خراب سند خودکار را متوقف می‌کند حتی اگر رسید عملیاتی ذخیره شده باشد.',
      'له پیل وروسته هره نقشه وګورئ. نقشه یوازې هغه وخت بدل کړئ چې چارټ او پالیسي یې غواړي. خرابه نقشه اتومات سند دروي حتی که عملیاتي رسید خوندي شوی وي.'
    ),
    related: ['/finance/chart-of-accounts', '/finance/journals', '/finance/settings'],
  },
  {
    href: '/finance/accounts',
    section: fin,
    title: t('Accounts', 'حساب‌ها', 'حسابونه'),
    why: t(
      'This operational accounts list shows cash, bank, and ledger accounts with running balances used by cashiers and accountants.',
      'این فهرست عملیاتی حساب‌ها نقد، بانک و حساب‌های دفتر را با مانده جاری نشان می‌دهد که صندوقدار و حسابدار استفاده می‌کنند.',
      'دا عملیاتي لړلیک نغدي، بانک او لیجر حسابونه د روان بیلانس سره ښيي چې صندوقدار او محاسب یې کاروي.'
    ),
    how: t(
      'Open an account to see balance and activity. Official double-entry detail remains in the general ledger and journals.',
      'حساب را باز کنید تا مانده و فعالیت را ببینید. جزئیات رسمی دوطرفه در دفتر کل و اسناد می‌ماند.',
      'حساب پرانیزئ ترڅو بیلانس او فعالیت وګورئ. رسمي دوه اړخیزه تفصیل په عمومي لیجر او اسنادو کې پاتې کېږي.'
    ),
    related: ['/finance/chart-of-accounts', '/finance/cash-bank', '/finance/general-ledger'],
  },
  {
    href: '/finance/journals',
    section: fin,
    title: t('Journal Entries', 'اسناد حسابداری', 'د حساب اسناد'),
    why: t(
      'Journals are the official double-entry record. Every posted debit must equal credit in base currency. Posted journals are immutable so the books cannot be silently rewritten.',
      'اسناد سابقه رسمی دوطرفه است. هر بدهکار ثبت‌شده باید در ارز پایه با بستانکار برابر باشد. سند ثبت‌شده تغییرناپذیر است تا دفاتر بی‌صدا بازنویسی نشوند.',
      'اسناد رسمي دوه اړخیز ریکارډ دی. هر ثبت شوی ډېبټ باید په بنسټیزو اسعارو له کرېډیټ سره برابر وي. ثبت شوی سند بدلېدونکی نه دی ترڅو کتابونه په پټه بیا ونه لیکل شي.'
    ),
    how: t(
      'Create a balanced journal, review, and post. To correct a posted journal, reverse it and post a new one. Automatic journals also appear here from payments, invoices, payroll, and purchases.',
      'سند متوازن بسازید، بررسی و ثبت کنید. برای اصلاح سند ثبت‌شده آن را برگشت دهید و سند جدید ثبت کنید. اسناد خودکار از پرداخت، بل، معاش و خرید نیز اینجا ظاهر می‌شوند.',
      'متوازن سند جوړ کړئ، وڅېړئ او ثبت کړئ. د ثبت شوي سند د سمون لپاره یې بېرته وګرځوئ او نوی سند ثبت کړئ. اتومات اسناد له تادیې، بل، معاش او پېرود څخه هم دلته راځي.'
    ),
    related: ['/finance/vouchers', '/finance/general-ledger', '/finance/mappings', '/finance/reports'],
  },
  {
    href: '/finance/vouchers',
    section: fin,
    title: t('Journal Vouchers', 'واوچرها', 'واوچرونه'),
    why: t(
      'Vouchers are the printable and reviewable face of journals: payment, receipt, and journal vouchers that staff can approve and archive.',
      'واوچر چهره قابل چاپ و بررسی اسناد است: واوچر پرداخت، رسید و حسابداری که کارمند می‌تواند تأیید و آرشیف کند.',
      'واوچر د اسنادو د چاپ او کتنې مخ دی: د تادیې، رسید او حساب واوچر چې کارکوونکی یې تایید او آرشیف کولی شي.'
    ),
    how: t(
      'Create or open a voucher, check lines, and keep the number for audit. The ledger still depends on the underlying posted journal.',
      'واوچر بسازید یا باز کنید، سطرها را بررسی کنید و شماره را برای بازرسی نگه دارید. دفتر همچنان به سند ثبت‌شده زیرین وابسته است.',
      'واوچر جوړ یا پرانیزئ، کرښې وڅېړئ او شمېره د بررسۍ لپاره وساتئ. لیجر لا هم پر لاندې ثبت شوي سند ولاړ دی.'
    ),
    related: ['/finance/journals', '/payments', '/finance/expenses'],
  },
  {
    href: '/finance/general-ledger',
    section: fin,
    title: t('General Ledger', 'دفتر کل', 'عمومي لیجر'),
    why: t(
      'The general ledger traces every posted debit and credit back to its source voucher. It exists so auditors can prove a balance, not just see a total.',
      'دفتر کل هر بدهکار و بستانکار ثبت‌شده را به واوچر منبع برمی‌گرداند. ساخته شد تا بازرس مانده را ثابت کند، نه فقط جمع را ببیند.',
      'عمومي لیجر هر ثبت شوی ډېبټ او کرېډیټ خپل سرچینې واوچر ته بېرته راولي. جوړ شوی ترڅو پلټونکی بیلانس ثابت کړي، یوازې ټولګه ونه ویني.'
    ),
    how: t(
      'Filter by account, date, and currency. Open a line to reach the journal. Trial balance and financial statements are built from this posted history.',
      'بر اساس حساب، تاریخ و ارز فیلتر کنید. سطر را باز کنید تا به سند برسید. تراز آزمایشی و صورت‌های مالی از همین تاریخ ثبت‌شده ساخته می‌شوند.',
      'د حساب، نېټې او اسعارو له مخې فلټر کړئ. کرښه پرانیزئ ترڅو سند ته ورسېږئ. ازمایښتي بیلانس او مالي راپورونه له همدې ثبت شوې تاریخچې جوړېږي.'
    ),
    related: ['/finance/journals', '/finance/reports', '/finance/chart-of-accounts'],
  },
  {
    href: '/finance/opening-balances',
    section: fin,
    title: t('Opening Balances', 'مانده‌های افتتاحیه', 'د پیل بیلانسونه'),
    why: t(
      'Opening balances bring last year’s approved trial balance into the new books. Without them, cash, receivables, and equity start at zero and statements lie.',
      'مانده افتتاحیه تراز آزمایشی تأییدشده سال قبل را به دفاتر جدید می‌آورد. بدون آن نقد، دریافتنی و سرمایه از صفر آغاز می‌شود و صورت‌ها نادرست می‌شوند.',
      'د پیل بیلانس د تېر کال تایید شوی ازمایښتي بیلانس نویو کتابونو ته راوړي. پرته له هغه نغدي، ترلاسه کېدونکي او پانګه له صفر پیلېږي او راپورونه ناسم کېږي.'
    ),
    how: t(
      'Enter or import opening lines that balance, then post the opening journal. Review against the previous year trial balance before daily work starts.',
      'سطرهای افتتاحیه متوازن را وارد یا واردسازی کنید و بعد سند افتتاحیه را ثبت کنید. پیش از کار روزانه با تراز سال قبل تطبیق دهید.',
      'متوازنې د پیل کرښې ولیکئ یا راوړئ او بیا د پیل سند ثبت کړئ. له ورځني کار مخکې یې د تېر کال له بیلانس سره تطبیق کړئ.'
    ),
    related: ['/finance/fiscal-years', '/finance/chart-of-accounts', '/finance/reports'],
  },
  {
    href: '/finance/cash-bank',
    section: fin,
    title: t('Cash & Bank', 'نقد و بانک', 'نغد او بانک'),
    why: t(
      'Cash and bank pages manage AFN and USD drawers, bank accounts, deposits, withdrawals, and charges. Liquidity is the first thing leadership asks about.',
      'صفحات نقد و بانک صندوق افغانی و دالری، حساب بانکی، واریز، برداشت و کارمزد را مدیریت می‌کند. نقدینگی نخستین چیزی است که رهبری می‌پرسد.',
      'د نغدو او بانک پاڼې افغانۍ او ډالري صندوقونه، بانکي حساب، جمع، ایستل او لګښت اداره کوي. نغدي لومړی هغه څه دي چې رهبري یې پوښتي.'
    ),
    how: t(
      'Record deposits from cash 1010/1011 to bank 1020/1021, withdrawals the other way, and bank charges to 5701. Keep currency on the matching cash or bank account.',
      'واریز را از نقد ۱۰۱۰/۱۰۱۱ به بانک ۱۰۲۰/۱۰۲۱، برداشت را برعکس، و کارمزد بانک را به ۵۷۰۱ ثبت کنید. ارز را روی حساب نقد یا بانک مطابق نگه دارید.',
      'جمع له نغدي ۱۰۱۰/۱۰۱۱ بانک ۱۰۲۰/۱۰۲۱ ته، ایستل برعکس، او بانکي لګښت ۵۷۰۱ ته ثبت کړئ. اسعار په ورته نغدي یا بانک حساب وساتئ.'
    ),
    related: ['/finance/bank-reconciliation', '/payments', '/finance/expenses', '/finance/currencies'],
  },
  {
    href: '/finance/bank-reconciliation',
    section: fin,
    title: t('Bank Reconciliation', 'تطبیق بانکی', 'بانکي تطبیق'),
    why: t(
      'Reconciliation matches the bank statement to posted bank books. It exists to catch missing deposits, duplicate withdrawals, and timing differences.',
      'تطبیق صورت‌حساب بانک را با دفاتر ثبت‌شده بانک برابر می‌کند. ساخته شد تا واریز گمشده، برداشت تکراری و تفاوت زمانی پیدا شود.',
      'تطبیق بانکي بیان له ثبت شوي بانکي کتاب سره برابروي. جوړ شوی ترڅو ورکه جمع، تکراري ایستل او وخت توپیر ومومي.'
    ),
    how: t(
      'Select the bank account and period, import or enter statement lines, match them to ledger lines, and resolve unmatched items before closing the period.',
      'حساب بانک و دوره را انتخاب کنید، سطرهای صورت‌حساب را وارد کنید، با سطرهای دفتر تطبیق دهید و موارد نامنطبق را پیش از بستن دوره حل کنید.',
      'بانک حساب او دوره وټاکئ، د بیان کرښې دننه کړئ، له لیجر کرښو سره یې برابر کړئ او نا برابر توکي له دورې بندولو مخکې حل کړئ.'
    ),
    related: ['/finance/cash-bank', '/finance/general-ledger', '/finance/fiscal-year-closing'],
  },
  {
    href: '/finance/payables',
    section: fin,
    title: t('Accounts Payable', 'حساب‌های پرداختنی', 'د ورکړې حسابونه'),
    why: t(
      'Payables show what the institute still owes suppliers and other creditors on account 2010 and related liabilities.',
      'پرداختنی نشان می‌دهد مؤسسه هنوز به تأمین‌کننده و سایر طلبکاران در حساب ۲۰۱۰ و بدهی‌های مرتبط چه بدهکار است.',
      'د ورکړې حسابونه ښيي چې مؤسسه لا هم عرضه کوونکي او نورو پور ورکوونکو ته په ۲۰۱۰ او اړوندو پورونو کې څه پور لري.'
    ),
    how: t(
      'Review due dates and outstanding bills, then pay from bank. Payment reduces payable and cash or bank.',
      'تاریخ سررسید و بل‌های باز را ببینید و بعد از بانک پرداخت کنید. پرداخت، پرداختنی و نقد یا بانک را کم می‌کند.',
      'د سررسید نېټې او پاتې بلونه وګورئ او بیا له بانک ورکړئ. تادیه د ورکړې حساب او نغدي یا بانک کموي.'
    ),
    related: ['/finance/purchases', '/finance/cash-bank', '/inventory/suppliers'],
  },
  {
    href: '/finance/purchases',
    section: fin,
    title: t('Suppliers & Purchases', 'تأمین‌کنندگان و خرید', 'عرضه کوونکي او پیرود'),
    why: t(
      'Purchases turn supplier invoices into inventory, expense, or fixed assets while creating a payable. This keeps warehouse receipts and accounting in the same story.',
      'خرید بل تأمین‌کننده را به موجودی، مصرف یا دارایی ثابت تبدیل می‌کند و پرداختنی می‌سازد. این کار رسید گدام و حسابداری را در یک داستان نگه می‌دارد.',
      'پېرود د عرضه کوونکي بل موجودۍ، لګښت یا ثابتې شتمنۍ ته بدلوي او د ورکړې حساب جوړوي. دا د ګدام رسید او محاسبه په یوه کیسه کې ساتي.'
    ),
    how: t(
      'Record the purchase type, supplier, amount, and tax. Inventory purchases debit 1200; expense purchases debit the expense account; asset purchases debit a fixed-asset account. Pay later from Payables.',
      'نوع خرید، تأمین‌کننده، مبلغ و مالیه را ثبت کنید. خرید موجودی ۱۲۰۰ را بدهکار می‌کند؛ خرید مصرف حساب مصرف را؛ خرید دارایی حساب دارایی ثابت را. بعداً از پرداختنی بپردازید.',
      'د پېرود ډول، عرضه کوونکی، مبلغ او مالیه ثبت کړئ. د موجودۍ پېرود ۱۲۰۰ ډېبټ کوي؛ د لګښت پېرود د لګښت حساب؛ د شتمنۍ پېرود د ثابتې شتمنۍ حساب. وروسته له ورکړې حساب څخه ورکړئ.'
    ),
    related: ['/inventory/purchases', '/finance/payables', '/finance/inventory-accounting'],
  },
  {
    href: '/finance/payroll-accounting',
    section: fin,
    title: t('Payroll Accounting', 'حسابداری معاشات', 'د معاش محاسبه'),
    why: t(
      'HR payroll calculates payslips. This finance page posts those approved payrolls to salary expense and salaries payable, then to bank when paid.',
      'معاش منابع بشری فیش معاش را حساب می‌کند. این صفحه مالی معاش تأییدشده را به مصرف معاش و معاش پرداختنی ثبت می‌کند و هنگام پرداخت به بانک می‌برد.',
      'د بشري منابعو معاش د معاش پاڼه حسابوي. دا مالي پاڼه تایید شوي معاشونه د معاش لګښت او د معاش د ورکړې حساب ته ثبتوي او د تادیې پر مهال بانک ته وړي.'
    ),
    how: t(
      'Approve payroll in HR, then post it here. Payment later debits 2020 and credits bank. Employee advances use receivable 1130.',
      'معاش را در منابع بشری تأیید کنید و بعد اینجا ثبت کنید. پرداخت بعدی ۲۰۲۰ را بدهکار و بانک را بستانکار می‌کند. پیش‌پرداخت کارمند از دریافتنی ۱۱۳۰ استفاده می‌کند.',
      'معاش په بشري منابعو کې تایید کړئ او بیا دلته ثبت کړئ. وروستۍ تادیه ۲۰۲۰ ډېبټ او بانک کرېډیټ کوي. د کارکوونکي مخکینۍ تادیه له ۱۱۳۰ څخه کار اخلي.'
    ),
    related: ['/hr/payroll', '/salaries', '/finance/cash-bank', '/finance/journals'],
  },
  {
    href: '/finance/budgets',
    section: fin,
    title: t('Budgets', 'بودجه', 'بودیجه'),
    why: t(
      'Budgets set planned income and spending by year, month, department, or account so actuals can be compared with the plan.',
      'بودجه عاید و خرج برنامه‌شده را بر اساس سال، ماه، دیپارتمنت یا حساب تعیین می‌کند تا واقعیت با برنامه مقایسه شود.',
      'بودیجه پلان شوي عواید او لګښت د کال، میاشت، دیپارټمنټ یا حساب له مخې ټاکي ترڅو واقعیت له پلان سره پرتله شي.'
    ),
    how: t(
      'Create a budget version, enter amounts by account or cost center, and compare with posted actuals during the year.',
      'نسخه بودجه بسازید، مبلغ را بر اساس حساب یا مرکز هزینه وارد کنید و در طول سال با واقعیت ثبت‌شده مقایسه کنید.',
      'د بودیجې نسخه جوړه کړئ، مبلغ د حساب یا لګښت مرکز له مخې ولیکئ او د کال په اوږدو کې یې له ثبت شوي واقعیت سره پرتله کړئ.'
    ),
    related: ['/finance/cost-centers', '/finance/reports', '/organization/departments'],
  },
  {
    href: '/finance/inventory-accounting',
    section: fin,
    title: t('Inventory Accounting', 'حسابداری موجودی', 'د موجودۍ محاسبه'),
    why: t(
      'Warehouse pages count items. This page values those items in the books and posts purchase, sale, consumption, and loss journals.',
      'صفحات گدام اقلام را می‌شمارد. این صفحه آن اقلام را در دفاتر ارزش‌گذاری می‌کند و سند خرید، فروش، مصرف و کسری را ثبت می‌کند.',
      'د ګدام پاڼې توکي شمېري. دا پاڼه هغه توکي په کتابونو کې ارزوي او د پېرود، پلور، مصرف او کموالي اسناد ثبتوي.'
    ),
    how: t(
      'Confirm stock movements in inventory, then review valuation and journals. Book sales also record cost of goods sold.',
      'حرکت موجودی را در انبار تأیید کنید و بعد ارزش‌گذاری و اسناد را ببینید. فروش کتاب بهای تمام‌شده کالا را نیز ثبت می‌کند.',
      'د موجودۍ حرکت په ګدام کې تایید کړئ او بیا ارزونه او اسناد وګورئ. د کتاب پلور د توکو لګښت هم ثبتوي.'
    ),
    related: ['/inventory/items', '/finance/purchases', '/finance/assets-inventory'],
  },
  {
    href: '/finance/fixed-assets',
    section: fin,
    title: t('Fixed Assets', 'دارایی‌های ثابت', 'ثابتې شتمنۍ'),
    why: t(
      'Fixed assets are long-lived items such as buildings, computers, and vehicles. The register exists so cost, depreciation, and disposal hit the correct accounts instead of being treated as ordinary expenses.',
      'دارایی ثابت اقلام با عمر طولانی مانند ساختمان، کمپیوتر و موتر است. دفتر برای این است که قیمت، استهلاک و فروش به حساب درست برود و مصرف عادی شمرده نشود.',
      'ثابته شتمني اوږدمهاله توکي لکه ودانۍ، کمپیوټر او موټر دي. دفتر د دې لپاره دی چې بیه، استهلاک او پلور سم حساب ته لاړ شي او عادي لګښت ونه ګڼل شي.'
    ),
    how: t(
      'Capitalize the asset, run monthly depreciation to 5803 and accumulated accounts 149x, and record disposal gain or loss.',
      'دارایی را سرمایه‌ای کنید، استهلاک ماهانه را به ۵۸۰۳ و حساب‌های انباشته ۱۴۹x ثبت کنید و سود یا زیان فروش را ثبت کنید.',
      'شتمني پانګه وګرځوئ، میاشتنی استهلاک ۵۸۰۳ او راټول شوي ۱۴۹x حسابونو ته ثبت کړئ او د پلور ګټه یا زیان ثبت کړئ.'
    ),
    related: ['/inventory/assets', '/inventory/depreciation', '/finance/assets-inventory'],
  },
  {
    href: '/finance/assets-inventory',
    section: fin,
    title: t('Assets & Inventory Valuation', 'ارزش‌گذاری دارایی‌ها و انبار', 'د شتمنیو او ګدام ارزونه'),
    why: t(
      'This combined view shows book value of fixed assets, depreciation, stock valuation, and purchase commitments so finance and inventory managers share one number.',
      'این نمای ترکیبی ارزش دفتری دارایی ثابت، استهلاک، ارزش موجودی و تعهد خرید را نشان می‌دهد تا مدیر مالی و انبار یک عدد مشترک داشته باشند.',
      'دا ګډه کتنه د ثابتې شتمنۍ دفتري ارزښت، استهلاک، د موجودۍ ارزښت او د پېرود ژمنې ښيي ترڅو مالي او ګدام مدیران یوه ګډه شمېره ولري.'
    ),
    how: t(
      'Review totals, then drill into Fixed Assets or Inventory Accounting for posting work.',
      'جمع‌ها را ببینید و بعد برای کار ثبت به دارایی ثابت یا حسابداری موجودی بروید.',
      'ټولګې وګورئ او بیا د ثبت کار لپاره ثابتو شتمنیو یا د موجودۍ محاسبې ته لاړ شئ.'
    ),
    related: ['/finance/fixed-assets', '/finance/inventory-accounting', '/inventory'],
  },
  {
    href: '/finance/funds',
    section: fin,
    title: t('Donations & Funds', 'کمک‌ها و صندوق‌ها', 'مرستې او صندوقونه'),
    why: t(
      'Donations, grants, Zakat, Waqf, and scholarships are not ordinary tuition. This page keeps restricted money in fund accounts so it cannot be spent as free cash.',
      'کمک، کمک بلاعوض، زکات، وقف و بورسیه فیس عادی نیستند. این صفحه پول محدود را در حساب صندوق نگه می‌دارد تا مانند نقد آزاد خرج نشود.',
      'مرسته، ګرانټ، زکات، وقف او بورس عادي فیس نه دي. دا پاڼه محدودې پیسې په صندوق حساب کې ساتي ترڅو د آزادو نغدو په توګه ونه لګول شي.'
    ),
    how: t(
      'Record the receipt against the correct fund, then disburse only for the allowed purpose. Template accounts differ: Zakat and Waqf are madrasa funds; some donation accounts are inactive on a course-center chart.',
      'دریافت را به صندوق درست ثبت کنید و بعد فقط برای هدف مجاز خرج کنید. حساب‌های قالب فرق دارند: زکات و وقف صندوق مدرسه هستند؛ برخی حساب‌های کمک در جدول مرکز آموزشی غیرفعال‌اند.',
      'رسید په سم صندوق ثبت کړئ او بیا یوازې د مجاز هدف لپاره ولګوئ. د قالب حسابونه توپیر لري: زکات او وقف د مدرسې صندوقونه دي؛ ځینې د مرستې حسابونه د روزنیز مرکز په چارټ کې غیر فعال دي.'
    ),
    related: ['/finance/chart-of-accounts', '/finance/income', '/finance/refunds'],
  },
  {
    href: '/finance/taxes',
    section: fin,
    title: t('Taxes', 'مالیات', 'مالیه'),
    why: t(
      'Tax pages hold configurable rates and the accounts for input tax, output tax, and withholding. Tax must stay separate from tuition revenue.',
      'صفحات مالیه نرخ قابل تنظیم و حساب‌های مالیات خرید، فروش و تکلیفی را نگه می‌دارد. مالیه باید از عاید فیس جدا بماند.',
      'د مالیې پاڼې د تنظیم وړ نرخونه او د پېرود، پلور او تکلیفي مالیې حسابونه ساتي. مالیه باید د فیس له عوایدو جلا پاتې شي.'
    ),
    how: t(
      'Define rates, attach them to invoices or payroll where required, and review tax payable before remittance.',
      'نرخ‌ها را تعریف کنید، در صورت نیاز به بل یا معاش وصل کنید و مالیه پرداختنی را پیش از پرداخت ببینید.',
      'نرخونه تعریف کړئ، که اړتیا وي له بل یا معاش سره یې وتړئ او د ورکړې مالیه له ورکړې مخکې وګورئ.'
    ),
    related: ['/finance/invoices', '/hr/payroll', '/finance/chart-of-accounts'],
  },
  {
    href: '/finance/cost-centers',
    section: fin,
    title: t('Cost Centers', 'مراکز هزینه', 'د لګښت مرکزونه'),
    why: t(
      'Cost centers tag journals to departments, programs, courses, or branches so profitability and spending can be reported by unit.',
      'مراکز هزینه اسناد را به دیپارتمنت، برنامه، کورس یا شعبه نشان می‌کند تا سودآوری و خرج بر اساس واحد گزارش شود.',
      'د لګښت مرکزونه اسناد دیپارټمنټ، پروګرام، کورس یا څانګې ته نښه کوي ترڅو ګټه او لګښت د واحد له مخې راپور شي.'
    ),
    how: t(
      'Create centers that match the organization structure, then use them on expenses, payroll, and budgets.',
      'مراکزی بسازید که با ساختار سازمان مطابق باشند و بعد در مصرف، معاش و بودجه استفاده کنید.',
      'هغه مرکزونه جوړ کړئ چې د سازمان له جوړښت سره سمون ولري او بیا یې په لګښت، معاش او بودیجه کې وکاروئ.'
    ),
    related: ['/organization/departments', '/finance/expenses', '/finance/budgets'],
  },
  {
    href: '/finance/currencies',
    section: fin,
    title: t('Currencies', 'ارزها', 'اسعار'),
    why: t(
      'The institute works in AFN and often USD. Currency setup defines the base currency, display precision, and which cash and bank accounts belong to each currency.',
      'مؤسسه با افغانی و اغلب دالر کار می‌کند. تنظیم ارز، ارز پایه، دقت نمایش و حساب نقد و بانک هر ارز را تعریف می‌کند.',
      'مؤسسه په افغانۍ او ډېری وخت ډالر کار کوي. د اسعارو تنظیم بنسټیز اسعار، د ښودنې دقت او د هر اسعار نغدي او بانک حسابونه ټاکي.'
    ),
    how: t(
      'Confirm base currency, enable the currencies in use, and keep cash 1010/1011 and bank 1020/1021 aligned with those currencies.',
      'ارز پایه را تأیید کنید، ارزهای مورد استفاده را فعال کنید و نقد ۱۰۱۰/۱۰۱۱ و بانک ۱۰۲۰/۱۰۲۱ را با همان ارزها هماهنگ نگه دارید.',
      'بنسټیز اسعار تایید کړئ، کارېدونکي اسعار فعال کړئ او نغدي ۱۰۱۰/۱۰۱۱ او بانک ۱۰۲۰/۱۰۲۱ له هماغو اسعارو سره همغږي وساتئ.'
    ),
    related: ['/finance/exchange-rates', '/finance/fx', '/finance/cash-bank'],
  },
  {
    href: '/finance/exchange-rates',
    section: fin,
    title: t('Exchange Rates', 'نرخ تبادله', 'د تبادلې نرخونه'),
    why: t(
      'Every foreign-currency transaction needs a dated rate so journals can convert to the base currency. Without rates, AFN and USD books cannot be added together.',
      'هر معامله ارزی به نرخ تاریخ‌دار نیاز دارد تا سند به ارز پایه تبدیل شود. بدون نرخ، دفاتر افغانی و دالری با هم جمع نمی‌شوند.',
      'هره بهرنۍ معامله د نېټې نرخ ته اړتیا لري ترڅو سند بنسټیزو اسعارو ته واړول شي. پرته له نرخ افغانۍ او ډالري کتابونه سره نه جمع کېږي.'
    ),
    how: t(
      'Enter the pair, rate, and effective date before posting foreign payments or invoices. Later rate changes do not rewrite already posted journals.',
      'پیش از ثبت پرداخت یا بل ارزی جفت، نرخ و تاریخ اعتبار را وارد کنید. تغییر بعدی نرخ اسناد ثبت‌شده را بازنویسی نمی‌کند.',
      'له بهرنۍ تادیې یا بل ثبتولو مخکې جوړه، نرخ او د اعتبار نېټه ولیکئ. وروستی د نرخ بدلون ثبت شوي اسناد بیا نه لیکي.'
    ),
    related: ['/finance/currencies', '/finance/fx', '/payments'],
  },
  {
    href: '/finance/fx',
    section: fin,
    title: t('FX Gain / Loss', 'سود و زیان اسعار', 'د اسعارو ګټه او زیان'),
    why: t(
      'When a USD invoice is paid at a different AFN rate, the institute gains or loses on exchange. This page records realized FX and revaluation so 4310 and 5703 stay visible.',
      'وقتی بل دالری با نرخ افغانی متفاوت پرداخت شود، مؤسسه در تبادله سود یا زیان می‌کند. این صفحه سود و زیان تحقق‌یافته و تجدید ارزیابی را ثبت می‌کند تا ۴۳۱۰ و ۵۷۰۳ دیده شوند.',
      'کله چې ډالري بل په بېل افغاني نرخ تادیه شي، مؤسسه په تبادله کې ګټه یا زیان کوي. دا پاڼه تحقق شوې ګټه او زیان او بیا ارزونه ثبتوي ترڅو ۴۳۱۰ او ۵۷۰۳ وليدل شي.'
    ),
    how: t(
      'Keep exchange rates current, post foreign payments, and review FX journals. Revalue open foreign balances at period end if policy requires it.',
      'نرخ‌ها را به‌روز نگه دارید، پرداخت ارزی ثبت کنید و اسناد اسعار را ببینید. اگر پالیسی بخواهد مانده‌های ارزی باز را در پایان دوره تجدید ارزیابی کنید.',
      'نرخونه تازه وساتئ، بهرنۍ تادیه ثبت کړئ او د اسعارو اسناد وګورئ. که پالیسي وغواړي د دورې په پای کې خلاص بهرني بیلانسونه بیا وارزوئ.'
    ),
    related: ['/finance/exchange-rates', '/payments', '/finance/reports'],
  },
  {
    href: '/finance/fiscal-years',
    section: fin,
    title: t('Fiscal Years', 'سال‌های مالی', 'مالي کلونه'),
    why: t(
      'Fiscal years are accounting periods, separate from academic years. Journals, opening balances, and closing all belong to a fiscal year.',
      'سال مالی دوره حسابداری است و از سال تعلیمی جدا است. اسناد، مانده افتتاحیه و بستن همه به سال مالی تعلق دارند.',
      'مالي کال د محاسبې دوره ده او له تعلیمي کال جلا ده. اسناد، د پیل بیلانس او بندول ټول مالي کال پورې اړه لري.'
    ),
    how: t(
      'Create the fiscal year with start and end dates and keep the current year open until closing is approved.',
      'سال مالی را با تاریخ آغاز و پایان بسازید و سال جاری را تا تأیید بستن باز نگه دارید.',
      'مالي کال د پیل او پای نېټو سره جوړ کړئ او روان کال تر تایید شوي بندولو پرانیستی وساتئ.'
    ),
    related: ['/organization/academic-years', '/finance/opening-balances', '/finance/fiscal-year-closing'],
  },
  {
    href: '/finance/fiscal-year-closing',
    section: fin,
    title: t('Fiscal Year Closing', 'بستن سال مالی', 'د مالي کال بندول'),
    why: t(
      'Closing locks the year after trial balance, bank reconciliation, and statements are reviewed. It exists so last year’s results cannot change after they are approved.',
      'بستن سال را بعد از بررسی تراز، تطبیق بانکی و صورت‌ها قفل می‌کند. ساخته شد تا نتیجه سال قبل پس از تأیید تغییر نکند.',
      'بندول کال له ازمایښتي بیلانس، بانکي تطبیق او راپورونو کتنې وروسته قفلوي. جوړ شوی ترڅو د تېر کال پایله له تایید وروسته بدله نه شي.'
    ),
    how: t(
      'Review readiness checks, post closing entries that move current-year earnings into retained earnings, then open the next year with opening balances.',
      'بررسی‌های آمادگی را ببینید، اسناد بستن را که سود سال جاری را به سود انباشته می‌برد ثبت کنید و بعد سال بعد را با مانده افتتاحیه باز کنید.',
      'د چمتووالي کتنې وګورئ، د بندولو اسناد ثبت کړئ چې د روان کال ګټه راټولې شوې ګټې ته وړي او بیا راتلونکی کال د پیل بیلانس سره پرانیزئ.'
    ),
    related: ['/finance/reports', '/finance/bank-reconciliation', '/finance/opening-balances'],
  },
  {
    href: '/finance/settings',
    section: fin,
    title: t('Finance Settings', 'تنظیمات مالی', 'مالي تنظیمات'),
    why: t(
      'Finance settings hold posting controls, template initialization, and the accounting audit trail. This is the switchboard that turns the finance engine on for a tenant.',
      'تنظیمات مالی کنترول ثبت، راه‌اندازی قالب و سابقه بازرسی حسابداری را نگه می‌دارد. این کلیدخانه موتور مالی را برای یک نهاد روشن می‌کند.',
      'مالي تنظیمات د ثبت کنټرول، د قالب پیل او د محاسبې د بررسۍ تاریخچه ساتي. دا هغه سویچبورډ دی چې د یوې ادارې لپاره مالي انجن روښانه کوي.'
    ),
    how: t(
      'Choose the institution template (course center, private institute, school, college, or madrasa), initialize books, and review audit events after sensitive changes.',
      'قالب مؤسسه (مرکز آموزشی، مؤسسه خصوصی، مکتب، پوهنتون یا مدرسه) را انتخاب کنید، دفاتر را راه‌اندازی کنید و بعد از تغییر حساس رویدادهای بازرسی را ببینید.',
      'د مؤسسې قالب (روزنیز مرکز، خصوصي مؤسسه، ښوونځی، پوهنتون یا مدرسه) وټاکئ، کتابونه پیل کړئ او له حساس بدلون وروسته د بررسۍ پیښې وګورئ.'
    ),
    related: ['/finance/chart-of-accounts', '/finance/mappings', '/system/finance'],
  },
  {
    href: '/finance/reports',
    section: fin,
    title: t('Accounting Reports', 'گزارش‌های حسابداری', 'د محاسبې راپورونه'),
    why: t(
      'Accounting reports produce trial balance, income statement, and balance sheet from posted journals. They exist so management and auditors read official books, not cashier notes.',
      'گزارش حسابداری تراز آزمایشی، صورت سود و زیان و ترازنامه را از اسناد ثبت‌شده می‌سازد. ساخته شد تا مدیریت و بازرس دفاتر رسمی را بخوانند، نه یادداشت صندوقدار.',
      'د محاسبې راپورونه ازمایښتي بیلانس، د عوایدو راپور او بیلانس شیټ له ثبت شويو اسنادو جوړوي. جوړ شوي ترڅو مدیریت او پلټونکی رسمي کتابونه ولولي، د صندوقدار یادښتونه نه.'
    ),
    how: t(
      'Choose the period and report, export if needed, and drill back to the ledger when a number looks wrong. Only posted journals feed these reports.',
      'دوره و گزارش را انتخاب کنید، در صورت نیاز صادر کنید و وقتی عددی نادرست به نظر رسید به دفتر کل برگردید. فقط اسناد ثبت‌شده این گزارش‌ها را تغذیه می‌کنند.',
      'دوره او راپور وټاکئ، که اړتیا وي صادر کړئ او کله چې شمېره ناسمه ښکاري عمومي لیجر ته ستون شئ. یوازې ثبت شوي اسناد دا راپورونه تغذیه کوي.'
    ),
    related: ['/reports/finance', '/finance/general-ledger', '/finance/fiscal-year-closing'],
  },
  {
    href: '/reports/finance',
    section: fin,
    title: t('Financial Reports', 'گزارشات مالی', 'مالي راپورونه'),
    why: t(
      'Financial reports focus on operations: fee collection, income, expense, and outstanding balances used by managers who may not open the full accounting pack.',
      'گزارش مالی روی عملیات تمرکز دارد: جمع فیس، عاید، مصرف و مانده باز که مدیرانی که بسته کامل حسابداری را باز نمی‌کنند استفاده می‌کنند.',
      'مالي راپورونه پر عملیاتو تمرکز لري: د فیس راټولول، عواید، لګښت او پاتې بیلانس چې هغه مدیران یې کاروي چې بشپړ محاسبوي بسته نه پرانیزي.'
    ),
    how: t(
      'Filter by date, branch, or program, then compare with Accounting Reports when you need the official statements.',
      'بر اساس تاریخ، شعبه یا برنامه فیلتر کنید و وقتی صورت رسمی لازم است با گزارش حسابداری مقایسه کنید.',
      'د نېټې، څانګې یا پروګرام له مخې فلټر کړئ او کله چې رسمي راپور ته اړتیا وي د محاسبې راپورونو سره یې پرتله کړئ.'
    ),
    related: ['/finance/reports', '/finance/student-fees', '/reports'],
  },
];
