import { PAGE_SCREENS, type PageScreen } from './page-screens';
import { t, type LText, type PageGuide } from './types';

type Explain = {
  who: LText;
  parts: LText;
  watch: LText;
};

function join(items: string[], fallback: string) {
  const clean = items.filter(Boolean);
  if (!clean.length) return fallback;
  if (clean.length === 1) return clean[0];
  return `${clean.slice(0, -1).join(', ')}, and ${clean[clean.length - 1]}`;
}

const SPECIAL: Record<string, { en: string; dr: string; ps: string }> = {
  '/users/create': {
    en: 'This path no longer holds a separate form. It quietly sends you to User Management, where Add User opens the real create dialog.',
    dr: 'این مسیر دیگر فرم جدا ندارد. شما را آرام به مدیریت کاربران می‌فرستد، جایی که افزودن کاربر گفتگوی واقعی ایجاد را باز می‌کند.',
    ps: 'دا لار نوره جلا فورمه نه لري. تاسو په ارامۍ کاروونکو مدیریت ته لېږي، چېرته چې د کاروونکي زیاتول ریښتینې د جوړولو کړکۍ پرانیزي.',
  },
  '/ports': {
    en: 'Ports is a sidebar group, not a working page. Opening it sends you to Grades / Results.',
    dr: 'Ports یک گروه نوار کناری است، صفحه کاری نیست. باز کردن آن شما را به نمرات / نتایج می‌فرستد.',
    ps: 'Ports د اړخیزې پټې ډله ده، کاري پاڼه نه. پرانیستل یې تاسو نمرو / پایلو ته لېږي.',
  },
  '/reports/inventory': {
    en: 'This old inventory-report path now forwards you to Inventory Reports.',
    dr: 'این مسیر قدیمی گزارش انبار اکنون شما را به گزارش‌های انبار می‌فرستد.',
    ps: 'دا پخوانۍ د ګدام راپور لار اوس تاسو د ګدام راپورونو ته لېږي.',
  },
  '/reports': {
    en: 'All Reports is listed as the report hub. On the live screen it currently shows a loading skeleton, so open the named report family such as Academic, Finance, HR, or Inventory instead of waiting on this hub.',
    dr: 'همه گزارشات به‌عنوان مرکز گزارش فهرست شده است. روی صفحه زنده فعلاً اسکلت بارگذاری نشان می‌دهد، پس خانواده نام‌دار گزارش مانند تعلیمی، مالی، منابع بشری یا انبار را باز کنید و روی این مرکز منتظر نمانید.',
    ps: 'ټول راپورونه د راپور مرکز په توګه لړلیک شوي. په ژوندۍ پاڼه کې اوس د لوډ اسکلیټ ښيي، نو نومول شوی راپور لکه تعلیمي، مالي، بشري منابع یا ګدام پرانیزئ او په دې مرکز مه پاتې کېږئ.',
  },
};

