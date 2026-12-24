import { t, type DocSection } from './types';

export const SYSTEM_DOC_SECTIONS: DocSection[] = [
  {
    id: 'purpose',
    title: t('What Pouyan is, in ordinary language', 'پویان به زبان معمولی چیست', 'پویان په عادي ژبه څه دی'),
    parts: t(
      'Read this first if you want the reason the product exists, not only the menu names.',
      'اگر دلیل وجود محصول را می‌خواهید، نه فقط نام منوها، اول این را بخوانید.',
      'که د محصول د شتون دلیل غواړئ، یوازې د مینو نومونه نه، لومړی دا ولولئ.'
    ),
    body: t(
      'Pouyan is one system for one institute, or for many institutes that must never see each other’s records. A course center, a private institute, a school, a college, and a madrasa can all live on the same platform. Each institute is a tenant. Students, payments, journals, and warehouse items stay inside that tenant.\n\nThe product exists so teaching and money stop living in separate notebooks. A student is admitted, enrolled, charged, paid, taught, graded, and reported in one story. Families see a limited window of the same records through portals. Staff do the real work in the dashboard.\n\nThis document is for CEO and Super Admin. It explains why each page was built, how pages lean on each other, and what each part of a screen is for. The catalog at the bottom walks every page.',
      'پویان یک سیستم برای یک مؤسسه است، یا برای چند مؤسسه که هرگز نباید سوابق یکدیگر را ببینند. مرکز آموزشی، مؤسسه خصوصی، مکتب، پوهنتون و مدرسه همه می‌توانند روی همان پلتفرم زندگی کنند. هر مؤسسه یک نهاد است. شاگرد، پرداخت، سند و اقلام گدام داخل همان نهاد می‌مانند.\n\nمحصول برای این است که تدریس و پول در دفترچه‌های جدا زندگی نکنند. شاگرد پذیرفته، ثبت‌نام، فیس، پرداخت، تدریس، نمره و گزارش در یک داستان می‌شود. خانواده پنجره محدود همان سوابق را از پورتال می‌بیند. کارمند کار واقعی را در داشبورد انجام می‌دهد.\n\nاین سند برای مدیرعامل و مدیر کل است. توضیح می‌دهد هر صفحه چرا ساخته شد، صفحات چگونه به هم تکیه می‌کنند و هر بخش صفحه برای چیست. فهرست پایین هر صفحه را می‌گردد.',
      'پویان د یوې مؤسسې لپاره یو سیسټم دی، یا د څو مؤسسو لپاره چې باید هیڅکله د یو بل ریکارډ ونه ویني. روزنیز مرکز، خصوصي مؤسسه، ښوونځی، پوهنتون او مدرسه ټول پر هماغه پلیټ فارم ژوند کولی شي. هره مؤسسه یوه اداره ده. زده‌کوونکي، تادیات، اسناد او د ګدام توکي د هماغې ادارې دننه پاتې کېږي.\n\nمحصول د دې لپاره دی چې تدریس او پیسې په جلا کتابچو کې ونه ژوند وکړي. زده‌کوونکی داخل، ثبت، فیس، تادیه، تدریس، نمره او راپور په یوه کیسه کې کېږي. کورنۍ د هماغو ریکارډونو محدوده کړکۍ د پورټل له لارې ویني. کارکوونکي ریښتینی کار په ډشبورډ کې کوي.\n\nدا سند د اجرایوي مدیر او سوپر اډمین لپاره دی. تشریح کوي چې هره پاڼه ولې جوړه شوه، پاڼې څنګه یو پر بل تکیه کوي او د پاڼې هره برخه د څه لپاره ده. لاندې لړلیک هره پاڼه ګرځي.'
    ),
  },
  {
    id: 'how-to-read-a-page',
    title: t('How to read any Pouyan page', 'هر صفحه پویان را چگونه بخوانید', 'د پویان هره پاڼه څنګه ولولئ'),
    parts: t(
      'Most screens share the same parts. Learn this once, then the catalog becomes easy.',
      'بیشتر صفحه‌ها بخش‌های یکسان دارند. این را یک‌بار بیاموزید، بعد فهرست آسان می‌شود.',
      'ډېری پاڼې ورته برخې لري. دا یو ځل زده کړئ، بیا لړلیک اسانه کېږي.'
    ),
    body: t(
      'Almost every working page starts with a header: the page name and one sentence about the job. Under that you usually find Search. The Filters button opens one dialog with every filter, so the list stays calm. The table is the working list. Each row is one record. Row actions let a permitted person view, edit, or delete. Pagination sits under a long table.\n\nIf the role can create, Add opens a form dialog. Save writes the record. Cancel leaves the old data alone. Empty and error banners tell you when the list is truly empty or when the load failed.\n\nDashboard pages are different. They show cards and charts. They are for reading, then jumping to the real list. Settings pages are also different. They hold groups of choices. After save, open a real working page and confirm the new rule is alive.',
      'تقریباً هر صفحه کاری با سربرگ آغاز می‌شود: نام صفحه و یک جمله درباره کار. زیر آن معمولاً جستجو را می‌یابید. دکمه فیلترها یک گفتگو با همه فیلترها باز می‌کند تا فهرست آرام بماند. جدول فهرست کاری است. هر سطر یک سابقه است. اقدام‌های سطر به شخص مجاز اجازه دیدن، ویرایش یا حذف می‌دهد. صفحه‌بندی زیر جدول بلند است.\n\nاگر نقش بتواند ایجاد کند، افزودن گفتگوی فرم را باز می‌کند. ذخیره سابقه را می‌نویسد. لغو داده قبلی را دست نمی‌زند. بنر خالی و خطا می‌گوید فهرست واقعاً خالی است یا بارگذاری شکست خورده.\n\nصفحات داشبورد فرق دارند. کارت و نمودار نشان می‌دهند. برای خواندن‌اند و بعد پریدن به فهرست واقعی. صفحات تنظیمات نیز فرق دارند. گروه‌های انتخاب را نگه می‌دارند. بعد از ذخیره، یک صفحه کاری واقعی را باز کنید و تأیید کنید قاعده جدید زنده است.',
      'نږدې هره کاري پاڼه د سرلیک سره پیلېږي: د پاڼې نوم او یوه جمله د کار په اړه. لاندې یې معمولاً لټون مومئ. د فلټرونو تڼۍ د ټولو فلټرونو یوه کړکۍ پرانیزي ترڅو لړلیک ارام پاتې شي. جدول کاري لړلیک دی. هره کرښه یو ریکارډ دی. د کرښې اقدامونه مجاز کس ته لیدل، سمول یا ړنګول اجازه ورکوي. پاڼه بندي د اوږد جدول لاندې ده.\n\nکه رول جوړولی شي، زیاتول د فورمې کړکۍ پرانیزي. خوندي کول ریکارډ لیکي. لغوه پخواني معلومات نه لمسوي. خالي او تېروتنې بینرونه وایي چې لړلیک واقعاً خالي دی یا لوډ ناکام شو.\n\nد ډشبورډ پاڼې توپیر لري. کارتونه او chart ښيي. د لوستلو لپاره دي، بیا ریښتیني لړلیک ته ځي. د ترتیباتو پاڼې هم توپیر لري. د انتخابونو ډلې ساتي. له خوندي کولو وروسته یوه ریښتینې کاري پاڼه پرانیزئ او تایید کړئ چې نوی قاعده ژوندۍ ده.'
    ),
  },
  {
    id: 'architecture',
    title: t('How the system is built', 'سیستم چگونه ساخته شده', 'سیسټم څنګه جوړ شوی'),
    parts: t(
      'A short, honest picture of the app, the database, permissions, and languages.',
      'تصویر کوتاه و صادق برنامه، پایگاه داده، مجوزها و زبان‌ها.',
      'د اپ، ډیټابیس، اجازو او ژبو لنډ او رښتینی انځور.'
    ),
    body: t(
      'The web app is Next.js. Data lives in PostgreSQL through Supabase. Every dashboard page is private. Search engines should not index it.\n\nAccess is `{module}.{action}`: view, create, edit, delete. If a person cannot view, the page is blocked and the sidebar item is hidden. Lists use the shared Ports UI so every module feels like the same product.\n\nThe interface works in English, Dari, and Pashto. Finance amounts keep high precision. Posted journals cannot be silently rewritten. Tenant isolation is enforced in the APIs, not only by hiding a menu.',
      'برنامه وب Next.js است. داده در PostgreSQL از طریق Supabase است. هر صفحه داشبورد خصوصی است. موتور جستجو نباید آن را فهرست کند.\n\nدسترسی `{module}.{action}` است: مشاهده، ایجاد، ویرایش، حذف. اگر شخص نتواند ببیند، صفحه بسته می‌شود و مورد نوار کناری پنهان می‌شود. فهرست‌ها از رابط مشترک Ports استفاده می‌کنند تا هر ماژول همان محصول به نظر برسد.\n\nرابط به انگلیسی، دری و پشتو کار می‌کند. مبالغ مالی دقت بالا را نگه می‌دارند. سند ثبت‌شده بی‌صدا بازنویسی نمی‌شود. جداسازی نهاد در API اجرا می‌شود، نه فقط با پنهان کردن منو.',
      'وېب اپ Next.js دی. معلومات د Supabase له لارې په PostgreSQL کې دي. د ډشبورډ هره پاڼه خصوصي ده. د لټون انجن باید یې فهرست نه کړي.\n\nلاسرسی `{module}.{action}` دی: لیدل، جوړول، سمول، ړنګول. که کس ونه شي لیدلی، پاڼه بندېږي او اړخیز توکی پټېږي. لړلیکونه ګډ Ports UI کاروي ترڅو هر ماډل هماغه محصول ښکاره شي.\n\nانٹرفیس په انګلیسي، دري او پښتو کار کوي. مالي مبلغونه لوړ دقت ساتي. ثبت شوی سند په پټه بیا نه لیکل کېږي. د ادارې جلاوالی په API کې پلي کېږي، یوازې د مینو په پټولو نه.'
    ),
  },
  {
    id: 'modules-map',
    title: t('How the modules lean on each other', 'ماژول‌ها چگونه به هم تکیه می‌کنند', 'ماډلونه څنګه یو پر بل تکیه کوي'),
    parts: t(
      'See the chain from organization to teaching, money, staff, warehouse, and reports.',
      'زنجیره را از سازمان تا تدریس، پول، کارمند، گدام و گزارش ببینید.',
      'زنځیر له سازمان تر تدریس، پیسو، کارکوونکو، ګدام او راپور وګورئ.'
    ),
    body: t(
      'Organization creates the tenant, branches, academic years, and terms. Academic creates programs, classes, teachers, students, attendance, exams, and grades. Admissions feeds students into that academic structure.\n\nFinance attaches fee structures to programs, student fees to students, invoices to fees, and payments to invoices. Those events post journals. HR creates employees; payroll later posts salary journals. Inventory tracks assets and stock; finance values them. Communication notifies the same people. Reports read the operational and posted records.\n\nUsers and roles decide who may open each page. Settings holds appearance, backup, manuals, and profile. If you skip organization or finance initialization, later pages still open, but they cannot finish their job.',
      'سازمان نهاد، شعبه، سال تعلیمی و ترم را می‌سازد. تعلیمی برنامه، صنف، استاد، شاگرد، حاضری، امتحان و نمره را می‌سازد. پذیرش شاگرد را به همان ساختار تعلیمی می‌فرستد.\n\nمالی ساختار فیس را به برنامه، فیس شاگرد را به شاگرد، بل را به فیس و پرداخت را به بل وصل می‌کند. این رویدادها سند ثبت می‌کنند. منابع بشری کارمند می‌سازد؛ معاش بعداً سند معاش ثبت می‌کند. انبار دارایی و موجودی را پیگیری می‌کند؛ مالی آن‌ها را ارزش‌گذاری می‌کند. ارتباطات همان افراد را خبر می‌کند. گزارش سوابق عملیاتی و ثبت‌شده را می‌خواند.\n\nکاربر و نقش تصمیم می‌گیرند چه کسی هر صفحه را باز کند. تنظیمات ظاهر، پشتیبان، راهنما و پروفایل را نگه می‌دارد. اگر سازمان یا راه‌اندازی مالی را رد کنید، صفحات بعدی هنوز باز می‌شوند، اما کار خود را تمام نمی‌کنند.',
      'سازمان اداره، څانګه، تعلیمي کال او ترم جوړوي. تعلیمي برخه پروګرام، ټولګی، ښوونکی، زده‌کوونکی، حاضري، ازموینه او نمره جوړوي. داخله زده‌کوونکی هماغه تعلیمي جوړښت ته لېږي.\n\nمالي د فیس جوړښت له پروګرام، د زده‌کوونکي فیس له زده‌کوونکي، بل له فیس او تادیه له بل سره تړي. دا پیښې اسناد ثبتوي. بشري منابع کارکوونکی جوړوي؛ معاش وروسته د معاش سند ثبتوي. ګدام شتمني او موجودي تعقیبوي؛ مالي یې ارزوي. اړیکې هماغه کسان خبروي. راپور عملیاتي او ثبت شوي ریکارډونه لولي.\n\nکاروونکي او رولونه پرېکړه کوي چې څوک هره پاڼه پرانیزي. ترتیبات بڼه، بیک اپ، لارښود او پروفایل ساتي. که سازمان یا مالي پیل پرېږدئ، وروستۍ پاڼې لا پرانیستل کېږي، خو خپل کار نه شي پای ته رسولی.'
    ),
  },
  {
    id: 'roles',
    title: t('Roles, portals, and who may read this', 'نقش‌ها، پورتال‌ها و چه کسی این را می‌خواند', 'رولونه، پورټلونه او څوک دا لولي'),
    parts: t(
      'Understand full-access roles, ordinary admins, and portal users.',
      'نقش‌های دسترسی کامل، مدیران عادی و کاربران پورتال را بفهمید.',
      'د بشپړ لاسرسي رولونه، عادي مدیران او د پورټل کاروونکي وپېژنئ.'
    ),
    body: t(
      'CEO and Super Admin receive every permission on seed and when a new permission is created. Organization admins receive operational dashboard permissions except `roles.create` and except User Manual / System Docs.\n\nStudents, guardians, teachers, and employees receive portal modules `portal_{portal}_{page}`. User Manual and System Docs stay with leadership so the complete operating picture is not scattered across every desk.\n\nIf a person cannot see a page, check the role before you rebuild the page. Most “broken” menus are missing `.view`.',
      'مدیرعامل و مدیر کل هنگام seed و هنگام ساخت مجوز جدید همه مجوزها را می‌گیرند. مدیران سازمان مجوز داشبورد عملیاتی را می‌گیرند به‌جز `roles.create` و به‌جز راهنمای کاربر / اسناد سیستم.\n\nشاگرد، سرپرست، استاد و کارمند ماژول‌های پورتال `portal_{portal}_{page}` را می‌گیرند. راهنمای کاربر و اسناد سیستم نزد رهبری می‌مانند تا تصویر کامل کار روی هر میز پخش نشود.\n\nاگر شخص نتواند صفحه‌ای را ببیند، پیش از بازسازی صفحه نقش را بررسی کنید. بیشتر منوهای «خراب» `.view` ندارند.',
      'اجرایوي مدیر او سوپر اډمین د seed پر مهال او کله چې نوې اجازه جوړه شي ټولې اجازې اخلي. د سازمان مدیران عملیاتي ډشبورډ اجازې اخلي پرته له `roles.create` او پرته له د کارونکي لارښود / د سیسټم اسناد.\n\nزده‌کوونکي، سرپرستان، ښوونکي او کارکوونکي د پورټل ماډلونه `portal_{portal}_{page}` اخلي. د کارونکي لارښود او د سیسټم اسناد له رهبرۍ سره پاتې کېږي ترڅو د کار بشپړ انځور په هر میز ونه ویشل شي.\n\nکه کس پاڼه ونه شي لیدلی، د پاڼې له بیا جوړولو مخکې رول وګورئ. ډېری «خرابې» مینوګانې `.view` نه لري.'
    ),
  },
  {
    id: 'finance-why',
    title: t('Why finance is more than a fee notebook', 'چرا مالی بیشتر از دفترچه فیس است', 'مالي ولې د فیس له کتابچې زیات دی'),
    parts: t(
      'Understand why cashiers, accountants, and leadership each need a different finance page.',
      'بفهمید چرا صندوقدار، حسابدار و رهبری هر کدام به صفحه مالی متفاوت نیاز دارند.',
      'وپوهېږئ چې ولې صندوقدار، محاسب او رهبري هر یو جلا مالي پاڼې ته اړتیا لري.'
    ),
    body: t(
      'A fee notebook can say a student paid. It cannot prove cash, receivable, revenue, tax, payroll, inventory, and equity at the same time. The finance module turns operational events into double-entry books.\n\nCashiers still use Payments. Accountants use journals and the ledger. Leadership uses the dashboard and statements. The engine posts through account mappings so staff do not invent account codes at the counter.\n\nWithout initialization, operational pages may still save receipts while accounting reports stay empty. That is why the Finance Dashboard asks you to initialize books before you trust the cards.',
      'دفترچه فیس می‌تواند بگوید شاگرد پرداخت کرده. نمی‌تواند همزمان نقد، دریافتنی، عاید، مالیه، معاش، موجودی و سرمایه را ثابت کند. ماژول مالی رویداد عملیاتی را به دفتر دوطرفه تبدیل می‌کند.\n\nصندوقدار همچنان پرداخت را استفاده می‌کند. حسابدار اسناد و دفتر را. رهبری داشبورد و صورت‌ها را. موتور از طریق نگاشت حساب ثبت می‌کند تا کارمند در پیشخوان کد حساب اختراع نکند.\n\nبدون راه‌اندازی، صفحات عملیاتی ممکن است هنوز رسید ذخیره کنند اما گزارش حسابداری خالی بماند. برای همین داشبورد مالی از شما می‌خواهد پیش از اعتماد به کارت‌ها دفاتر را راه‌اندازی کنید.',
      'د فیس کتابچه کولی شي ووایي چې زده‌کوونکي تادیه کړې. نشي کولی په یوه وخت کې نغدي، ترلاسه کېدونکي، عواید، مالیه، معاش، موجودي او پانګه ثابت کړي. مالي ماډل عملیاتي پیښې دوه اړخیزو کتابونو ته بدلوي.\n\nصندوقدار لا هم تادیات کاروي. محاسب اسناد او لیجر. رهبري ډشبورډ او راپورونه. انجن د حساب د نقشې له لارې ثبتوي ترڅو کارکوونکی په کاونټر د حساب کوډ جوړ نه کړي.\n\nپرته له پیل، عملیاتي پاڼې ښايي لا هم رسید خوندي کړي خو د محاسبې راپورونه خالي پاتې شي. له همدې امله مالي ډشبورډ درڅخه غواړي چې له کارتونو د باور مخکې کتابونه پیل کړئ.'
    ),
  },
  {
    id: 'finance-templates',
    title: t('Templates and the chart of accounts', 'قالب‌ها و جدول حساب‌ها', 'قالبونه او د حسابونو چارټ'),
    parts: t(
      'Learn the account ranges and why some donation accounts stay inactive on a course-center chart.',
      'محدوده حساب‌ها را بیاموزید و بدانید چرا برخی حساب‌های کمک در جدول مرکز آموزشی غیرفعال می‌مانند.',
      'د حسابونو حدونه زده کړئ او وپېژنئ چې ولې ځینې د مرستې حسابونه د روزنیز مرکز په چارټ کې غیر فعال پاتې کېږي.'
    ),
    body: t(
      'On Finance Settings or the Finance Dashboard the institute chooses COURSE_CENTER, PRIVATE_INSTITUTE, SCHOOL_ACADEMIC, COLLEGE_INSTITUTE, or MADRASA. Initialization creates the chart, mappings, and template-specific accounts.\n\nCodes 1000–1999 are assets, 2000–2999 liabilities, 3000–3999 equity and funds, 4000–4999 revenue, and 5000–5999 expenses. Group accounts organize. Only posting accounts receive journals. Cash AFN/USD is 1010/1011. Bank AFN/USD is 1020/1021. Student receivable is 1100. Tuition income is 4010. Deferred tuition is 2100. Salaries payable is 2020. Accounts payable is 2010.\n\nSome donation, scholarship, Zakat, and Waqf accounts are inactive on a course-center chart and active on school, private institute, or madrasa templates. Do not post to an inactive account. Change the template or activate the account with a proper chart change, then post.',
      'در تنظیمات مالی یا داشبورد مالی مؤسسه COURSE_CENTER، PRIVATE_INSTITUTE، SCHOOL_ACADEMIC، COLLEGE_INSTITUTE یا MADRASA را انتخاب می‌کند. راه‌اندازی جدول، نگاشت و حساب‌های ویژه قالب را می‌سازد.\n\nکدهای ۱۰۰۰–۱۹۹۹ دارایی، ۲۰۰۰–۲۹۹۹ بدهی، ۳۰۰۰–۳۹۹۹ سرمایه و صندوق، ۴۰۰۰–۴۹۹۹ عاید و ۵۰۰۰–۵۹۹۹ مصرف است. حساب گروهی سازمان می‌دهد. فقط حساب ثبت‌پذیر سند می‌گیرد. نقد افغانی/دالر ۱۰۱۰/۱۰۱۱ است. بانک افغانی/دالر ۱۰۲۰/۱۰۲۱ است. دریافتنی شاگرد ۱۱۰۰ است. عاید فیس ۴۰۱۰ است. فیس معوق ۲۱۰۰ است. معاش پرداختنی ۲۰۲۰ است. پرداختنی ۲۰۱۰ است.\n\nبرخی حساب‌های کمک، بورسیه، زکات و وقف در جدول مرکز آموزشی غیرفعال و در قالب مکتب، مؤسسه خصوصی یا مدرسه فعال‌اند. به حساب غیرفعال ثبت نکنید. قالب را عوض کنید یا حساب را با تغییر درست جدول فعال کنید و بعد ثبت کنید.',
      'په مالي ترتیباتو یا مالي ډشبورډ کې مؤسسه COURSE_CENTER، PRIVATE_INSTITUTE، SCHOOL_ACADEMIC، COLLEGE_INSTITUTE یا MADRASA ټاکي. پیل چارټ، نقشه او د قالب ځانګړي حسابونه جوړوي.\n\nکوډونه ۱۰۰۰–۱۹۹۹ شتمنۍ، ۲۰۰۰–۲۹۹۹ پورونه، ۳۰۰۰–۳۹۹۹ پانګه او صندوقونه، ۴۰۰۰–۴۹۹۹ عواید او ۵۰۰۰–۵۹۹۹ لګښتونه دي. ډله‌ییز حساب تنظیم کوي. یوازې د ثبت حساب سند اخلي. نغدي افغانۍ/ډالر ۱۰۱۰/۱۰۱۱ دی. بانک افغانۍ/ډالر ۱۰۲۰/۱۰۲۱ دی. د زده‌کوونکي ترلاسه کېدونکي ۱۱۰۰ دي. د فیس عواید ۴۰۱۰ دي. ځنډېدلی فیس ۲۱۰۰ دی. د معاش د ورکړې حساب ۲۰۲۰ دی. د ورکړې حساب ۲۰۱۰ دی.\n\nځینې د مرستې، بورس، زکات او وقف حسابونه د روزنیز مرکز په چارټ کې غیر فعال او د ښوونځي، خصوصي مؤسسې یا مدرسې په قالبونو کې فعال دي. غیر فعال حساب ته مه ثبتوئ. قالب بدل کړئ یا حساب د چارټ په سم بدلون فعال کړئ، بیا ثبت کړئ.'
    ),
  },
  {
    id: 'finance-flow',
    title: t('The student money path', 'مسیر پول شاگرد', 'د زده‌کوونکي د پیسو لار'),
    parts: t(
      'Follow one fee from program to posted journal, including discount, refund, and online payment.',
      'یک فیس را از برنامه تا سند ثبت‌شده دنبال کنید، از جمله تخفیف، برگشتی و پرداخت آنلاین.',
      'یو فیس له پروګرام تر ثبت شوي سند تعقیب کړئ، په شمول تخفیف، بیرته ورکړې او انلاین تادیې.'
    ),
    body: t(
      'The path is Program → Fee Structure → Student Fee → Invoice → Payment → Receipt → Journal → Ledger → Reports. An earned tuition invoice typically debits student receivable 1100 and credits tuition income 4010. A cash payment debits cash 1010/1011 and credits 1100.\n\nAdvance tuition received before delivery credits deferred revenue 2100. Later recognition moves 2100 to 4010. A discount debits 4400 and credits 1100. A paid refund debits 4420 and credits cash. Online payment may debit clearing 1040 until gateway settlement moves it to bank.\n\nCredit notes and reversals keep history. Deleting a posted claim is not the correction method. If a parent disputes a balance, open the invoice, the payments, and the journal before you change anything.',
      'مسیر این است: برنامه → ساختار فیس → فیس شاگرد → بل → پرداخت → رسید → سند → دفتر → گزارش. بل تحقق‌یافته فیس معمولاً دریافتنی شاگرد ۱۱۰۰ را بدهکار و عاید فیس ۴۰۱۰ را بستانکار می‌کند. پرداخت نقد، نقد ۱۰۱۰/۱۰۱۱ را بدهکار و ۱۱۰۰ را بستانکار می‌کند.\n\nفیس پیش‌پرداخت پیش از ارائه خدمت عاید معوق ۲۱۰۰ را بستانکار می‌کند. تحقق بعدی ۲۱۰۰ را به ۴۰۱۰ می‌برد. تخفیف ۴۴۰۰ را بدهکار و ۱۱۰۰ را بستانکار می‌کند. برگشتی پرداخت‌شده ۴۴۲۰ را بدهکار و نقد را بستانکار می‌کند. پرداخت آنلاین ممکن است تصفیه ۱۰۴۰ را بدهکار کند تا تسویه دروازه آن را به بانک ببرد.\n\nاعتبارنامه و برگشت سابقه را نگه می‌دارند. حذف ادعای ثبت‌شده روش اصلاح نیست. اگر والدین مانده را رد کند، پیش از هر تغییر بل، پرداخت‌ها و سند را باز کنید.',
      'لار دا ده: پروګرام → د فیس جوړښت → د زده‌کوونکي فیس → بل → تادیه → رسید → سند → لیجر → راپورونه. تحقق شوی د فیس بل معمولاً د زده‌کوونکي ۱۱۰۰ ډېبټ او د فیس عواید ۴۰۱۰ کرېډیټ کوي. نغدي تادیه نغدي ۱۰۱۰/۱۰۱۱ ډېبټ او ۱۱۰۰ کرېډیټ کوي.\n\nمخکې له خدمت ترلاسه شوی فیس ځنډېدلي عواید ۲۱۰۰ کرېډیټ کوي. وروستی تحقق ۲۱۰۰ ۴۰۱۰ ته وړي. تخفیف ۴۴۰۰ ډېبټ او ۱۱۰۰ کرېډیټ کوي. تادیه شوې بیرته ورکړه ۴۴۲۰ ډېبټ او نغدي کرېډیټ کوي. انلاین تادیه ښايي تصفیه ۱۰۴۰ ډېبټ کړي تر هغه چې د دروازې تصفیه یې بانک ته وړي.\n\nکریډیټ نوټ او بېرته ګرځېدنه تاریخچه ساتي. د ثبت شوې ادعا ړنګول د سمون طریقه نه ده. که والدین بیلانس رد کړي، له هر بدلون مخکې بل، تادیات او سند پرانیزئ.'
    ),
  },
  {
    id: 'finance-other-flows',
    title: t('The other money paths', 'سایر مسیرهای پول', 'نورې د پیسو لارې'),
    parts: t(
      'See how expenses, purchases, payroll, cash movement, depreciation, funds, and FX post.',
      'ببینید مصرف، خرید، معاش، حرکت نقد، استهلاک، صندوق و اسعار چگونه ثبت می‌شوند.',
      'وګورئ چې لګښت، پېرود، معاش، د نغدو حرکت، استهلاک، صندوق او اسعار څنګه ثبتېږي.'
    ),
    body: t(
      'A paid expense debits expense and credits cash or bank. An accrued expense debits expense and credits payable. An inventory purchase debits 1200 and credits 2010; later supplier payment debits 2010 and credits bank. Approved payroll debits salary expense 5001 and credits 2020; payment debits 2020 and credits bank.\n\nA cash deposit debits bank and credits cash. A bank charge debits 5701 and credits bank. Depreciation debits 5803 and credits accumulated 149x. An unrestricted donation credits donation income when the template account is active. Restricted grant, Zakat, and Waqf credit fund accounts so money stays purpose-bound. FX gain credits 4310. FX loss debits 5703.\n\nIf one of these events saves on the operational page but never appears in Journals, stop and check mapping, template accounts, and initialization.',
      'مصرف پرداخت‌شده مصرف را بدهکار و نقد یا بانک را بستانکار می‌کند. مصرف تحقق‌یافته مصرف را بدهکار و پرداختنی را بستانکار می‌کند. خرید موجودی ۱۲۰۰ را بدهکار و ۲۰۱۰ را بستانکار می‌کند؛ پرداخت بعدی تأمین‌کننده ۲۰۱۰ را بدهکار و بانک را بستانکار می‌کند. معاش تأییدشده مصرف معاش ۵۰۰۱ را بدهکار و ۲۰۲۰ را بستانکار می‌کند؛ پرداخت ۲۰۲۰ را بدهکار و بانک را بستانکار می‌کند.\n\nواریز نقد بانک را بدهکار و نقد را بستانکار می‌کند. کارمزد بانک ۵۷۰۱ را بدهکار و بانک را بستانکار می‌کند. استهلاک ۵۸۰۳ را بدهکار و انباشته ۱۴۹x را بستانکار می‌کند. کمک نامحدود وقتی حساب قالب فعال باشد عاید کمک را بستانکار می‌کند. کمک محدود، زکات و وقف حساب صندوق را بستانکار می‌کنند تا پول به هدف بسته بماند. سود اسعار ۴۳۱۰ را بستانکار می‌کند. زیان اسعار ۵۷۰۳ را بدهکار می‌کند.\n\nاگر یکی از این رویدادها در صفحه عملیاتی ذخیره شود اما هرگز در اسناد ظاهر نشود، بایستید و نگاشت، حساب قالب و راه‌اندازی را بررسی کنید.',
      'تادیه شوی لګښت لګښت ډېبټ او نغدي یا بانک کرېډیټ کوي. تحقق شوی لګښت لګښت ډېبټ او د ورکړې حساب کرېډیټ کوي. د موجودۍ پېرود ۱۲۰۰ ډېبټ او ۲۰۱۰ کرېډیټ کوي؛ وروستۍ د عرضه کوونکي تادیه ۲۰۱۰ ډېبټ او بانک کرېډیټ کوي. تایید شوی معاش د معاش لګښت ۵۰۰۱ ډېبټ او ۲۰۲۰ کرېډیټ کوي؛ تادیه ۲۰۲۰ ډېبټ او بانک کرېډیټ کوي.\n\nد نغدو جمع بانک ډېبټ او نغدي کرېډیټ کوي. بانکي لګښت ۵۷۰۱ ډېبټ او بانک کرېډیټ کوي. استهلاک ۵۸۰۳ ډېبټ او راټول شوی ۱۴۹x کرېډیټ کوي. نامحدوده مرسته کله چې د قالب حساب فعال وي د مرستې عواید کرېډیټ کوي. محدود ګرانټ، زکات او وقف د صندوق حساب کرېډیټ کوي ترڅو پیسې په هدف پورې تړلې پاتې شي. د اسعارو ګټه ۴۳۱۰ کرېډیټ کوي. د اسعارو زیان ۵۷۰۳ ډېبټ کوي.\n\nکه له دې پیښو یوه په عملیاتي پاڼه کې خوندي شي خو هیڅکله په اسنادو کې را نه شي، ودرېږئ او نقشه، د قالب حسابونه او پیل وګورئ.'
    ),
  },
  {
    id: 'finance-rules',
    title: t('Accounting rules leadership must enforce', 'قواعد حسابداری که رهبری باید اجرا کند', 'هغه محاسبوي قواعد چې رهبري باید پلي کړي'),
    parts: t(
      'These rules keep the books honest. Teach them to every accountant and cashier lead.',
      'این قواعد دفاتر را صادق نگه می‌دارند. آن‌ها را به هر حسابدار و سرپرست صندوقدار بیاموزید.',
      'دا قواعد کتابونه رښتیني ساتي. هر محاسب او د صندوقدار مشر ته یې وروښایئ.'
    ),
    body: t(
      'Every posted journal must balance in base currency. Posted journals are immutable; correct by reversal. Only posting accounts receive lines. Inactive accounts reject new posts. Fiscal year is not the academic year.\n\nOpening balances must match the approved trial balance. Bank reconciliation happens before period close. Year closing moves current-year earnings to retained earnings and locks the year. Reports read posted journals only. Amounts use NUMERIC precision; do not round cash by hand. Tenant books stay isolated.\n\nIf an operational save succeeds and the journal fails, investigate mapping, inactive accounts, missing rates, or uninitialized finance before telling the cashier the books are complete.',
      'هر سند ثبت‌شده باید در ارز پایه متوازن باشد. سند ثبت‌شده تغییرناپذیر است؛ با برگشت اصلاح کنید. فقط حساب ثبت‌پذیر سطر می‌گیرد. حساب غیرفعال ثبت جدید را رد می‌کند. سال مالی سال تعلیمی نیست.\n\nمانده افتتاحیه باید با تراز تأییدشده یکی باشد. تطبیق بانکی پیش از بستن دوره انجام می‌شود. بستن سال سود سال جاری را به سود انباشته می‌برد و سال را قفل می‌کند. گزارش فقط اسناد ثبت‌شده را می‌خواند. مبالغ از دقت NUMERIC استفاده می‌کنند؛ نقد را دستی گرد نکنید. دفاتر نهاد جدا می‌مانند.\n\nاگر ذخیره عملیاتی موفق شد و سند شکست خورد، پیش از گفتن به صندوقدار که دفاتر کامل است نگاشت، حساب غیرفعال، نرخ گمشده یا مالی راه‌اندازی‌نشده را بررسی کنید.',
      'هر ثبت شوی سند باید په بنسټیزو اسعارو متوازن وي. ثبت شوی سند بدلېدونکی نه دی؛ د بېرته ګرځولو سره یې سم کړئ. یوازې د ثبت حساب کرښه اخلي. غیر فعال حساب نوی ثبت ردوي. مالي کال تعلیمي کال نه دی.\n\nد پیل بیلانس باید له تایید شوي ازمایښتي بیلانس سره برابر وي. بانکي تطبیق د دورې له بندولو مخکې کېږي. د کال بندول د روان کال ګټه راټولې شوې ګټې ته وړي او کال قفلوي. راپور یوازې ثبت شوي اسناد لولي. مبلغونه د NUMERIC دقت کاروي؛ نغدي په لاس مه ګردي کوئ. د ادارې کتابونه جلا پاتې کېږي.\n\nکه عملیاتي خوندي کول بریالي شول او سند ناکام شو، مخکې له دې چې صندوقدار ته ووایاست کتابونه بشپړ دي نقشه، غیر فعال حساب، ورک نرخ یا نا پیل شوي مالي وڅېړئ.'
    ),
  },
  {
    id: 'finance-pages',
    title: t('The finance pages, one family at a time', 'صفحات مالی، یک خانواده در یک زمان', 'مالي پاڼې، یوه ډله په یوه وخت'),
    parts: t(
      'Use this map, then open the matching page card in the catalog for the parts of that screen.',
      'از این نقشه استفاده کنید و بعد کارت همان صفحه را در فهرست باز کنید تا بخش‌های آن صفحه را ببینید.',
      'له دې نقشې کار واخلئ او بیا په لړلیک کې د هماغې پاڼې کارت پرانیزئ ترڅو د هغې پاڼې برخې وګورئ.'
    ),
    body: t(
      'Overview is the Finance Dashboard. Fees are Fee Structures, Student Fees, Invoices, Payments, Refunds, Customers, Income, and Expenses. Accounting is Chart of Accounts, Mappings, Accounts, Journals, Vouchers, General Ledger, and Opening Balances.\n\nTreasury is Cash & Bank, Bank Reconciliation, Payables, Purchases, and Payroll Accounting. Control is Budgets, Inventory Accounting, Fixed Assets, Assets & Inventory, Funds, Taxes, and Cost Centers. Period is Currencies, Exchange Rates, FX, Fiscal Years, Fiscal Year Closing, and Finance Settings. Reports are Accounting Reports and Financial Reports.\n\nEach of these pages is explained again in the catalog, including who uses it and what each part of the screen does.',
      'نمای کلی داشبورد مالی است. فیس ساختار فیس، فیس شاگرد، بل، پرداخت، برگشتی، مشتری، عاید و مصرف است. حسابداری جدول حساب، نگاشت، حساب‌ها، اسناد، واوچر، دفتر کل و مانده افتتاحیه است.\n\nخزانه نقد و بانک، تطبیق بانکی، پرداختنی، خرید و حسابداری معاش است. کنترل بودجه، حسابداری موجودی، دارایی ثابت، دارایی و انبار، صندوق‌ها، مالیه و مراکز هزینه است. دوره ارز، نرخ، اسعار، سال مالی، بستن سال و تنظیمات مالی است. گزارش گزارش حسابداری و گزارش مالی است.\n\nهر یک از این صفحات دوباره در فهرست توضیح داده شده، از جمله چه کسی از آن استفاده می‌کند و هر بخش صفحه چه می‌کند.',
      'عمومي کتنه مالي ډشبورډ دی. فیس د فیس جوړښت، د زده‌کوونکو فیسونه، بلونه، تادیات، بیرته ورکړه، پیرودونکي، عواید او لګښتونه دي. محاسبه د حسابونو چارټ، نقشه، حسابونه، اسناد، واوچرونه، عمومي لیجر او د پیل بیلانس دی.\n\nخزانه نغد او بانک، بانکي تطبیق، د ورکړې حسابونه، پېرود او د معاش محاسبه ده. کنټرول بودیجه، د موجودۍ محاسبه، ثابتې شتمنۍ، شتمنۍ او ګدام، صندوقونه، مالیه او د لګښت مرکزونه دي. دوره اسعار، نرخونه، د اسعارو ګټه، مالي کلونه، د مالي کال بندول او مالي ترتیبات دي. راپورونه د محاسبې راپورونه او مالي راپورونه دي.\n\nله دې پاڼو هره یوه بیا په لړلیک کې تشریح شوې، په شمول د دې چې څوک یې کاروي او د پاڼې هره برخه څه کوي.'
    ),
  },
  {
    id: 'academic-why',
    title: t('Why academic and admissions pages exist', 'صفحات تعلیمی و پذیرش چرا وجود دارند', 'تعلیمي او د داخلې پاڼې ولې شته'),
    parts: t(
      'See the teaching cycle, and why a prospect is not yet a student.',
      'چرخه تدریس را ببینید و بدانید چرا متقاضی هنوز شاگرد نیست.',
      'تدریسي دوران وګورئ او وپېژنئ چې ولې غوښتونکی لا زده‌کوونکی نه دی.'
    ),
    body: t(
      'Academic pages run teaching: what is taught, who teaches, who studies, who attended, and what result was earned. Admissions pages exist because a prospect is not yet a student. Applications, waiting list, enrollment, and transfers keep the student register honest.\n\nLibrary tracks issued books. Certificates close the academic cycle. Finance depends on this structure: a fee without a student and program has no owner.\n\nWhen a fee looks lost, first confirm the student exists, is enrolled, and has a fee assignment. Many money problems begin as academic setup problems.',
      'صفحات تعلیمی تدریس را اداره می‌کنند: چه تدریس می‌شود، چه کسی تدریس می‌کند، چه کسی درس می‌خواند، چه کسی حاضر بود و چه نتیجه‌ای به دست آمد. صفحات پذیرش برای این است که متقاضی هنوز شاگرد نیست. درخواست، فهرست انتظار، ثبت‌نام و انتقال دفتر شاگرد را صادق نگه می‌دارد.\n\nکتابخانه کتاب داده‌شده را پیگیری می‌کند. اسناد چرخه تعلیمی را می‌بندد. مالی به این ساختار وابسته است: فیس بدون شاگرد و برنامه مالک ندارد.\n\nوقتی فیسی گم به نظر برسد، اول تأیید کنید شاگرد وجود دارد، ثبت‌نام است و تعیین فیس دارد. بسیاری از مشکلات پول به‌صورت مشکل راه‌اندازی تعلیمی آغاز می‌شوند.',
      'تعلیمي پاڼې تدریس چلوي: څه تدریسېږي، څوک تدریسوي، څوک زده کړه کوي، څوک حاضر و او کومه پایله ترلاسه شوه. د داخلې پاڼې د دې لپاره دي چې غوښتونکی لا زده‌کوونکی نه دی. غوښتنه، د انتظار لړلیک، نوم‌لیکنه او لېږد د زده‌کوونکي دفتر رښتینی ساتي.\n\nکتابتون ورکړل شوي کتابونه تعقیبوي. سندونه تعلیمي دوران تړي. مالي پر دې جوړښت ولاړ دی: فیس پرته له زده‌کوونکي او پروګرام مالک نه لري.\n\nکله چې فیس ورک ښکاري، لومړی تایید کړئ چې زده‌کوونکی شته، ثبت دی او د فیس ټاکنه لري. ډېرې د پیسو ستونزې د تعلیمي تنظیم د ستونزې په توګه پیلېږي.'
    ),
  },
  {
    id: 'hr-inv-why',
    title: t('Why HR and inventory pages exist', 'صفحات منابع بشری و انبار چرا وجود دارند', 'د بشري منابعو او ګدام پاڼې ولې شته'),
    parts: t(
      'See why staff records and warehouse counts later become finance numbers.',
      'ببینید چرا سوابق کارمند و شمارش گدام بعداً عدد مالی می‌شوند.',
      'وګورئ چې ولې د کارکوونکي ریکارډونه او د ګدام شمېرنې وروسته مالي شمېرې کېږي.'
    ),
    body: t(
      'HR pages exist because teachers and staff must be hired, contracted, attended, paid, and reported. Payroll is calculated in HR and posted in finance. If HR never approves payroll, finance has nothing honest to post.\n\nInventory pages exist because institute property and stock are real assets, not notes. Custody, verification, warehouses, purchases, depreciation, and disposal protect those assets. Finance valuation pages exist so the warehouse count becomes a book value.\n\nWhen a laptop is missing, start in inventory custody and verification. Do not start by writing a journal from memory.',
      'صفحات منابع بشری برای این است که استاد و کارمند استخدام، قرارداد، حاضری، پرداخت و گزارش شوند. معاش در منابع بشری حساب و در مالی ثبت می‌شود. اگر منابع بشری هرگز معاش را تأیید نکند، مالی چیز صادقی برای ثبت ندارد.\n\nصفحات انبار برای این است که اموال و موجودی مؤسسه دارایی واقعی‌اند، نه یادداشت. حضانت، تأیید، گدام، خرید، استهلاک و امحا آن دارایی‌ها را حفظ می‌کند. صفحات ارزش‌گذاری مالی برای این است که شمارش گدام به ارزش دفتری تبدیل شود.\n\nوقتی لپ‌تاپی گم است، از حضانت و تأیید انبار شروع کنید. با نوشتن سند از حافظه شروع نکنید.',
      'د بشري منابعو پاڼې د دې لپاره دي چې ښوونکي او کارکوونکي استخدام، قرارداد، حاضري، تادیه او راپور شي. معاش په بشري منابعو کې حساب او په مالي کې ثبتېږي. که بشري منابع هیڅکله معاش تایید نه کړي، مالي د ثبت لپاره رښتینی څه نه لري.\n\nد ګدام پاڼې د دې لپاره دي چې د مؤسسې شتمنۍ او موجودي ریښتینې شتمنۍ دي، یادښتونه نه. ساتنه، تصدیق، ګدامونه، پېرود، استهلاک او له منځه وړل هغه شتمنۍ ساتي. د مالي ارزونې پاڼې د دې لپاره دي چې د ګدام شمېرنه دفتري ارزښت شي.\n\nکله چې لپټاپ ورک وي، د ګدام له ساتنې او تصدیق پیل وکړئ. له حافظې د سند په لیکلو مه پیل کوئ.'
    ),
  },
  {
    id: 'ops-why',
    title: t('Why communication, reports, users, and system pages exist', 'صفحات ارتباطات، گزارش، کاربر و سیستم چرا وجود دارند', 'د اړیکو، راپور، کاروونکي او سیسټم پاڼې ولې شته'),
    parts: t(
      'See the support, reporting, access, and configuration pages that hold the institute together.',
      'صفحات پشتیبانی، گزارش، دسترسی و تنظیم را ببینید که مؤسسه را کنار هم نگه می‌دارند.',
      'د ملاتړ، راپور، لاسرسي او تنظیم پاڼې وګورئ چې مؤسسه سره ساتي.'
    ),
    body: t(
      'Communication pages exist so official messages reach the right people and support cases are not lost. Report pages exist so leadership can read operations without editing source records. User and security pages exist so access is named, logged, and recoverable.\n\nSystem pages exist so institute identity, languages, academic rules, finance defaults, notifications, sessions, integrations, and AI limits are configured once. Settings pages exist for personal appearance, backup, profile, and — for CEO and Super Admin — this manual and these docs.\n\nIf a family says they were never told, check announcements, notifications, portal access, and the guardian link before you blame the family.',
      'صفحات ارتباطات برای این است که پیام رسمی به افراد درست برسد و پرونده پشتیبانی گم نشود. صفحات گزارش برای این است که رهبری عملیات را بدون ویرایش سوابق منبع بخواند. صفحات کاربر و امنیت برای این است که دسترسی نام‌دار، ثبت‌شده و قابل بازیابی باشد.\n\nصفحات سیستم برای این است که هویت مؤسسه، زبان، قواعد تعلیمی، پیش‌فرض مالی، اعلان، نشست، ادغام و محدودیت هوش مصنوعی یک‌بار تنظیم شود. صفحات تنظیمات برای ظاهر شخصی، پشتیبان، پروفایل و — برای مدیرعامل و مدیر کل — این راهنما و این اسناد است.\n\nاگر خانواده بگوید هرگز خبر نشده، پیش از سرزنش خانواده اعلان، خبرتیا، دسترسی پورتال و پیوند سرپرست را بررسی کنید.',
      'د اړیکو پاڼې د دې لپاره دي چې رسمي پیغام سم کسانو ته ورسېږي او د ملاتړ قضیه ونه ورکه شي. د راپور پاڼې د دې لپاره دي چې رهبري عملیات پرته له اصلي ریکارډ سمون ولوستلی شي. د کاروونکي او امنیت پاڼې د دې لپاره دي چې لاسرسی نومول شوی، ثبت شوی او د بیا رغونې وړ وي.\n\nد سیسټم پاڼې د دې لپاره دي چې د مؤسسې پېژندنه، ژبې، تعلیمي قواعد، مالي تلوالیزې ارزښتونه، خبرتیاوې، ناستې، یوځای کېدنې او د مصنوعي ځیرکتیا حدود یو ځل تنظیم شي. د ترتیباتو پاڼې د شخصي بڼې، بیک اپ، پروفایل او — د اجرایوي مدیر او سوپر اډمین لپاره — د دې لارښود او دې اسنادو لپاره دي.\n\nکه کورنۍ ووایي هیڅکله خبره شوې نه ده، د کورنۍ له ملامتولو مخکې اعلانونه، خبرتیاوې، پورټل لاسرسی او د سرپرست تړاو وګورئ.'
    ),
  },
  {
    id: 'catalog-intro',
    title: t('The catalog: every page, every part', 'فهرست: هر صفحه، هر بخش', 'لړلیک: هره پاڼه، هره برخه'),
    parts: t(
      'The cards below are the page-by-page inspection. Search, filter by module, and open the live page when you want to compare.',
      'کارت‌های پایین بررسی صفحه‌به‌صفحه هستند. جستجو کنید، بر اساس ماژول فیلتر کنید و وقتی می‌خواهید مقایسه کنید صفحه زنده را باز کنید.',
      'لاندې کارتونه پاڼه په پاڼه کتنه ده. ولټوئ، د ماډل له مخې فلټر کړئ او کله چې غواړئ پرتله کړئ ژوندۍ پاڼه پرانیزئ.'
    ),
    body: t(
      'The catalog lists dashboard, finance, HR, inventory, communication, report, user, system, settings, and every portal page. Each card explains who uses the page, why it exists, what each part of the screen does, how a person works it, what to watch for, and which pages sit next to it.\n\nThe numbered parts follow the live layout: header, cards, search and filters, table columns, form fields, and the warning that belongs to that desk. Search by name or path. Filter by module if you only want finance, inventory, or a portal today. Open the live page when you want to stand in front of the real screen and read this explanation beside it.\n\nA few paths only redirect, such as Create User, Ports, and the old inventory report link. The catalog says so, so you do not train staff on an empty door. All Reports currently opens a loading skeleton; use the named report family instead.\n\nThis is the map of the whole product. Take one module at a time. Do not try to memorize every page in one sitting.',
      'فهرست صفحات داشبورد، مالی، منابع بشری، انبار، ارتباطات، گزارش، کاربر، سیستم، تنظیمات و همه صفحات پورتال را نشان می‌دهد. هر کارت توضیح می‌دهد چه کسی از صفحه استفاده می‌کند، چرا وجود دارد، هر بخش صفحه چه می‌کند، شخص چگونه کار می‌کند، به چه توجه کنید و کدام صفحات کنار آن هستند.\n\nبخش‌های شماره‌دار چیدمان زنده را دنبال می‌کنند: سربرگ، کارت، جستجو و فیلتر، ستون جدول، فیلد فرم و هشدار همان میز. با نام یا مسیر جستجو کنید. اگر امروز فقط مالی، انبار یا یک پورتال را می‌خواهید بر اساس ماژول فیلتر کنید. وقتی می‌خواهید برابر صفحه واقعی بایستید و این توضیح را کنار آن بخوانید صفحه زنده را باز کنید.\n\nچند مسیر فقط تغییر مسیر می‌دهند، مانند ایجاد کاربر، Ports و پیوند قدیمی گزارش انبار. فهرست این را می‌گوید تا کارمند روی در خالی آموزش نبیند. همه گزارشات فعلاً اسکلت بارگذاری باز می‌کند؛ خانواده نام‌دار گزارش را استفاده کنید.\n\nاین نقشه کل محصول است. یک ماژول را در یک زمان بگیرید. نکوشید همه صفحات را در یک نشست حفظ کنید.',
      'لړلیک د ډشبورډ، مالي، بشري منابعو، ګدام، اړیکو، راپور، کاروونکي، سیسټم، ترتیباتو او د پورټل ټولې پاڼې ښيي. هر کارت تشریح کوي چې څوک پاڼه کاروي، ولې شته، د پاڼې هره برخه څه کوي، څوک یې څنګه کاروي، څه ته پام وکړئ او کومې پاڼې ورسره نږدې دي.\n\nشمېرل شوې برخې ژوندی جوړښت تعقیبوي: سرلیک، کارتونه، لټون او فلټر، د جدول ستونونه، د فورمې ساحې او د هماغه میز خبرتیا. د نوم یا لار له مخې ولټوئ. که نن یوازې مالي، ګدام یا یو پورټل غواړئ د ماډل له مخې فلټر کړئ. کله چې غواړئ د ریښتینې پاڼې مخې ته ودرېږئ او دا تشریح ورسره ولولئ ژوندۍ پاڼه پرانیزئ.\n\nڅو لارې یوازې لېږدوي، لکه د کاروونکي جوړول، Ports او د ګدام راپور پخوانی لینک. لړلیک دا وایي ترڅو کارکوونکي په تشه دروازه ونه روزل شي. ټول راپورونه اوس د لوډ اسکلیټ پرانیزي؛ نومول شوی راپور وکاروئ.\n\nدا د ټول محصول نقشه ده. یو ماډل په یوه وخت واخلئ. مه هڅه کوئ چې ټولې پاڼې په یوه ناسته کې حفظ کړئ.'
    ),
  },
];