const OVERRIDES: Record<string, Explain> = {
  '/finance': {
    who: t(
      'The CEO, finance manager, and accountant start the day here. A cashier may glance at cash, but this page is for seeing whether the books and the counter still agree.',
      'مدیرعامل، مدیر مالی و حسابدار روز را از اینجا آغاز می‌کنند. صندوقدار ممکن است نقد را ببیند، اما این صفحه برای این است که معلوم شود دفاتر و پیشخوان هنوز هم‌خوان‌اند.',
      'اجرایوي مدیر، مالي مدیر او محاسب ورځ له دې ځایه پیلوي. صندوقدار ښايي نغدي وګوري، خو دا پاڼه د دې لپاره ده چې معلومه شي کتابونه او کاونټر لا هم سره سمون لري که نه.'
    ),
    parts: t(
      'The header says Finance Dashboard and calls this the live money picture.\n\nFrom and To dates decide which period the numbers belong to. Change them before you trust a total.\n\nIf the chart is still thin, Initialize accounting appears. Choose Course Center, Private Institute, School, College, or Madrasa, then seed accounts, mappings, currencies, and cash or bank ledgers.\n\nEight cards follow: Revenue, Expenses, Net result, Cash, Bank, Receivables, Payables, and Collection rate.\n\nMonthly income and expenses, Expense breakdown, and Recent journals sit underneath. Shortcut buttons jump to Chart of Accounts, Journal Entries, Account Mapping, and Reports.',
      'سربرگ داشبورد مالی می‌گوید و این را تصویر زنده پول می‌خواند.\n\nتاریخ از و تا مشخص می‌کند عددها مال کدام دوره‌اند. پیش از اعتماد به جمع آن‌ها را عوض کنید.\n\nاگر جدول هنوز نازک باشد، راه‌اندازی حسابداری ظاهر می‌شود. مرکز آموزشی، مؤسسه خصوصی، مکتب، پوهنتون یا مدرسه را انتخاب کنید و بعد حساب، نگاشت، ارز و دفتر نقد یا بانک را بسازید.\n\nهشت کارت می‌آید: عاید، مصرف، نتیجه خالص، نقد، بانک، دریافتنی، پرداختنی و نرخ وصول.\n\nعاید و مصرف ماهانه، شکست مصرف و اسناد اخیر زیر آن هستند. دکمه‌های میانبر به جدول حساب، اسناد، نگاشت و گزارش می‌روند.',
      'سرلیک مالي ډشبورډ وایي او دا د پیسو ژوندی انځور بولي.\n\nله او تر نېټې ټاکي چې شمېرې د کومې دورې دي. له ټولګې د باور مخکې یې بدلې کړئ.\n\nکه چارټ لا نری وي، د محاسبې پیل راځي. روزنیز مرکز، خصوصي مؤسسه، ښوونځی، پوهنتون یا مدرسه وټاکئ او بیا حسابونه، نقشه، اسعار او نغدي یا بانک لیجر جوړ کړئ.\n\nاته کارتونه راځي: عواید، لګښت، خالصه پایله، نغدي، بانک، ترلاسه کېدونکي، د ورکړې حسابونه او د راټولولو نرخ.\n\nمیاشتني عواید او لګښت، د لګښت وېش او وروستي اسناد لاندې دي. لنډې تڼۍ د حسابونو چارټ، اسناد، نقشه او راپورونو ته ځي.'
    ),
    watch: t(
      'If the cards are empty, do not assume the institute earned nothing. First check that finance was initialized and that payments actually posted journals. A saved receipt with a failed journal will not tell the truth on this dashboard.',
      'اگر کارت‌ها خالی‌اند، فرض نکنید مؤسسه هیچ عایدی نداشته. اول بررسی کنید مالی راه‌اندازی شده و پرداخت‌ها واقعاً سند ثبت کرده‌اند. رسید ذخیره‌شده با سند ناموفق حقیقت را روی این داشبورد نمی‌گوید.',
      'که کارتونه خالي وي، مه انګېرئ چې مؤسسې هیڅ عاید نه درلود. لومړی وګورئ چې مالي پیل شوي او تادیاتو واقعاً اسناد ثبت کړي. خوندي شوی رسید د ناکام سند سره په دې ډشبورډ حقیقت نه وایي.'
    ),
  },
  '/payments': {
    who: t(
      'The cashier records money here while a parent or student is standing at the counter. The accountant later checks that each receipt became a journal.',
      'صندوقدار وقتی والدین یا شاگرد پشت پیشخوان ایستاده پول را اینجا ثبت می‌کند. حسابدار بعداً بررسی می‌کند هر رسید سند شده باشد.',
      'صندوقدار دلته پیسې ثبتوي کله چې والدین یا زده‌کوونکی په کاونټر ولاړ وي. محاسب وروسته ګوري چې هر رسید سند شوی وي.'
    ),
    parts: t(
      'The header is Payments. Search finds a receipt number. Filters narrow status, method, and date.\n\nThe table shows Number, Amount, Method, Type, Date, and Status. Status chips tell you whether the payment is complete, pending, or reversed.\n\nRecord Student Payment opens the desk form: Student, Invoice, Amount, Transaction currency, Exchange rate, Payment date, Payment method, Payment type, reference, and notes.\n\nThe remaining invoice balance is the guardrail. After save, keep the receipt number.',
      'سربرگ پرداخت‌ها است. جستجو شماره رسید را پیدا می‌کند. فیلتر وضعیت، روش و تاریخ را تنگ می‌کند.\n\nجدول شماره، مبلغ، روش، نوع، تاریخ و وضعیت را نشان می‌دهد. نشان وضعیت می‌گوید پرداخت کامل، در انتظار یا برگشت‌خورده است.\n\nثبت پرداخت شاگرد فرم میز را باز می‌کند: شاگرد، بل، مبلغ، ارز معامله، نرخ تبادله، تاریخ، روش، نوع، مرجع و یادداشت.\n\nمانده بل نگهبان است. بعد از ذخیره شماره رسید را نگه دارید.',
      'سرلیک تادیات دي. لټون د رسید شمېره مومي. فلټر وضعیت، طریقه او نېټه تنګوي.\n\nجدول شمېره، مبلغ، طریقه، ډول، نېټه او وضعیت ښيي. د وضعیت نښه وایي چې تادیه بشپړه، په تمه یا بېرته ګرځېدلې ده.\n\nد زده‌کوونکي تادیه ثبت د میز فورمه پرانیزي: زده‌کوونکی، بل، مبلغ، د معاملې اسعار، د تبادلې نرخ، نېټه، طریقه، ډول، مرجع او یادښت.\n\nد بل پاتې بیلانس ساتونکی دی. له خوندي کولو وروسته د رسید شمېره وساتئ.'
    ),
    watch: t(
      'Never edit a posted receipt to fix a typing mistake. Reverse it and record the correct payment. After a foreign-currency payment, confirm the exchange rate of that day was already on Exchange Rates.',
      'رسید ثبت‌شده را برای درست کردن اشتباه تایپ ویرایش نکنید. آن را برگشت دهید و پرداخت درست را ثبت کنید. بعد از پرداخت ارزی تأیید کنید نرخ همان روز از قبل در نرخ تبادله بوده است.',
      'ثبت شوی رسید د ټایپ تېروتنې د سمولو لپاره مه سموئ. بېرته یې وګرځوئ او سمه تادیه ثبت کړئ. له بهرنۍ تادیې وروسته تایید کړئ چې د هماغې ورځې نرخ له مخکې د تبادلې نرخونو کې و.'
    ),
  },
  '/students': {
    who: t(
      'The registrar lives on this page. Teachers and finance staff open a student from here when they need the real profile, not a copied name on a scrap of paper.',
      'ثبت‌نام روی این صفحه زندگی می‌کند. استاد و کارمند مالی شاگرد را از اینجا باز می‌کنند وقتی پروفایل واقعی لازم است، نه نام کپی‌شده روی کاغذ.',
      'ثبت کوونکی په دې پاڼه کې کار کوي. ښوونکي او مالي کارکوونکي زده‌کوونکی له دې ځایه پرانیزي کله چې ریښتینی پروفایل ته اړتیا وي، نه په کاغذ کاپي شوی نوم.'
    ),
    parts: t(
      'The header is Students. Create Student appears only if the role can create, and it walks to the admission form.\n\nSearch finds a student by name, email, code, or phone. Filters limit Status and enrollment dates.\n\nThe table shows Images, Student with code, Email, Phone, Status, Enrolled, and Open. Open goes to the student profile, the door to fees, attendance, grades, and documents.\n\nEmpty and error messages use the same Ports style as the rest of Pouyan.',
      'سربرگ شاگردان است. ایجاد شاگرد فقط وقتی ظاهر می‌شود که نقش بتواند ایجاد کند و به فرم پذیرش می‌رود.\n\nجستجو شاگرد را با نام، ایمیل، کد یا تلفن پیدا می‌کند. فیلتر وضعیت و تاریخ ثبت‌نام را محدود می‌کند.\n\nجدول عکس، شاگرد با کد، ایمیل، تلفن، وضعیت، ثبت‌نام و باز کردن را نشان می‌دهد. باز کردن به پروفایل شاگرد می‌رود که در فیس، حاضری، نمره و اسناد است.\n\nپیام خالی و خطا همان سبک Ports بقیه پویان را دارد.',
      'سرلیک زده‌کوونکي دي. د زده‌کوونکي جوړول یوازې هغه وخت راځي چې رول جوړولی شي او د داخلې فورمې ته ځي.\n\nلټون زده‌کوونکی د نوم، برېښنالیک، کوډ یا تلیفون له مخې مومي. فلټر وضعیت او د نوم‌لیکنې نېټې محدودوي.\n\nجدول انځور، زده‌کوونکی له کوډ سره، برېښنالیک، تلیفون، وضعیت، نوم‌لیکنه او پرانیستل ښيي. پرانیستل د زده‌کوونکي پروفایل ته ځي چې د فیس، حاضرۍ، نمرو او اسنادو دروازه ده.\n\nخالي او تېروتنې پیغامونه د پویان د نورو پاڼو په شان Ports بڼه لري.'
    ),
    watch: t(
      'Do not create a second student because the first search missed a spelling. Search by phone or code. A duplicate student splits fees, attendance, and portal login.',
      'چون جستجوی اول املا را جا انداخت، شاگرد دوم نسازید. با تلفن یا کد جستجو کنید. شاگرد تکراری فیس، حاضری و ورود پورتال را دو نیم می‌کند.',
      'ځکه چې لومړي لټون املا ونه موندله، دوهم زده‌کوونکی مه جوړوئ. د تلیفون یا کوډ له مخې ولټوئ. تکراري زده‌کوونکی فیس، حاضري او پورټل ننوتل دوه ځایه کوي.'
    ),
  },
  '/dashboard': {
    who: t(
      'Every staff member who signs in lands here first. Managers use it as the morning check: who is enrolled, who is absent, and whether money or alerts need attention.',
      'هر کارمندی که وارد می‌شود اول اینجا می‌رسد. مدیران آن را بررسی صبح می‌دانند: چه کسی ثبت‌نام است، چه کسی غایب است و آیا پول یا هشدار نیاز به توجه دارد.',
      'هر کارکوونکی چې ننوځي لومړی دلته رسېږي. مدیران یې د سهار کتنه ګڼي: څوک ثبت دی، څوک غیرحاضر دی او ایا پیسې یا خبرتیاوې پام ته اړتیا لري.'
    ),
    parts: t(
      'The top of the page is the institute dashboard welcome, with the current view name and Asia/Kabul.\n\nThe view switcher offers General, Platform, Finance, Staff, Teacher, and Student. Only the general view loads first; the others load when you choose them.\n\nGeneral overview cards include Students, Courses, Staff, Revenue, Pending pay, Attention, Businesses, Branches, Users, Tickets, Classes, and Leaves. Filters can narrow City, Payment method, and Payment status.\n\nCharts show activity trend, activity mix, payment-method status, and courses recorded. Needs Attention lists follow-up items. This page is for reading, then jumping to the real module.',
      'بالای صفحه خوشامد داشبورد مؤسسه است، با نام نمای جاری و آسیا/کابل.\n\nکلید نما، عمومی، پلتفرم، مالی، کارمند، استاد و شاگرد را می‌دهد. فقط نمای عمومی اول بار می‌شود؛ بقیه وقتی انتخاب شوند بار می‌شوند.\n\nکارت‌های نمای کلی عمومی شاگرد، کورس، کارمند، عاید، پرداخت در انتظار، توجه، کسب‌وکار، شعبه، کاربر، تکت، صنف و رخصتی را دارند. فیلتر می‌تواند شهر، روش پرداخت و وضعیت پرداخت را تنگ کند.\n\nنمودارها روند فعالیت، ترکیب فعالیت، وضعیت روش پرداخت و کورس‌های ثبت‌شده را نشان می‌دهند. نیاز به توجه موارد پیگیری را فهرست می‌کند. این صفحه برای خواندن است، بعد پریدن به ماژول واقعی.',
      'د پاڼې پورته د مؤسسې د ډشبورډ ښه راغلاست دی، د اوسنۍ کتنې نوم او آسیا/کابل سره.\n\nد کتنې بدلونکی عمومي، پلیټ فارم، مالي، کارکوونکي، ښوونکی او زده‌کوونکی ورکوي. یوازې عمومي کتنه لومړی لوډېږي؛ نورې کله چې وټاکل شي لوډېږي.\n\nد عمومي کتنې کارتونه زده‌کوونکي، کورسونه، کارکوونکي، عواید، په تمه تادیه، پام، سوداګرۍ، څانګې، کاروونکي، ټکټونه، ټولګي او رخصتۍ لري. فلټر کولی شي ښار، د تادیې طریقه او وضعیت تنګ کړي.\n\nچارټونه د فعالیت بهیر، د فعالیت ترکیب، د تادیې طریقې وضعیت او ثبت شوي کورسونه ښيي. پام ته اړتیا د تعقیب توکي لړلیکوي. دا پاڼه د لوستلو لپاره ده، بیا ریښتیني ماډل ته ځي.'
    ),
    watch: t(
      'A pretty card is not proof. If collections look high but cash is missing, open Payments and Journals before you congratulate the team.',
      'کارت زیبا دلیل نیست. اگر وصول بالا به نظر برسد اما نقد گم باشد، پیش از تبریک به تیم پرداخت‌ها و اسناد را باز کنید.',
      'ښکلی کارت ثبوت نه دی. که راټولول لوړ ښکاري خو نغدي ورک وي، له ټیم ته د مبارکۍ مخکې تادیات او اسناد پرانیزئ.'
    ),
  },
  '/finance/journals': {
    who: t(
      'The accountant posts and reviews official entries here. Leadership should not treat this as a scratch pad; every posted line is part of the institute’s books.',
      'حسابدار اسناد رسمی را اینجا ثبت و بررسی می‌کند. رهبری نباید این را کاغذ یادداشت بداند؛ هر سطر ثبت‌شده بخشی از دفاتر مؤسسه است.',
      'محاسب رسمي ثبتونه دلته ثبت او ګوري. رهبري باید دا د یادښت کاغذ ونه ګڼي؛ هره ثبت شوې کرښه د مؤسسې د کتابونو برخه ده.'
    ),
    parts: t(
      'Cards count Journals and Posted entries. New Journal Entry opens the form.\n\nThe form asks for Date, Description, Currency, Exchange rate, Account, and Debit or credit lines. A manual journal must balance before it can post.\n\nThe list shows Number, Date, Description, Source, Amount, and Status. Automatic journals also arrive here from invoices, payments, payroll, and purchases.\n\nReverse is the correction tool for a posted journal.',
      'کارت‌ها اسناد و ثبت‌شده را می‌شمارند. سند جدید فرم را باز می‌کند.\n\nفرم تاریخ، شرح، ارز، نرخ تبادله، حساب و سطر بدهکار یا بستانکار می‌خواهد. سند دستی پیش از ثبت باید متوازن باشد.\n\nفهرست شماره، تاریخ، شرح، منبع، مبلغ و وضعیت را نشان می‌دهد. اسناد خودکار از بل، پرداخت، معاش و خرید نیز اینجا می‌آیند.\n\nبرگشت ابزار اصلاح سند ثبت‌شده است.',
      'کارتونه اسناد او ثبت شوي شمېري. نوی سند فورمه پرانیزي.\n\nفورمه نېټه، شرح، اسعار، د تبادلې نرخ، حساب او د ډېبټ یا کرېډیټ کرښې غواړي. لاسي سند باید له ثبت مخکې متوازن وي.\n\nلړلیک شمېره، نېټه، شرح، سرچینه، مبلغ او وضعیت ښيي. اتومات اسناد له بل، تادیې، معاش او پېرود هم دلته راځي.\n\nبېرته ګرځول د ثبت شوي سند د سمون وسیله ده.'
    ),
    watch: t(
      'If debit and credit do not match in base currency, the journal is not ready. If a journal is already posted, do not try to rewrite history. Reverse it, then post the correct entry.',
      'اگر بدهکار و بستانکار در ارز پایه یکی نباشند، سند آماده نیست. اگر سند قبلاً ثبت شده، تاریخ را بازنویسی نکنید. آن را برگشت دهید و بعد ثبت درست را بزنید.',
      'که ډېبټ او کرېډیټ په بنسټیزو اسعارو برابر نه وي، سند چمتو نه دی. که سند مخکې ثبت شوی وي، تاریخ مه بیا لیکئ. بېرته یې وګرځوئ او بیا سم ثبت وکړئ.'
    ),
  },
  '/finance/invoices': {
    who: t(
      'Finance officers issue the official claim here. Cashiers should collect against these invoices, not against a handwritten remainder.',
      'کارمند مالی ادعای رسمی را اینجا صادر می‌کند. صندوقدار باید در برابر همین بل‌ها وصول کند، نه در برابر باقی‌مانده دست‌نویس.',
      'مالي کارکوونکي رسمي ادعا دلته صادروي. صندوقدار باید د همدې بلونو په مقابل کې راټول کړي، د لاس لیکل شوي پاتې په مقابل کې نه.'
    ),
    parts: t(
      'The header is Invoices and Credit Notes. Cards count invoices. New Invoice opens the claim form.\n\nThe form asks for Student, Amount, Discount, Tax, Currency, Exchange rate, and Issue date.\n\nThe table shows Invoice, Student, Issued, Total, Outstanding, Status, and Actions. Opening an invoice shows what is still owed.\n\nCredit notes live with this page because a posted invoice should be reduced by a credit, not deleted.',
      'سربرگ بل‌ها و اعتبارنامه‌ها است. کارت‌ها بل‌ها را می‌شمارند. بل جدید فرم ادعا را باز می‌کند.\n\nفرم شاگرد، مبلغ، تخفیف، مالیه، ارز، نرخ تبادله و تاریخ صدور می‌خواهد.\n\nجدول بل، شاگرد، صدور، جمع، مانده، وضعیت و اقدام را نشان می‌دهد. باز کردن بل نشان می‌دهد هنوز چه بدهکار است.\n\nاعتبارنامه با همین صفحه است چون بل ثبت‌شده باید با اعتبار کم شود، نه حذف.',
      'سرلیک بلونه او کریډیټ نوټونه دي. کارتونه بلونه شمېري. نوی بل د ادعا فورمه پرانیزي.\n\nفورمه زده‌کوونکی، مبلغ، تخفیف، مالیه، اسعار، د تبادلې نرخ او د صادرولو نېټه غواړي.\n\nجدول بل، زده‌کوونکی، صادرول، ټولګه، پاتې، وضعیت او اقدام ښيي. د بل پرانیستل ښيي چې لا څه پور دی.\n\nکریډیټ نوټ له همدې پاڼې سره دی ځکه ثبت شوی بل باید د کریډیټ سره کم شي، ړنګ نه شي.'
    ),
    watch: t(
      'An invoice is a claim, not a receipt. After you issue it, collect payment on Payments. If the amount was wrong, use a credit note instead of deleting history.',
      'بل ادعا است، رسید نیست. بعد از صدور، پرداخت را در پرداخت‌ها وصول کنید. اگر مبلغ غلط بود، به‌جای حذف تاریخ از اعتبارنامه استفاده کنید.',
      'بل ادعا ده، رسید نه. له صادرولو وروسته تادیه په تادیاتو کې واخلئ. که مبلغ غلط و، د تاریخ د ړنګولو پر ځای کریډیټ نوټ وکاروئ.'
    ),
  },
  '/settings/manual': {
    who: t(
      'Only CEO and Super Admin can open this handbook. It is written so leadership can train a new cashier, registrar, or accountant without walking every desk from memory.',
      'فقط مدیرعامل و مدیر کل می‌توانند این کتابچه را باز کنند. نوشته شده تا رهبری صندوقدار، ثبت‌نام یا حسابدار جدید را آموزش دهد بدون آنکه هر میز را از حافظه بگردد.',
      'یوازې اجرایوي مدیر او سوپر اډمین کولی شي دا کتابچه پرانیزي. لیکل شوې ترڅو رهبري نوی صندوقدار، ثبت کوونکی یا محاسب وروزي پرته له دې چې هر میز له حافظې وګرځي.'
    ),
    parts: t(
      'The full-width hero names the handbook and tells you it is for daily work.\n\nThe left rail holds Search, reading language, module filter, and chapter links.\n\nEach chapter is a numbered article in ordinary language. The catalog at the bottom walks every Pouyan page, including portal pages, and explains who uses it and what each part of the screen does.',
      'قهرمان تمام‌عرض نام کتابچه را می‌گوید و می‌گوید برای کار روزانه است.\n\nریل چپ جستجو، زبان مطالعه، فیلتر ماژول و پیوند فصل‌ها را نگه می‌دارد.\n\nهر فصل یک مقاله شماره‌دار به زبان معمولی است. فهرست پایین هر صفحه پویان، از جمله صفحات پورتال، را می‌گردد و می‌گوید چه کسی از آن استفاده می‌کند و هر بخش صفحه چه می‌کند.',
      'بشپړ پلنوالی هیرو د کتابچې نوم وایي او وایي چې د ورځني کار لپاره ده.\n\nکیڼه ریل لټون، د لوستلو ژبه، د ماډل فلټر او د فصلونو لینکونه ساتي.\n\nهر فصل یوه شمېرل شوې مقاله په عادي ژبه ده. لاندې لړلیک د پویان هره پاڼه، په شمول د پورټل پاڼو، ګرځي او وایي چې څوک یې کاروي او د پاڼې هره برخه څه کوي.'
    ),
    watch: t(
      'This manual teaches the daily path. When you need the reason a page exists and how it connects to finance, open System Docs.',
      'این راهنما مسیر روزانه را می‌آموزد. وقتی دلیل وجود صفحه و پیوند آن با مالی لازم است، اسناد سیستم را باز کنید.',
      'دا لارښود ورځنۍ لار ښيي. کله چې د پاڼې د شتون دلیل او له مالي سره تړاو ته اړتیا وي، د سیسټم اسناد پرانیزئ.'
    ),
  },
  '/settings/docs': {
    who: t(
      'CEO and Super Admin use this document when they need the full picture: why a page exists, how modules depend on each other, and how every screen is laid out.',
      'مدیرعامل و مدیر کل این سند را وقتی می‌خوانند که تصویر کامل لازم است: چرا صفحه وجود دارد، ماژول‌ها چگونه به هم وابسته‌اند و هر صفحه چگونه چیده شده است.',
      'اجرایوي مدیر او سوپر اډمین دا سند هغه وخت لولي چې بشپړ انځور ته اړتیا وي: پاڼه ولې شته، ماډلونه څنګه یو پر بل ولاړ دي او هره پاڼه څنګه ایښودل شوې.'
    ),
    parts: t(
      'The opening chapters explain the product, how to read a page, architecture, module relationships, roles, and the finance engine.\n\nThe catalog walks every dashboard and portal page. Each card tells you who uses it, why it was built, what each part of the screen does, how to work it, what to watch for, and which pages sit next to it.\n\nSearch and the module filter keep a long catalog readable.',
      'فصل‌های آغاز محصول، نحوه خواندن صفحه، معماری، رابطه ماژول‌ها، نقش‌ها و موتور مالی را توضیح می‌دهد.\n\nفهرست هر صفحه داشبورد و پورتال را می‌گردد. هر کارت می‌گوید چه کسی از آن استفاده می‌کند، چرا ساخته شد، هر بخش صفحه چه می‌کند، چگونه کار شود، به چه توجه شود و کدام صفحات کنار آن هستند.\n\nجستجو و فیلتر ماژول فهرست بلند را خوانا نگه می‌دارد.',
      'پیل فصلونه محصول، د پاڼې لوستل، جوړښت، د ماډلونو اړیکه، رولونه او مالي انجن تشریح کوي.\n\nلړلیک د ډشبورډ او پورټل هره پاڼه ګرځي. هر کارت وایي چې څوک یې کاروي، ولې جوړه شوه، د پاڼې هره برخه څه کوي، څنګه کار وشي، څه ته پام وشي او کومې پاڼې ورسره نږدې دي.\n\nلټون او د ماډل فلټر اوږد لړلیک لوستل کېدونکی ساتي.'
    ),
    watch: t(
      'Read a page card before you ask staff to change a process. Many missing numbers are really skipped setup, such as finance initialization or an inactive account.',
      'پیش از آنکه از کارمند بخواهید روند را عوض کند، کارت صفحه را بخوانید. بسیاری از عددهای گمشده در واقع راه‌اندازی ردشده‌اند، مانند راه‌اندازی مالی یا حساب غیرفعال.',
      'مخکې له دې چې له کارکوونکي وغواړئ بهیر بدل کړي، د پاڼې کارت ولولئ. ډېرې ورکې شمېرې په حقیقت کې پرېښودل شوی تنظیم دی، لکه د مالي پیل یا غیر فعال حساب.'
    ),
  },
};

function defaultWho(guide: PageGuide): LText {
  if (guide.who) return guide.who;
  const section = guide.section.en;
  if (section === 'Finance') {
    return t(
      'Finance staff, cashiers, and the accountant use this page. Leadership opens it when they need to trust a money number.',
      'کارمند مالی، صندوقدار و حسابدار از این صفحه استفاده می‌کنند. رهبری وقتی آن را باز می‌کند که باید به یک عدد پول اعتماد کند.',
      'مالي کارکوونکي، صندوقدار او محاسب دا پاڼه کاروي. رهبري یې هغه وخت پرانیزي چې باید پر یوې پیسو شمېرې باور وکړي.'
    );
  }
  if (section === 'HR') {
    return t(
      'HR officers and managers use this page. Payroll and leave later depend on the records kept here.',
      'کارمند منابع بشری و مدیران از این صفحه استفاده می‌کنند. معاش و رخصتی بعداً به سوابق اینجا وابسته است.',
      'د بشري منابعو کارکوونکي او مدیران دا پاڼه کاروي. معاش او رخصتي وروسته پر دلته ساتل شویو ریکارډونو ولاړ دي.'
    );
  }
  if (section === 'Asset & Inventory') {
    return t(
      'Storekeepers, asset officers, and branch managers use this page. Finance later values the same items.',
      'انباردار، مسئول دارایی و مدیر شعبه از این صفحه استفاده می‌کنند. مالی بعداً همان اقلام را ارزش‌گذاری می‌کند.',
      'ګدام ساتونکي، د شتمنۍ مسؤلین او د څانګې مدیران دا پاڼه کاروي. مالي وروسته هماغه توکي ارزوي.'
    );
  }
  if (section === 'Portals') {
    return t(
      'Students, guardians, teachers, or employees use this portal for their own records. Staff still keep the source data in the dashboard.',
      'شاگرد، سرپرست، استاد یا کارمند این پورتال را برای سوابق خود استفاده می‌کند. کارمند همچنان داده منبع را در داشبورد نگه می‌دارد.',
      'زده‌کوونکي، سرپرستان، ښوونکي یا کارکوونکي دا پورټل د خپلو ریکارډونو لپاره کاروي. کارکوونکي لا هم سرچینه معلومات په ډشبورډ کې ساتي.'
    );
  }
  return t(
    'Office staff who keep this list honest use the page every day. Leadership opens the same page when they need to check that the work was actually recorded.',
    'کارمندانی که این فهرست را صادق نگه می‌دارند هر روز از صفحه استفاده می‌کنند. رهبری همان صفحه را وقتی باز می‌کند که باید بداند کار واقعاً ثبت شده است.',
    'هغه کارکوونکي چې دا لړلیک رښتینی ساتي هره ورځ پاڼه کاروي. رهبري هماغه پاڼه هغه وخت پرانیزي چې باید وګوري کار واقعاً ثبت شوی که نه.'
  );
}

function screenOf(guide: PageGuide): PageScreen {
  return (
    PAGE_SCREENS[guide.href] ?? {
      kind: 'page',
      list: false,
      dialog: false,
      stats: [],
      headings: [],
      columns: [],
      fields: [],
    }
  );
}

function composeParts(guide: PageGuide, screen: PageScreen): LText {
  const special = SPECIAL[guide.href];
  if (special) return t(special.en, special.dr, special.ps);

  const stats = join(screen.stats, '');
  const columns = join(screen.columns, '');
  const fields = join(screen.fields, '');
  const headings = join(screen.headings, guide.title.en);

  if (screen.kind === 'dashboard') {
    return t(
      `Open ${guide.title.en}. The top of the page is the control header for this module.\n\nThe reading cards currently include ${stats || 'the live totals for this module'}. Use them as a morning check, not as a place to edit records.\n\nIf a card looks wrong, open the working list that created the number. Related pages: ${guide.related.join(', ') || 'the matching module list'}.`,
      `${guide.title.dr} را باز کنید. بالای صفحه سربرگ کنترول این ماژول است.\n\nکارت‌های خواندن فعلاً ${stats || 'جمع زنده این ماژول'} را دارند. آن‌ها را بررسی صبح بدانید، جای ویرایش سوابق نه.\n\nاگر کارتی نادرست به نظر رسید، فهرست کاری که عدد را ساخته باز کنید. صفحات مرتبط: ${guide.related.join('، ') || 'فهرست ماژول مربوط'}.`,
      `${guide.title.ps} پرانیزئ. د پاڼې پورته د دې ماډل کنټرول سرلیک دی.\n\nد لوستلو کارتونه اوس ${stats || 'د دې ماډل ژوندۍ ټولګه'} لري. هغه د سهار کتنه وګڼئ، د ریکارډ سمون ځای نه.\n\nکه کارت ناسم ښکاره شي، هغه کاري لړلیک پرانیزئ چې شمېره یې جوړه کړې. اړوندې پاڼې: ${guide.related.join('، ') || 'د اړوند ماډل لړلیک'}.`
    );
  }

  if (screen.kind === 'report') {
    return t(
      `Open ${guide.title.en}. First set the date range and any class, branch, or program filter. The cards on this page include ${stats || 'the totals for the chosen period'}.\n\nThe reading table, when present, shows ${columns || 'the rows behind those totals'}. These numbers are for reading. If a total looks wrong, go back to the operational page that created the records.`,
      `${guide.title.dr} را باز کنید. اول بازه تاریخ و هر فیلتر صنف، شعبه یا برنامه را تعیین کنید. کارت‌های این صفحه ${stats || 'جمع دوره انتخاب‌شده'} را دارند.\n\nجدول خواندن، اگر باشد، ${columns || 'سطرهای پشت آن جمع'} را نشان می‌دهد. این عددها برای خواندن‌اند. اگر جمعی نادرست به نظر رسید، به صفحه عملیاتی که سوابق را ساخته برگردید.`,
      `${guide.title.ps} پرانیزئ. لومړی د نېټې موده او د ټولګي، څانګې یا پروګرام فلټر وټاکئ. د دې پاڼې کارتونه ${stats || 'د ټاکل شوې دورې ټولګه'} لري.\n\nد لوستلو جدول، که وي، ${columns || 'د هغې ټولګې شاته کرښې'} ښيي. دا شمېرې د لوستلو لپاره دي. که ټولګه ناسمه ښکاره شي، هغې عملیاتي پاڼې ته ستون شئ چې ریکارډونه یې جوړ کړي.`
    );
  }

  if (screen.kind === 'settings') {
    return t(
      `Open ${guide.title.en}. The header names the setting. The form currently asks for ${fields || headings || 'the institute choices that belong here'}.\n\nRead the current value before you overwrite it. Save is the moment the rest of Pouyan starts using the new value, so change one group at a time and then open a real working page to confirm the rule is alive.`,
      `${guide.title.dr} را باز کنید. سربرگ تنظیم را نام می‌برد. فرم فعلاً ${fields || headings || 'انتخاب‌های مؤسسه که اینجا تعلق دارند'} را می‌خواهد.\n\nمقدار جاری را پیش از بازنویسی بخوانید. ذخیره همان لحظه‌ای است که بقیه پویان مقدار جدید را به کار می‌گیرد، پس یک گروه را عوض کنید و بعد یک صفحه کاری واقعی را باز کنید تا تأیید شود قاعده زنده است.`,
      `${guide.title.ps} پرانیزئ. سرلیک تنظیم نوموي. فورمه اوس ${fields || headings || 'د مؤسسې هغه انتخابونه چې دلته اړه لري'} غواړي.\n\nاوسنی ارزښت له بیا لیکلو مخکې ولولئ. خوندي کول هماغه شېبه ده چې پاتې پویان نوی ارزښت کاروي، نو یوه ډله بدله کړئ او بیا یوه ریښتینې کاري پاڼه پرانیزئ ترڅو تایید شي قاعده ژوندۍ ده.`
    );
  }

  if (screen.kind === 'form') {
    return t(
      `Open ${guide.title.en}. This page is a form, not a list. The fields currently include ${fields || headings || 'the facts the rest of the system cannot invent later'}.\n\nFill the required identity, dates, and links. Save writes the record. After save, open the related list and confirm the new row is there.`,
      `${guide.title.dr} را باز کنید. این صفحه فرم است، فهرست نیست. فیلدها فعلاً ${fields || headings || 'حقایقی که بقیه سیستم بعداً نمی‌تواند اختراع کند'} را دارند.\n\nهویت، تاریخ و پیوندهای لازم را پر کنید. ذخیره سابقه را می‌نویسد. بعد از ذخیره فهرست مربوط را باز کنید و تأیید کنید سطر جدید آنجا است.`,
      `${guide.title.ps} پرانیزئ. دا پاڼه فورمه ده، لړلیک نه. ساحې اوس ${fields || headings || 'هغه حقیقتونه چې پاتې سیسټم یې وروسته نشي جوړولی'} لري.\n\nاړینه پېژندنه، نېټې او تړاوونه ډک کړئ. خوندي کول ریکارډ لیکي. له خوندي کولو وروسته اړوند لړلیک پرانیزئ او تایید کړئ چې نوې کرښه هلته ده.`
    );
  }

  if (screen.kind === 'portal' || guide.section.en === 'Portals') {
    return t(
      `This is a portal window for ${guide.title.en}. The person sees only their own records. The screen currently shows ${headings || columns || 'the cards and list that belong to this person'}.\n\nRead first. Use a request or submit button only if the page offers it. Official corrections still happen on the matching staff page.`,
      `این پنجره پورتال برای ${guide.title.dr} است. شخص فقط سوابق خود را می‌بیند. صفحه فعلاً ${headings || columns || 'کارت‌ها و فهرست متعلق به همین شخص'} را نشان می‌دهد.\n\nاول بخوانید. فقط اگر صفحه دکمه درخواست یا ارسال داشت استفاده کنید. اصلاح رسمی هنوز در صفحه کارمند مربوط انجام می‌شود.`,
      `دا د ${guide.title.ps} لپاره د پورټل کړکۍ ده. کس یوازې خپل ریکارډونه ویني. پاڼه اوس ${headings || columns || 'هغه کارتونه او لړلیک چې همدې کس پورې اړه لري'} ښيي.\n\nلومړی ولولئ. یوازې که پاڼه د غوښتنې یا سپارلو تڼۍ ولري وکاروئ. رسمي سمون لا هم په اړوند کارکوونکي پاڼه کې کېږي.`
    );
  }

  const listBitsEn = [
    `Open ${guide.title.en}. The header names the job of this screen.`,
    stats ? `The cards across the top currently include ${stats}.` : 'If cards appear, they are the quick health check for this list.',
    screen.list
      ? 'Search finds a person, document, or code. The Filters button opens one dialog with every filter for this list.'
      : `The working area currently shows ${headings || 'the panels that belong to this page'}.`,
    columns ? `Each table row shows ${columns}.` : 'When a table is present, each row is one record.',
    screen.dialog
      ? `If your role can create or edit, the form dialog asks for ${fields || 'the fields that belong to this record'}.`
      : 'Open a row when you need the full record. Add, edit, or delete appear only if the role allows it.',
    'Empty and error messages use the same Ports style as the rest of Pouyan, so a missing record is obvious and a failed load is not silent.',
  ];
  const listBitsDr = [
    `${guide.title.dr} را باز کنید. سربرگ کار این صفحه را نام می‌برد.`,
    stats ? `کارت‌های بالا فعلاً ${stats} را دارند.` : 'اگر کارت ظاهر شود، بررسی سریع سلامت همین فهرست است.',
    screen.list
      ? 'جستجو شخص، سند یا کد را پیدا می‌کند. دکمه فیلترها یک گفتگو با همه فیلترهای این فهرست باز می‌کند.'
      : `بخش کاری فعلاً ${headings || 'پنل‌هایی که به این صفحه تعلق دارند'} را نشان می‌دهد.`,
    columns ? `هر سطر جدول ${columns} را نشان می‌دهد.` : 'وقتی جدول باشد، هر سطر یک سابقه است.',
    screen.dialog
      ? `اگر نقش شما بتواند ایجاد یا ویرایش کند، گفتگوی فرم ${fields || 'فیلدهای همین سابقه'} را می‌خواهد.`
      : 'وقتی سابقه کامل لازم است سطر را باز کنید. افزودن، ویرایش یا حذف فقط اگر نقش اجازه دهد ظاهر می‌شود.',
    'پیام خالی و خطا همان سبک Ports بقیه پویان را دارد تا سابقه گمشده آشکار باشد و بارگذاری ناموفق بی‌صدا نماند.',
  ];
  const listBitsPs = [
    `${guide.title.ps} پرانیزئ. سرلیک د دې پاڼې کار نوموي.`,
    stats ? `پورته کارتونه اوس ${stats} لري.` : 'که کارت راشي، د همدې لړلیک چټکه روغتیايي کتنه ده.',
    screen.list
      ? 'لټون کس، سند یا کوډ مومي. د فلټرونو تڼۍ د دې لړلیک ټول فلټرونه په یوه کړکۍ کې پرانیزي.'
      : `کاري برخه اوس ${headings || 'هغه پینلونه چې دې پاڼې پورې اړه لري'} ښيي.`,
    columns ? `د جدول هره کرښه ${columns} ښيي.` : 'کله چې جدول وي، هره کرښه یو ریکارډ دی.',
    screen.dialog
      ? `که رول مو جوړولی یا سمولی شي، د فورمې کړکۍ ${fields || 'د همدې ریکارډ ساحې'} غواړي.`
      : 'کله چې بشپړ ریکارډ ته اړتیا وي کرښه پرانیزئ. زیاتول، سمول یا ړنګول یوازې که رول اجازه ورکړي راځي.',
    'خالي او تېروتنې پیغامونه د پویان د نورو پاڼو په شان Ports بڼه لري ترڅو ورک ریکارډ ښکاره وي او ناکامه لوډ پټه پاتې نه شي.',
  ];

  return t(listBitsEn.join('\n\n'), listBitsDr.join('\n\n'), listBitsPs.join('\n\n'));
}

function defaultWatch(guide: PageGuide, screen: PageScreen): LText {
  if (guide.watch) return guide.watch;
  if (SPECIAL[guide.href]) {
    return t(
      'Do not train staff on a path that only redirects. Open the real working page named above.',
      'کارمند را روی مسیری که فقط تغییر مسیر می‌دهد آموزش ندهید. صفحه کاری واقعی نام‌برده در بالا را باز کنید.',
      'کارکوونکي په هغې لارې مه روزئ چې یوازې لېږدوي. پورته نومول شوې ریښتینې کاري پاڼه پرانیزئ.'
    );
  }
  if (guide.section.en === 'Finance' || guide.href.startsWith('/finance')) {
    return t(
      `On ${guide.title.en}, confirm finance is initialized and the period is the one you meant. If an operational save succeeds but the books do not change, check mapping, inactive accounts, and exchange rates before you tell anyone the money is finished.`,
      `در ${guide.title.dr} تأیید کنید مالی راه‌اندازی شده و دوره همان است که منظور داشتید. اگر ذخیره عملیاتی موفق شد اما دفاتر تغییر نکرد، پیش از آنکه به کسی بگویید پول تمام شده نگاشت، حساب غیرفعال و نرخ تبادله را بررسی کنید.`,
      `په ${guide.title.ps} کې تایید کړئ چې مالي پیل شوي او دوره هماغه ده چې مو مطلب وه. که عملیاتي خوندي کول بریالي شول خو کتابونه بدل نه شول، مخکې له دې چې چا ته ووایاست پیسې بشپړې شوې نقشه، غیر فعال حساب او د تبادلې نرخونه وګورئ.`
    );
  }
  if (screen.kind === 'portal') {
    return t(
      'If a portal number looks wrong, fix the staff source record and the portal permission. Do not ask the family to keep a private notebook.',
      'اگر عدد پورتال نادرست به نظر رسید، سابقه منبع کارمند و مجوز پورتال را درست کنید. از خانواده نخواهید دفترچه خصوصی نگه دارد.',
      'که د پورټل شمېره ناسمه ښکاره شي، د کارکوونکي سرچینه ریکارډ او د پورټل اجازه سمه کړئ. له کورنۍ مه غواړئ شخصي کتابچه وساتي.'
    );
  }
  return t(
    `Before you change ${guide.title.en}, search first and open the real record. Do not create a second copy because the first one was hard to find. If a button is missing, the role probably lacks create, edit, or delete. Ask administration to fix the role instead of borrowing another person’s login.`,
    `پیش از تغییر ${guide.title.dr} اول جستجو کنید و سابقه واقعی را باز کنید. چون سابقه اول سخت پیدا شد، نسخه دوم نسازید. اگر دکمه‌ای نیست، نقش احتمالاً ایجاد، ویرایش یا حذف ندارد. از اداره بخواهید نقش را درست کند، نه اینکه ورود شخص دیگر را قرض بگیرید.`,
    `د ${guide.title.ps} له بدلولو مخکې لومړی ولټوئ او ریښتینی ریکارډ پرانیزئ. ځکه چې لومړی ریکارډ سخت وموندل شو، دوهمه کاپي مه جوړوئ. که تڼۍ نشته، رول شاید جوړول، سمول یا ړنګول نه لري. له ادارې وغواړئ رول سم کړي، د بل کس ننوتل مه پور کړئ.`
  );
}

function kindLabel(kind: PageScreen['kind']): LText {
  const labels: Record<PageScreen['kind'], LText> = {
    list: t('Working list', 'فهرست کاری', 'کاري لړلیک'),
    page: t('Working page', 'صفحه کاری', 'کاري پاڼه'),
    dashboard: t('Control room', 'اتاق کنترول', 'کنټرول خونه'),
    report: t('Reading report', 'گزارش خواندنی', 'لوستل کېدونکی راپور'),
    settings: t('Settings form', 'فرم تنظیمات', 'د ترتیباتو فورمه'),
    form: t('Create or edit form', 'فرم ایجاد یا ویرایش', 'د جوړولو یا سمون فورمه'),
    portal: t('Portal window', 'پنجره پورتال', 'د پورټل کړکۍ'),
    redirect: t('Redirect path', 'مسیر تغییر مسیر', 'د لېږد لار'),
    hub: t('Report hub', 'مرکز گزارش', 'د راپور مرکز'),
  };
  return labels[kind];
}

function setupFor(guide: PageGuide, screen: PageScreen): LText {
  if (guide.href.startsWith('/finance') || guide.href === '/payments') {
    return t(
      'Before this page can tell the truth, finance must be initialized, the fiscal year must be open, and the needed accounts and mappings must be active. If the page uses foreign money, the day’s exchange rate must already be saved.',
      'پیش از آنکه این صفحه حقیقت بگوید، مالی باید راه‌اندازی شده باشد، سال مالی باز باشد و حساب‌ها و نگاشت‌های لازم فعال باشند. اگر صفحه پول ارزی دارد، نرخ همان روز باید از قبل ذخیره شده باشد.',
      'مخکې له دې چې دا پاڼه حقیقت ووایي، مالي باید پیل شوي وي، مالي کال خلاص وي او اړین حسابونه او نقشې فعالې وي. که پاڼه بهرنۍ پیسې لري، د هماغې ورځې نرخ باید له مخکې خوندي وي.'
    );
  }
  if (screen.kind === 'portal') {
    return t(
      'The portal account must exist, the person must be linked to the right student, child, class, or staff record, and the portal permission for this page must be granted. Staff still correct the source record in the dashboard.',
      'حساب پورتال باید وجود داشته باشد، شخص به شاگرد، فرزند، صنف یا سابقه کارمند درست وصل باشد و مجوز پورتال این صفحه داده شده باشد. کارمند همچنان سابقه منبع را در داشبورد درست می‌کند.',
      'د پورټل حساب باید وي، کس باید له سم زده‌کوونکي، ماشوم، ټولګي یا د کارکوونکي ریکارډ سره تړلی وي او د دې پاڼې پورټل اجازه ورکړل شوې وي. کارکوونکي لا هم سرچینه ریکارډ په ډشبورډ کې سموي.'
    );
  }
  if (guide.section.en === 'Academic' || guide.section.en === 'Admissions') {
    return t(
      'Academic years, terms, programs, and classes should already exist. A student record should be created before fees, attendance, exams, or portal login can sit on top of it.',
      'سال تعلیمی، ترم، برنامه و صنف باید از قبل وجود داشته باشند. سابقه شاگرد باید ساخته شود پیش از آنکه فیس، حاضری، امتحان یا ورود پورتال روی آن بنشیند.',
      'تعلیمي کلونه، ترمونه، پروګرامونه او ټولګي باید له مخکې وي. د زده‌کوونکي ریکارډ باید جوړ شي مخکې له دې چې فیس، حاضري، ازموینه یا پورټل ننوتل پرې کېښودل شي.'
    );
  }
  if (guide.section.en === 'HR') {
    return t(
      'The employee, designation, and contract should exist first. Attendance and leave later feed payroll, and approved payroll later feeds finance.',
      'اول کارمند، بست و قرارداد باید وجود داشته باشد. حاضری و رخصتی بعداً معاش را تغذیه می‌کند و معاش تأییدشده بعداً مالی را.',
      'لومړی کارکوونکی، بست او قرارداد باید وي. حاضري او رخصتي وروسته معاش تغذیه کوي او تایید شوی معاش وروسته مالي.'
    );
  }
  if (guide.section.en === 'Asset & Inventory') {
    return t(
      'Categories, units, warehouses, and holders should exist before stock or custody moves. Finance valuation later reads the same assets and stock.',
      'دسته، واحد، گدام و نگهدارنده باید پیش از حرکت موجودی یا حضانت وجود داشته باشند. ارزش‌گذاری مالی بعداً همان دارایی و موجودی را می‌خواند.',
      'کټګورۍ، واحدونه، ګدامونه او ساتونکي باید د موجودۍ یا ساتنې له حرکت مخکې وي. مالي ارزونه وروسته هماغه شتمنۍ او موجودي لولي.'
    );
  }
  return t(
    'Open this page only after the records it depends on already exist. If a dropdown is empty, go back to the setup page that creates those choices.',
    'این صفحه را فقط وقتی باز کنید که سوابق وابسته‌اش از قبل وجود داشته باشند. اگر فهرست کشویی خالی است، به صفحه تنظیمی برگردید که آن انتخاب‌ها را می‌سازد.',
    'دا پاڼه یوازې هغه وخت پرانیزئ چې اړوند ریکارډونه یې له مخکې وي. که کشوي لړلیک خالي وي، هغې تنظیم پاڼې ته ستون شئ چې هغه انتخابونه جوړوي.'
  );
}

function detailFor(guide: PageGuide, screen: PageScreen, parts: LText, setup: LText): LText {
  const kind = kindLabel(screen.kind);
  const cards = join(screen.stats, '');
  const columns = join(screen.columns, '');
  const fields = join(screen.fields, '');
  const headings = join(screen.headings, '');
  const related = guide.related.join(', ') || 'none listed';
  return t(
    [
      `${guide.title.en} lives at ${guide.href}. It belongs to the ${guide.section.en} family and is a ${kind.en.toLowerCase()}.`,
      headings ? `The names and headings currently visible on the screen include ${headings}.` : `The header names the job of ${guide.title.en}.`,
      cards ? `The cards or summary labels currently include ${cards}. Read them before you edit anything.` : 'If summary cards appear, they are the quick health check for this page.',
      screen.list ? 'Search finds a person, document, or code. Filters open one dialog with every filter for this list. Pagination keeps a long table readable.' : 'This page is not a simple register. Read the panels in order from top to bottom.',
      columns ? `Each table row currently shows ${columns}. Open a row when you need the full record.` : 'When a table is present, each row is one record.',
      fields ? `The form or choice lists currently ask for ${fields}.` : screen.dialog ? 'If your role can create or edit, a form dialog collects the facts this record needs.' : 'Create, edit, and delete appear only when the role allows them.',
      `Daily path: ${guide.how.en}`,
      `Setup this page waits for: ${setup.en}`,
      `Nearby pages: ${related}.`,
      `Screen walk-through: ${parts.en}`,
    ].join('\n\n'),
    [
      `${guide.title.dr} در ${guide.href} است. به خانواده ${guide.section.dr} تعلق دارد و یک ${kind.dr} است.`,
      headings ? `نام‌ها و سربرگ‌هایی که فعلاً روی صفحه دیده می‌شوند شامل ${headings} است.` : `سربرگ کار ${guide.title.dr} را نام می‌برد.`,
      cards ? `کارت‌ها یا برچسب‌های خلاصه فعلاً شامل ${cards} است. پیش از هر ویرایش آن‌ها را بخوانید.` : 'اگر کارت خلاصه ظاهر شود، بررسی سریع سلامت همین صفحه است.',
      screen.list ? 'جستجو شخص، سند یا کد را پیدا می‌کند. فیلترها یک گفتگو با همه فیلترهای این فهرست باز می‌کند. صفحه‌بندی جدول بلند را خوانا نگه می‌دارد.' : 'این صفحه دفتر ساده نیست. پنل‌ها را به ترتیب از بالا به پایین بخوانید.',
      columns ? `هر سطر جدول فعلاً ${columns} را نشان می‌دهد. وقتی سابقه کامل لازم است سطر را باز کنید.` : 'وقتی جدول باشد، هر سطر یک سابقه است.',
      fields ? `فرم یا فهرست انتخاب فعلاً ${fields} را می‌خواهد.` : screen.dialog ? 'اگر نقش شما بتواند ایجاد یا ویرایش کند، گفتگوی فرم حقایق لازم این سابقه را جمع می‌کند.' : 'ایجاد، ویرایش و حذف فقط وقتی ظاهر می‌شود که نقش اجازه دهد.',
      `مسیر روزانه: ${guide.how.dr}`,
      `راه‌اندازی که این صفحه منتظر آن است: ${setup.dr}`,
      `صفحات نزدیک: ${guide.related.join('، ') || 'فهرست نشده'}.`,
      `گردش صفحه: ${parts.dr}`,
    ].join('\n\n'),
    [
      `${guide.title.ps} په ${guide.href} کې ده. د ${guide.section.ps} کورنۍ پورې اړه لري او یوه ${kind.ps} ده.`,
      headings ? `هغه نومونه او سرلیکونه چې اوس په پاڼه کې ښکاري ${headings} پکې دي.` : `سرلیک د ${guide.title.ps} کار نوموي.`,
      cards ? `کارتونه یا لنډیز نښې اوس ${cards} لري. له هر سمون مخکې یې ولولئ.` : 'که لنډیز کارت راشي، د همدې پاڼې چټکه روغتیايي کتنه ده.',
      screen.list ? 'لټون کس، سند یا کوډ مومي. فلټرونه د دې لړلیک ټول فلټرونه په یوه کړکۍ کې پرانیزي. پاڼه بندي اوږد جدول لوستل کېدونکی ساتي.' : 'دا پاڼه ساده دفتر نه ده. پینلونه له پورته تر ښکته په ترتیب ولولئ.',
      columns ? `د جدول هره کرښه اوس ${columns} ښيي. کله چې بشپړ ریکارډ ته اړتیا وي کرښه پرانیزئ.` : 'کله چې جدول وي، هره کرښه یو ریکارډ دی.',
      fields ? `فورمه یا د انتخاب لړلیک اوس ${fields} غواړي.` : screen.dialog ? 'که رول مو جوړولی یا سمولی شي، د فورمې کړکۍ د دې ریکارډ اړین حقیقتونه راټولوي.' : 'جوړول، سمول او ړنګول یوازې هغه وخت راځي چې رول اجازه ورکړي.',
      `ورځنۍ لار: ${guide.how.ps}`,
      `هغه تنظیم چې دا پاڼه ورته انتظار باسي: ${setup.ps}`,
      `نږدې پاڼې: ${guide.related.join('، ') || 'نه دي لړلیک شوي'}.`,
      `د پاڼې ګرځېدنه: ${parts.ps}`,
    ].join('\n\n')
  );
}

export function enrichPageGuide(guide: PageGuide): PageGuide {
  const extra = OVERRIDES[guide.href];
  const screen = screenOf(guide);
  const who = extra?.who ?? defaultWho(guide);
  const parts = extra?.parts ?? guide.parts ?? composeParts(guide, screen);
  const watch = extra?.watch ?? defaultWatch(guide, screen);
  const setup = setupFor(guide, screen);
  return {
    ...guide,
    who,
    parts,
    watch,
    kind: screen.kind,
    cards: screen.stats,
    columns: screen.columns,
    fields: screen.fields,
    headings: screen.headings,
    setup,
    detail: detailFor(guide, screen, parts, setup),
  };
}
