import { t, type DocSection } from './types';

export const USER_MANUAL_SECTIONS: DocSection[] = [
  {
    id: 'welcome',
    title: t('Start here', 'از اینجا شروع کنید', 'له دې ځایه پیل وکړئ'),
    parts: t(
      'This chapter tells you what Pouyan is for, and how to use this handbook without getting lost.',
      'این فصل می‌گوید پویان برای چیست و چگونه از این کتابچه استفاده کنید بدون آنکه گم شوید.',
      'دا فصل وایي چې پویان د څه لپاره دی او څنګه له دې کتابچې کار واخلئ پرته له دې چې ورک شئ.'
    ),
    body: t(
      'Pouyan is the working system of the institute. Admissions, classes, attendance, fees, accounting, staff, warehouse, messages, and reports live in one place so people stop copying the same number into three notebooks.\n\nThis handbook is for CEO and Super Admin. Use it when you train a new cashier, registrar, teacher, or accountant. Speak to them the way this book speaks: what the page is for, who sits at that desk, and what they should do first.\n\nYou can read everything in English, Dari, or Pashto. Change the reading language on the left. Search if you already know the page name. At the bottom, every page of Pouyan is explained, including the parts of that screen.',
      'پویان سیستم کاری مؤسسه است. پذیرش، صنف، حاضری، فیس، حسابداری، کارمند، گدام، پیام و گزارش در یک جا زندگی می‌کنند تا مردم همان عدد را در سه دفترچه کپی نکنند.\n\nاین کتابچه برای مدیرعامل و مدیر کل است. وقتی صندوقدار، ثبت‌نام، استاد یا حسابدار جدید را آموزش می‌دهید از آن استفاده کنید. با آنان همان‌طور حرف بزنید که این کتاب حرف می‌زند: صفحه برای چیست، چه کسی پشت آن میز می‌نشیند و اول چه باید بکند.\n\nهمه چیز را می‌توانید به انگلیسی، دری یا پشتو بخوانید. زبان مطالعه را در سمت چپ عوض کنید. اگر نام صفحه را می‌دانید جستجو کنید. در پایین، هر صفحه پویان توضیح داده شده، از جمله بخش‌های همان صفحه.',
      'پویان د مؤسسې کاري سیسټم دی. داخله، ټولګي، حاضري، فیس، محاسبه، کارکوونکي، ګدام، پیغامونه او راپورونه په یوه ځای کې دي ترڅو خلک هماغه شمېره په دریو کتابچو کې کاپي نه کړي.\n\nدا کتابچه د اجرایوي مدیر او سوپر اډمین لپاره ده. کله چې نوی صندوقدار، ثبت کوونکی، ښوونکی یا محاسب روزئ، له دې کار واخلئ. له هغوی سره هماغسې خبرې وکړئ لکه دا کتاب: پاڼه د څه لپاره ده، څوک په هغه میز ناست دی او لومړی باید څه وکړي.\n\nهر څه په انګلیسي، دري یا پښتو لوستلی شئ. د لوستلو ژبه په کیڼ اړخ بدله کړئ. که د پاڼې نوم پېژنئ، ولټوئ. په پای کې د پویان هره پاڼه تشریح شوې، په شمول د هماغې پاڼې برخو.'
    ),
  },
  {
    id: 'who',
    title: t('Who this handbook is for', 'این کتابچه برای کیست', 'دا کتابچه د چا لپاره ده'),
    parts: t(
      'Know who may open these pages, and when to use the manual versus System Docs.',
      'بدانید چه کسی می‌تواند این صفحات را باز کند و چه وقت راهنما را به‌جای اسناد سیستم به کار ببرید.',
      'وپېژنئ چې څوک دا پاڼې پرانیستلی شي او کله لارښود د سیسټم د اسنادو پر ځای وکاروئ.'
    ),
    body: t(
      'Only CEO and Super Admin can open User Manual and System Docs. Other people still see the pages their role allows, but they do not receive this complete picture. That is on purpose. Leadership needs one place that explains the whole institute, not only one desk.\n\nUse this manual when someone asks, “What do I do on Monday morning?” Use System Docs when someone asks, “Why does this page exist, and how does it touch finance?” Both books now include the page catalog, so you can stay in either one and still open a page explanation.\n\nNever share a password so a trainee can “just see” a screen. Give them their own account and the role that matches their work.',
      'فقط مدیرعامل و مدیر کل می‌توانند راهنمای کاربر و اسناد سیستم را باز کنند. دیگران هنوز صفحه‌هایی را می‌بینند که نقش‌شان اجازه می‌دهد، اما این تصویر کامل را نمی‌گیرند. این عمدی است. رهبری به یک جا نیاز دارد که کل مؤسسه را توضیح دهد، نه فقط یک میز.\n\nوقتی کسی می‌پرسد «دوشنبه صبح چه کنم؟» از این راهنما استفاده کنید. وقتی کسی می‌پرسد «این صفحه چرا وجود دارد و چگونه به مالی می‌رسد؟» اسناد سیستم را باز کنید. هر دو کتاب اکنون فهرست صفحات را دارند، پس می‌توانید در هر کدام بمانید و توضیح صفحه را باز کنید.\n\nهرگز رمز را شریک نکنید تا کارآموز «فقط صفحه را ببیند». به او حساب خودش و نقشی بدهید که با کارش یکی باشد.',
      'یوازې اجرایوي مدیر او سوپر اډمین کولی شي د کارونکي لارښود او د سیسټم اسناد پرانیزي. نور خلک لا هم هغه پاڼې ویني چې رول یې اجازه ورکوي، خو دا بشپړ انځور نه اخلي. دا قصدي ده. رهبري یوه ځای ته اړتیا لري چې ټوله مؤسسه تشریح کړي، یوازې یو میز نه.\n\nکله چې څوک وپوښتي «د دوشنبې سهار څه وکړم؟» له دې لارښود کار واخلئ. کله چې وپوښتي «دا پاڼه ولې شته او څنګه مالي ته رسېږي؟» د سیسټم اسناد پرانیزئ. دواړه کتابونه اوس د پاڼو لړلیک لري، نو په هر یوه کې پاتې کېدلی شئ او د پاڼې تشریح پرانیستلی شئ.\n\nهیڅکله پټنوم مه شریکوئ ترڅو روزونکی «یوازې پاڼه وګوري». هغه ته خپل حساب او هغه رول ورکړئ چې له کار سره یې سمون لري.'
    ),
  },
  {
    id: 'login',
    title: t('Signing in and finding your way', 'ورود و پیدا کردن راه', 'ننوتل او د لار موندل'),
    parts: t(
      'This chapter walks through the first minute after login: dashboard, sidebar, language, and missing menus.',
      'این فصل دقیقه اول بعد از ورود را می‌گردد: داشبورد، نوار کناری، زبان و منوهای گمشده.',
      'دا فصل له ننوتلو وروسته لومړۍ دقیقه ګرځي: ډشبورډ، اړخیزه پټه، ژبه او ورکې مینوګانې.'
    ),
    body: t(
      'Sign in with the account administration issued. After login you land on Dashboard. Think of the dashboard as the morning window: it shows what needs attention, then you walk to the real page to do the work.\n\nThe sidebar on the side lists only the pages your role may view. Settings sits at the bottom. Appearance, Backup, Profile, and AI Settings live there. User Manual and System Docs appear in that same Settings list for CEO and Super Admin.\n\nIf a page is missing, the role is missing `{module}.view`. Ask administration to fix Roles. Do not borrow another person’s login, even for five minutes. Borrowed logins make the activity log lie about who changed a record.',
      'با حسابی که اداره داده وارد شوید. بعد از ورود به داشبورد می‌رسید. داشبورد را پنجره صبح بدانید: نشان می‌دهد چه چیزی توجه می‌خواهد، بعد به صفحه واقعی می‌روید تا کار را انجام دهید.\n\nنوار کناری فقط صفحه‌هایی را فهرست می‌کند که نقش شما می‌تواند ببیند. تنظیمات در پایین است. ظاهر، پشتیبان، پروفایل و تنظیمات هوش مصنوعی آنجا هستند. راهنمای کاربر و اسناد سیستم در همان فهرست تنظیمات برای مدیرعامل و مدیر کل ظاهر می‌شوند.\n\nاگر صفحه‌ای نیست، نقش `{module}.view` ندارد. از اداره بخواهید نقش‌ها را درست کند. ورود شخص دیگر را قرض نگیرید، حتی برای پنج دقیقه. ورود قرضی گزارش فعالیت را درباره کسی که سابقه را عوض کرده دروغ می‌کند.',
      'په هغه حساب ننوځئ چې ادارې درکړی. له ننوتلو وروسته ډشبورډ ته رسېږئ. ډشبورډ د سهار کړکۍ وګڼئ: ښيي چې څه پام غواړي، بیا ریښتینې پاڼې ته ځئ ترڅو کار وکړئ.\n\nاړخیزه پټه یوازې هغه پاڼې لړلیکوي چې ستاسو رول یې لیدلی شي. ترتیبات په پای کې دي. بڼه، بیک اپ، پروفایل او د مصنوعي ځیرکتیا ترتیبات هلته دي. د کارونکي لارښود او د سیسټم اسناد په هماغه ترتیباتو لړلیک کې د اجرایوي مدیر او سوپر اډمین لپاره راځي.\n\nکه پاڼه نشته، رول `{module}.view` نه لري. له ادارې وغواړئ رولونه سم کړي. د بل کس ننوتل مه پور کړئ، حتی د پنځو دقیقو لپاره. پور شوي ننوتل د فعالیت لوګ دروغ کوي چې چا ریکارډ بدل کړ.'
    ),
  },
  {
    id: 'first-setup',
    title: t('Setting up a new institute', 'راه‌اندازی مؤسسه جدید', 'د نوې مؤسسې تنظیم'),
    parts: t(
      'Follow this order once. Later pages fail quietly when the earlier records were never created.',
      'این ترتیب را یک‌بار دنبال کنید. صفحات بعدی وقتی آرام شکست می‌خورند که سوابق قبلی هرگز ساخته نشده باشند.',
      'دا ترتیب یو ځل تعقیب کړئ. وروستۍ پاڼې هغه وخت په ارامۍ ناکامېږي چې پخواني ریکارډونه هیڅکله نه وي جوړ شوي.'
    ),
    body: t(
      'A new institute should be built in this order, because later pages wait for earlier records. First create the business and branches. Then academic year and terms. Then departments, programs, levels, subjects, classrooms, and classes. Then teachers and staff. Then users and roles. Then fee structures.\n\nOnly after that, open Finance Settings or the Finance Dashboard and initialize the books: choose the template, seed the chart of accounts, mappings, currencies, and fiscal year. If the institute already kept books, enter opening balances before daily work starts.\n\nFinish with system identity, languages, notifications, and integrations. Do not collect fees before finance is initialized. The cashier can still save a receipt, but the ledger may stay empty, and the dashboard will look poorer than the cash drawer.',
      'مؤسسه جدید باید به این ترتیب ساخته شود، چون صفحات بعدی منتظر سوابق قبلی‌اند. اول کسب‌وکار و شعبه‌ها را بسازید. بعد سال تعلیمی و ترم‌ها. بعد دیپارتمنت، برنامه، سطح، مضمون، اتاق و صنف. بعد استاد و کارمند. بعد کاربر و نقش. بعد ساختار فیس.\n\nفقط بعد از آن تنظیمات مالی یا داشبورد مالی را باز کنید و دفاتر را راه‌اندازی کنید: قالب را انتخاب کنید، جدول حساب، نگاشت، ارز و سال مالی را بسازید. اگر مؤسسه قبلاً دفتر داشته، پیش از کار روزانه مانده افتتاحیه را وارد کنید.\n\nبا هویت سیستم، زبان، اعلان و ادغام تمام کنید. پیش از راه‌اندازی مالی فیس جمع نکنید. صندوقدار هنوز می‌تواند رسید ذخیره کند، اما دفتر ممکن است خالی بماند و داشبورد فقیرتر از صندوق نقد به نظر برسد.',
      'نوې مؤسسه باید په دې ترتیب جوړه شي، ځکه وروستۍ پاڼې پخوانیو ریکارډونو ته انتظار باسي. لومړی سوداګري او څانګې جوړې کړئ. بیا تعلیمي کال او ترمونه. بیا دیپارټمنټ، پروګرام، کچه، مضمون، خونه او ټولګی. بیا ښوونکي او کارکوونکي. بیا کاروونکي او رولونه. بیا د فیس جوړښت.\n\nیوازې له هغه وروسته مالي ترتیبات یا مالي ډشبورډ پرانیزئ او کتابونه پیل کړئ: قالب وټاکئ، د حسابونو چارټ، نقشه، اسعار او مالي کال جوړ کړئ. که مؤسسې مخکې کتابونه ساتل، له ورځني کار مخکې د پیل بیلانس ولیکئ.\n\nد سیسټم پېژندنې، ژبو، خبرتیاوو او یوځای کېدنو سره پای ته ورسوئ. له مالي پیل مخکې فیس مه راټولوئ. صندوقدار لا هم رسید خوندي کولی شي، خو لیجر ښايي خالي پاتې شي او ډشبورډ به د نغدو له صندوق څخه غریب ښکاره شي.'
    ),
  },
  {
    id: 'admissions',
    title: t('Bringing a student into the institute', 'آوردن شاگرد به مؤسسه', 'مؤسسې ته د زده‌کوونکي راوستل'),
    parts: t(
      'Follow a family from application to enrolled student, guardian login, and the student register.',
      'یک خانواده را از درخواست تا شاگرد ثبت‌نام‌شده، ورود سرپرست و دفتر شاگرد دنبال کنید.',
      'یوه کورنۍ له غوښتنې تر ثبت شوي زده‌کوونکي، د سرپرست ننوتلو او د زده‌کوونکي دفتر تعقیب کړئ.'
    ),
    body: t(
      'A new family usually starts as an application. Open Admission Applications, read the case, and accept or reject it. If the class is full, Waiting List holds a qualified student until a seat opens. Do not skip this and type the student twice.\n\nWhen you are ready to admit, Create Student & Parent writes the student and guardian together. That one form is what later makes portal login and fee responsibility possible. Student Enrollment turns an accepted application into an enrolled student. Transfers move a student between branch, class, or institute without throwing away history.\n\nThe Students list is the master register. Search before you create. Open the profile when you need fees, attendance, grades, or documents. The guardian later signs in to the guardian portal and sees the same child, not a second copy.',
      'خانواده جدید معمولاً با درخواست آغاز می‌شود. درخواست‌های پذیرش را باز کنید، پرونده را بخوانید و بپذیرید یا رد کنید. اگر صنف پر است، فهرست انتظار شاگرد واجد شرایط را تا باز شدن ظرفیت نگه می‌دارد. این را رد نکنید و شاگرد را دو بار تایپ نکنید.\n\nوقتی آماده پذیرش هستید، ایجاد شاگرد و سرپرست، شاگرد و سرپرست را با هم می‌نویسد. همین یک فرم است که بعداً ورود پورتال و مسئولیت فیس را ممکن می‌کند. ثبت‌نام شاگرد درخواست پذیرفته را به شاگرد ثبت‌نام‌شده تبدیل می‌کند. انتقال شاگرد را میان شعبه، صنف یا مؤسسه جابه‌جا می‌کند بدون آنکه تاریخ دور ریخته شود.\n\nفهرست شاگردان دفتر اصلی است. پیش از ایجاد جستجو کنید. وقتی فیس، حاضری، نمره یا اسناد لازم است پروفایل را باز کنید. سرپرست بعداً به پورتال سرپرست وارد می‌شود و همان فرزند را می‌بیند، نه نسخه دوم.',
      'نوې کورنۍ معمولاً د غوښتنې په توګه پیلېږي. د داخلې غوښتنلیکونه پرانیزئ، قضیه ولولئ او ومنئ یا رد کړئ. که ټولګی ډک وي، د انتظار لړلیک وړ زده‌کوونکی ساتي تر هغه چې ځای خلاص شي. دا مه پرېږدئ او زده‌کوونکی دوه ځله مه ټایپ کوئ.\n\nکله چې داخلې ته چمتو یاست، د زده‌کوونکي او سرپرست جوړول زده‌کوونکی او سرپرست یوځای لیکي. همدا یوه فورمه وروسته پورټل ننوتل او د فیس مسؤلیت ممکنوي. د زده‌کوونکو نوم‌لیکنه منل شوې غوښتنه په ثبت شوي زده‌کوونکي بدلوي. لېږد زده‌کوونکی د څانګې، ټولګي یا مؤسسې ترمنځ انتقالوي پرته له دې چې تاریخ وغورځوي.\n\nد زده‌کوونکو لړلیک اصلي دفتر دی. له جوړولو مخکې ولټوئ. کله چې فیس، حاضري، نمرې یا اسناد ته اړتیا وي پروفایل پرانیزئ. سرپرست وروسته د سرپرست پورټل ته ننوځي او هماغه ماشوم ویني، دوهمه کاپي نه.'
    ),
  },
  {
    id: 'academic',
    title: t('A normal teaching day', 'یک روز عادی تدریس', 'یوه عادي تدریسي ورځ'),
    parts: t(
      'See how programs, classes, timetable, attendance, exams, and results follow each other.',
      'ببینید برنامه، صنف، تقسیم اوقات، حاضری، امتحان و نتایج چگونه یکی پس از دیگری می‌آیند.',
      'وګورئ چې پروګرام، ټولګی، مهالویش، حاضري، ازموینه او پایلې څنګه یو په بل پسې راځي.'
    ),
    body: t(
      'Programs and courses say what the institute teaches. Classes put students in a group. The timetable places subject, teacher, and room on the week so two classes do not fight for the same room.\n\nTeachers take attendance from Attendance. That daily mark is what guardians later see, so a careless absent mark becomes a family problem. Exams are scheduled on Exams. Marks go to Grades / Results. Certificates close the academic cycle after results are final.\n\nLibrary Books tracks issued titles. Academic Settings hold pass marks and attendance rules; set them before the first exam, not after marks are already typed. Reports for academic work, students, guardians, enrollment, and attendance live under Reports.',
      'برنامه و کورس می‌گوید مؤسسه چه تدریس می‌کند. صنف شاگردان را در یک گروه می‌گذارد. تقسیم اوقات مضمون، استاد و اتاق را در هفته می‌گذارد تا دو صنف برای یک اتاق نجنگند.\n\nاستاد حاضری را از صفحه حاضری می‌گیرد. همان علامت روزانه را سرپرست بعداً می‌بیند، پس غیابت بی‌دقت مشکل خانواده می‌شود. امتحان در صفحه امتحانات زمان‌بندی می‌شود. نمره به نتایج می‌رود. اسناد چرخه تعلیمی را بعد از نهایی شدن نتایج می‌بندد.\n\nکتاب‌های کتابخانه عناوین داده‌شده را پیگیری می‌کند. تنظیمات تعلیمی نمره قبولی و قواعد حاضری را نگه می‌دارد؛ آن‌ها را پیش از امتحان اول تعیین کنید، نه بعد از آنکه نمره تایپ شده. گزارش کار تعلیمی، شاگرد، سرپرست، ثبت‌نام و حاضری زیر گزارشات است.',
      'پروګرام او کورس وایي چې مؤسسه څه تدریسوي. ټولګی زده‌کوونکي په یوه ډله کې ږدي. مهالویش مضمون، ښوونکی او خونه په اوونۍ کې ږدي ترڅو دوه ټولګي د یوې خونې لپاره ونه جنګېږي.\n\nښوونکي حاضري د حاضرۍ له پاڼې اخلي. هماغه ورځنۍ نښه وروسته سرپرست ویني، نو بې پامه غیرحاضري د کورنۍ ستونزه کېږي. ازموینې د ازموینو په پاڼه مهالویشېږي. نمرې پایلو ته ځي. سندونه تعلیمي دوران وروسته تړي چې پایلې وروستۍ شي.\n\nد کتابتون کتابونه ورکړل شوي عنوانونه تعقیبوي. تعلیمي ترتیبات د بریالیتوب نمره او د حاضرۍ قواعد ساتي؛ هغه له لومړۍ ازموینې مخکې وټاکئ، نه وروسته چې نمرې ټایپ شوې. د تعلیمي کار، زده‌کوونکو، سرپرست، نوم‌لیکنې او حاضرۍ راپورونه د راپورونو لاندې دي.'
    ),
  },
  {
    id: 'fees',
    title: t('Fees, invoices, and the cashier desk', 'فیس، بل و میز صندوقدار', 'فیس، بل او د صندوقدار میز'),
    parts: t(
      'Walk the money path from fee plan to receipt, and what to do when a payment is wrong.',
      'مسیر پول را از پلان فیس تا رسید بگردید و ببینید وقتی پرداخت غلط است چه باید کرد.',
      'د پیسو لار د فیس له پلان تر رسید وګرځئ او وګورئ چې کله تادیه غلطه وي څه باید وشي.'
    ),
    body: t(
      'Start with Fee Structures. That page is the official price of a program, level, or term. Then Student Fees attaches the plan to a real student. Apply a discount or scholarship only with approval. Then issue an invoice. The invoice is the claim. It is not yet money in the drawer.\n\nThe cashier opens Payments & Receipts, chooses the student and the unpaid invoice, records cash, bank, or online money, and keeps the receipt number. After payment, a careful cashier or accountant confirms the journal posted. If finance was never initialized, the receipt may save while the books stay empty.\n\nRefunds and Discounts reverse money or reduce the claim. Never delete a posted invoice to hide a mistake. Customers and Sponsors handle people who owe money but are not students. If a parent says “I already paid”, search the receipt before you take the money again.',
      'با ساختار فیس شروع کنید. آن صفحه قیمت رسمی برنامه، سطح یا ترم است. بعد فیس شاگردان پلان را به شاگرد واقعی وصل می‌کند. تخفیف یا بورسیه را فقط با تأیید بدهید. بعد بل صادر کنید. بل ادعا است. هنوز پول داخل صندوق نیست.\n\nصندوقدار پرداخت‌ها و رسیدها را باز می‌کند، شاگرد و بل پرداخت‌نشده را انتخاب می‌کند، پول نقد، بانک یا آنلاین را ثبت می‌کند و شماره رسید را نگه می‌دارد. بعد از پرداخت، صندوقدار یا حسابدار دقیق تأیید می‌کند سند ثبت شده. اگر مالی هرگز راه‌اندازی نشده باشد، رسید ممکن است ذخیره شود اما دفاتر خالی بمانند.\n\nبرگشتی و تخفیف پول را برمی‌گرداند یا ادعا را کم می‌کند. بل ثبت‌شده را برای پنهان کردن اشتباه حذف نکنید. مشتریان و حامیان کسانی را اداره می‌کنند که پول بدهکارند اما شاگرد نیستند. اگر والدین بگوید «قبلاً پرداخته‌ام»، پیش از گرفتن دوباره پول رسید را جستجو کنید.',
      'د فیس له جوړښت پیل وکړئ. هغه پاڼه د پروګرام، کچې یا ترم رسمي بیه ده. بیا د زده‌کوونکو فیسونه پلان له ریښتیني زده‌کوونکي سره تړي. تخفیف یا بورس یوازې د تایید سره ورکړئ. بیا بل صادر کړئ. بل ادعا ده. لا په صندوق کې پیسې نه دي.\n\nصندوقدار تادیات او رسیدونه پرانیزي، زده‌کوونکی او نه تادیه شوی بل ټاکي، نغدي، بانک یا انلاین پیسې ثبتوي او د رسید شمېره ساتي. له تادیې وروسته محتاط صندوقدار یا محاسب تاییدوي چې سند ثبت شوی. که مالي هیڅکله نه وي پیل شوي، رسید ښايي خوندي شي خو کتابونه خالي پاتې شي.\n\nبیرته ورکړه او تخفیف پیسې بېرته ورکوي یا ادعا کموي. ثبت شوی بل د تېروتنې د پټولو لپاره مه ړنګوئ. پیرودونکي او ملاتړي هغه کسان اداره کوي چې پیسې پور لري خو زده‌کوونکي نه دي. که والدین ووایي «ما مخکې تادیه کړې»، له بیا پیسو اخیستو مخکې رسید ولټوئ.'
    ),
  },
  {
    id: 'finance-daily',
    title: t('A normal finance day', 'یک روز عادی مالی', 'یوه عادي مالي ورځ'),
    parts: t(
      'Follow the accountant from morning dashboard to month-end reports and year closing.',
      'حسابدار را از داشبورد صبح تا گزارش پایان ماه و بستن سال دنبال کنید.',
      'محاسب د سهار له ډشبورډ تر میاشتني راپور او د کال بندولو تعقیب کړئ.'
    ),
    body: t(
      'Start on the Finance Dashboard. Look at cash, bank, receivables, and recent journals. If the cards are empty, check initialization before you blame the cashier.\n\nRecord expenses with a category so mapping can pick the expense account. Deposit cash to bank from Cash & Bank. Match the bank statement on Bank Reconciliation. Purchases create payables; pay them from Accounts Payable. Approve payroll in HR, then post it on Payroll Accounting.\n\nThe accountant reviews Journals, Vouchers, and the General Ledger. A manual journal must balance. A posted journal cannot be edited; reverse it and post again. At month-end, read trial balance, income statement, and balance sheet on Accounting Reports. At year-end, close the fiscal year, then enter opening balances for the next year.',
      'از داشبورد مالی شروع کنید. نقد، بانک، دریافتنی و اسناد اخیر را ببینید. اگر کارت‌ها خالی‌اند، پیش از سرزنش صندوقدار راه‌اندازی را بررسی کنید.\n\nمصرف را با دسته ثبت کنید تا نگاشت حساب مصرف را انتخاب کند. نقد را از نقد و بانک به بانک واریز کنید. صورت‌حساب بانک را در تطبیق بانکی برابر کنید. خرید پرداختنی می‌سازد؛ از حساب‌های پرداختنی بپردازید. معاش را در منابع بشری تأیید کنید و بعد در حسابداری معاشات ثبت کنید.\n\nحسابدار اسناد، واوچر و دفتر کل را می‌بیند. سند دستی باید متوازن باشد. سند ثبت‌شده ویرایش نمی‌شود؛ آن را برگشت دهید و دوباره ثبت کنید. در پایان ماه تراز آزمایشی، صورت سود و زیان و ترازنامه را در گزارش حسابداری بخوانید. در پایان سال سال مالی را ببندید و بعد مانده افتتاحیه سال بعد را وارد کنید.',
      'له مالي ډشبورډ پیل وکړئ. نغدي، بانک، ترلاسه کېدونکي او وروستي اسناد وګورئ. که کارتونه خالي وي، له صندوقدار د ملامتولو مخکې پیل وګورئ.\n\nلګښت د کټګورۍ سره ثبت کړئ ترڅو نقشه د لګښت حساب وټاکي. نغدي له نغدو او بانک بانک ته جمع کړئ. بانکي بیان په بانکي تطبیق کې برابر کړئ. پېرود د ورکړې حساب جوړوي؛ له د ورکړې حسابونو یې ورکړئ. معاش په بشري منابعو کې تایید کړئ او بیا یې د معاش په محاسبه کې ثبت کړئ.\n\nمحاسب اسناد، واوچر او عمومي لیجر ګوري. لاسي سند باید متوازن وي. ثبت شوی سند نه سمېږي؛ بېرته یې وګرځوئ او بیا ثبت کړئ. د میاشتې په پای کې ازمایښتي بیلانس، د عوایدو راپور او بیلانس شیټ د محاسبې راپورونو کې ولولئ. د کال په پای کې مالي کال وتړئ او بیا د راتلونکي کال د پیل بیلانس ولیکئ.'
    ),
  },
  {
    id: 'currency',
    title: t('Working with AFN and USD', 'کار با افغانی و دالر', 'له افغانیو او ډالر سره کار'),
    parts: t(
      'Keep rates, cash drawers, and bank accounts in the right currency before a foreign payment arrives.',
      'پیش از رسیدن پرداخت ارزی، نرخ، صندوق و حساب بانک را در ارز درست نگه دارید.',
      'له بهرنۍ تادیې راتګ مخکې نرخ، صندوق او بانک حساب په سم اسعار کې وساتئ.'
    ),
    body: t(
      'Most institutes live in AFN and still receive USD. Keep Currencies and Exchange Rates current before the cashier takes a foreign payment. Cash in Hand AFN is 1010 and USD is 1011. Main Bank AFN is 1020 and USD is 1021.\n\nA payment must use the matching cash or bank account. If a USD invoice is settled in AFN, the books convert with the dated rate. When rates move, review FX Gain / Loss. Never type a private rate into a journal if the official rate page already has the day’s rate.\n\nIf a payment is rejected, check remaining invoice balance, currency, and rate before you tell the parent the system is broken.',
      'بیشتر مؤسسه‌ها با افغانی زندگی می‌کنند و هنوز دالر می‌گیرند. پیش از آنکه صندوقدار پرداخت ارزی بگیرد، ارزها و نرخ تبادله را به‌روز نگه دارید. صندوق افغانی ۱۰۱۰ و دالری ۱۰۱۱ است. بانک اصلی افغانی ۱۰۲۰ و دالری ۱۰۲۱ است.\n\nپرداخت باید از حساب نقد یا بانک مطابق استفاده کند. اگر بل دالری با افغانی تسویه شود، دفاتر با نرخ تاریخ‌دار تبدیل می‌کنند. وقتی نرخ تغییر کرد سود و زیان اسعار را ببینید. اگر صفحه نرخ رسمی نرخ روز را دارد، نرخ خصوصی را در سند ننویسید.\n\nاگر پرداخت رد شد، پیش از آنکه به والدین بگویید سیستم خراب است مانده بل، ارز و نرخ را بررسی کنید.',
      'ډېری مؤسسې په افغانیو ژوند کوي او لا هم ډالر اخلي. مخکې له دې چې صندوقدار بهرنۍ تادیه واخلي، اسعار او د تبادلې نرخونه تازه وساتئ. د افغانیو نغدي صندوق ۱۰۱۰ او ډالري ۱۰۱۱ دی. اصلي بانک افغاني ۱۰۲۰ او ډالري ۱۰۲۱ دی.\n\nتادیه باید ورته نغدي یا بانک حساب وکاروي. که ډالري بل په افغانیو تصفیه شي، کتابونه د نېټې نرخ سره بدلوي. کله چې نرخ بدل شي د اسعارو ګټه او زیان وګورئ. که رسمي د نرخ پاڼه د ورځې نرخ ولري، شخصي نرخ په سند کې مه لیکئ.\n\nکه تادیه رد شوه، مخکې له دې چې والدین ته ووایاست سیسټم خراب دی د بل پاتې بیلانس، اسعار او نرخ وګورئ.'
    ),
  },
  {
    id: 'hr',
    title: t('Staff, leave, and payday', 'کارمند، رخصتی و روز معاش', 'کارکوونکي، رخصتي او د معاش ورځ'),
    parts: t(
      'See how an employee record becomes attendance, leave, payroll, and a finance journal.',
      'ببینید سابقه کارمند چگونه حاضری، رخصتی، معاش و سند مالی می‌شود.',
      'وګورئ چې د کارکوونکي ریکارډ څنګه حاضري، رخصتي، معاش او مالي سند کېږي.'
    ),
    body: t(
      'Create the employee, designation, and contract first. A payroll without a contract is a number without a promise. Record staff attendance and approve leave so an approved absence is not treated as unexplained.\n\nRun Payroll for the month, review payslips, and approve. Finance then posts salary expense and salaries payable, and later the bank payment. Employees use the Employee Portal and Leave Portal for their own requests. HR still keeps the master record.\n\nWhen someone leaves, Exit Clearance in inventory checks that institute assets came back. Do not close the staff file while a laptop is still marked as held.',
      'اول کارمند، بست و قرارداد را بسازید. معاش بدون قرارداد عددی بدون وعده است. حاضری کارمند را ثبت و رخصتی را تأیید کنید تا غیابت تأییدشده بی‌دلیل شمرده نشود.\n\nمعاش ماه را اجرا کنید، فیش‌ها را ببینید و تأیید کنید. مالی بعد مصرف معاش و معاش پرداختنی را ثبت می‌کند و بعداً پرداخت بانکی. کارمند برای درخواست خود از پورتال کارمند و پورتال رخصتی استفاده می‌کند. منابع بشری همچنان سابقه اصلی را نگه می‌دارد.\n\nوقتی کسی می‌رود، تصفیه خروج در انبار بررسی می‌کند دارایی مؤسسه برگشته باشد. پرونده کارمند را وقتی نبندید که لپ‌تاپ هنوز نزد او علامت خورده است.',
      'لومړی کارکوونکی، بست او قرارداد جوړ کړئ. معاش پرته له قرارداد یوه شمېره ده پرته له ژمنې. د کارکوونکي حاضري ثبت او رخصتي تایید کړئ ترڅو تایید شوې غیرحاضري بې دلیله ونه ګڼل شي.\n\nد میاشتې معاش وچلوئ، د معاش پاڼې وګورئ او تایید کړئ. مالي بیا د معاش لګښت او د معاش د ورکړې حساب ثبتوي او وروسته بانکي تادیه. کارکوونکی د خپلې غوښتنې لپاره د کارکوونکي پورټل او د رخصتۍ پورټل کاروي. بشري منابع لا هم اصلي ریکارډ ساتي.\n\nکله چې څوک ځي، په ګدام کې د وتلو تصفیه ګوري چې د مؤسسې شتمنۍ بېرته راغلې وي. د کارکوونکي دوسیه مه تړئ کله چې لپټاپ لا د هغه په ساتنه نښه وي.'
    ),
  },
  {
    id: 'inventory',
    title: t('Assets, rooms, and the warehouse', 'دارایی، اتاق و گدام', 'شتمنۍ، خونه او ګدام'),
    parts: t(
      'Follow an item from registration and custody to verification, stock movement, and finance value.',
      'یک قلم را از ثبت و حضانت تا تأیید، حرکت موجودی و ارزش مالی دنبال کنید.',
      'یو توکی له ثبت او ساتنې تر تصدیق، د موجودۍ حرکت او مالي ارزښت تعقیب کړئ.'
    ),
    body: t(
      'Register Assets, print ID cards, and assign holders. When custody changes, use Handover Management so the register still knows who holds the laptop. Run Verification Campaigns to prove assets still exist in the real world, not only in the list.\n\nWarehouses hold stock: Stock In, Stock Out, Transfers, and Adjustments. Purchases and GRN receive goods from suppliers. Inventory Accounting and Fixed Assets are the finance view of the same items. A warehouse count without valuation is only half the truth.\n\nDamaged, lost, disposed, and depreciated assets must be updated. If the register says a computer is in the lab and the lab says it is gone, believe the physical check and then repair the record.',
      'دارایی را ثبت کنید، کارت شناسایی چاپ کنید و نگهدارنده تعیین کنید. وقتی حضانت عوض شد از مدیریت تحویلی استفاده کنید تا دفتر هنوز بداند لپ‌تاپ نزد کیست. کمپاین تأیید اجرا کنید تا ثابت شود دارایی هنوز در دنیای واقعی هست، نه فقط در فهرست.\n\nگدام موجودی را نگه می‌دارد: ورود، خروج، انتقال و تعدیل. خرید و GRN کالا را از تأمین‌کننده می‌گیرد. حسابداری موجودی و دارایی ثابت نمای مالی همان اقلام است. شمارش گدام بدون ارزش‌گذاری فقط نیم حقیقت است.\n\nدارایی خراب، مفقود، امحاشده و مستهلک باید به‌روز شود. اگر دفتر بگوید کمپیوتر در لابراتوار است و لابراتوار بگوید رفته، بررسی فزیکی را باور کنید و بعد سابقه را درست کنید.',
      'شتمنۍ ثبت کړئ، پېژندنې کارت چاپ کړئ او ساتونکي وټاکئ. کله چې ساتنه بدله شي د سپارلو مدیریت وکاروئ ترڅو دفتر لا پوه شي چې لپټاپ د چا سره دی. د تصدیق کمپاین وچلوئ ترڅو ثابت شي چې شتمني لا هم په ریښتینې نړۍ کې شته، یوازې په لړلیک کې نه.\n\nګدام موجودي ساتي: راتګ، وتل، لېږد او سمون. پېرود او GRN توکي له عرضه کوونکي اخلي. د موجودۍ محاسبه او ثابتې شتمنۍ د هماغو توکو مالي کتنه ده. د ګدام شمېرنه پرته له ارزونې یوازې نیمایي حقیقت دی.\n\nخرابې، ورکې، له منځه وړل شوې او استهلاک شوې شتمنۍ باید تازه شي. که دفتر ووایي کمپیوټر په لابراتوار کې دی او لابراتوار ووایي تللی، فزیکي کتنه ومنئ او بیا ریکارډ سم کړئ.'
    ),
  },
  {
    id: 'communication',
    title: t('Talking to families and staff', 'گفتگو با خانواده و کارمند', 'له کورنۍ او کارکوونکو سره خبرې'),
    parts: t(
      'Choose the right channel, and keep support cases from disappearing.',
      'کانال درست را انتخاب کنید و نگذارید پرونده پشتیبانی گم شود.',
      'سمه لار وټاکئ او مه پرېږدئ چې د ملاتړ قضیه ورکه شي.'
    ),
    body: t(
      'Publish Announcements to the right audience. A notice for teachers should not land only on the student portal. Check Notifications so unread alerts are not forgotten.\n\nSend SMS or Email after Integrations are configured. Use Messages for internal chat. Support tickets, call center, inbox, social media, and feedback keep a family problem from living only in someone’s memory.\n\nStudents and guardians also see announcements on their portals. If a guardian says they heard nothing, check whether the announcement audience and portal access were both set.',
      'اعلانات را برای مخاطب درست نشر کنید. اطلاعیه استاد نباید فقط به پورتال شاگرد برسد. اعلان‌ها را ببینید تا هشدار خوانده‌نشده فراموش نشود.\n\nپس از تنظیم ادغام‌ها پیام کوتاه یا ایمیل بفرستید. برای گفتگوی داخلی پیام‌ها را استفاده کنید. تکت پشتیبانی، مرکز تماس، صندوق، رسانه اجتماعی و بازخورد مشکل خانواده را فقط در حافظه کسی نگه نمی‌دارد.\n\nشاگرد و سرپرست اعلان را در پورتال خود نیز می‌بینند. اگر سرپرست بگوید چیزی نشنیده، بررسی کنید مخاطب اعلان و دسترسی پورتال هر دو تعیین شده بودند یا نه.',
      'اعلانونه سم مخاطب ته خپاره کړئ. د ښوونکي خبرتیا باید یوازې د زده‌کوونکي پورټل ته ونه رسېږي. خبرتیاوې وګورئ ترڅو نا لوستل شوې خبرتیا هېره نه شي.\n\nله یوځای کېدنو تنظیم وروسته لنډ پیغام یا برېښنالیک ولېږئ. د داخلي خبرو لپاره پیغامونه وکاروئ. د ملاتړ ټکټونه، د زنګ مرکز، صندوق، ټولنیزې رسنۍ او فیډبیک د کورنۍ ستونزه یوازې د چا په حافظه کې نه ساتي.\n\nزده‌کوونکی او سرپرست اعلان په خپل پورټل کې هم ویني. که سرپرست ووایي هیڅ یې نه دي اورېدلي، وګورئ چې د اعلان مخاطب او پورټل لاسرسی دواړه ټاکل شوي وو که نه.'
    ),
  },
  {
    id: 'reports',
    title: t('Reading reports without fooling yourself', 'خواندن گزارش بدون فریب خود', 'راپور لوستل پرته له ځان تېراستلو'),
    parts: t(
      'Know which report family to open, and what to do when two totals disagree.',
      'بدانید کدام خانواده گزارش را باز کنید و وقتی دو جمع یکی نیستند چه کنید.',
      'وپېژنئ چې کوم راپور پرانیزئ او کله چې دوه ټولګې برابرې نه وي څه وکړئ.'
    ),
    body: t(
      'Open All Reports, then the family you need. Academic reports explain teaching results. Financial Reports explain fee collection. Accounting Reports explain official books. HR reports explain payroll and attendance. Inventory reports explain stock and verification. Branch analytics compare campuses.\n\nExport only after the date filter is the period you were asked about. A beautiful export of the wrong month still wastes a meeting.\n\nIf a finance total disagrees with the cashier list, trust posted journals and investigate unposted receipts. Do not average the two numbers and hope.',
      'همه گزارشات را باز کنید و بعد خانواده لازم را. گزارش تعلیمی نتیجه تدریس را توضیح می‌دهد. گزارش مالی جمع فیس را. گزارش حسابداری دفاتر رسمی را. گزارش منابع بشری معاش و حاضری را. گزارش انبار موجودی و تأیید را. تحلیل شعبه مراکز را مقایسه می‌کند.\n\nفقط بعد از آنکه فیلتر تاریخ همان دوره‌ای شد که از شما پرسیده شده صادر کنید. صدور زیبای ماه غلط هنوز جلسه را تلف می‌کند.\n\nاگر جمع مالی با فهرست صندوقدار یکی نبود، به اسناد ثبت‌شده اعتماد کنید و رسیدهای ثبت‌نشده را بررسی کنید. دو عدد را میانگین نگیرید و امیدوار نمانید.',
      'ټول راپورونه پرانیزئ او بیا اړین راپور. تعلیمي راپور د تدریس پایله تشریح کوي. مالي راپور د فیس راټولول. د محاسبې راپور رسمي کتابونه. د بشري منابعو راپور معاش او حاضري. د ګدام راپور موجودي او تصدیق. د څانګې تحلیل مرکزونه پرتله کوي.\n\nیوازې وروسته صادر کړئ چې د نېټې فلټر هماغه دوره شي چې درڅخه پوښتل شوې. د غلطې میاشتې ښکلی صادرات لا هم غونډه ضایع کوي.\n\nکه مالي ټولګه د صندوقدار له لړلیک سره برابره نه وه، پر ثبت شويو اسنادو باور وکړئ او نه ثبت شوي رسیدونه وڅېړئ. دوه شمېرې مه اوسط کوئ او هیله مه کوئ.'
    ),
  },
  {
    id: 'users',
    title: t('Accounts, roles, and trust', 'حساب، نقش و اعتماد', 'حسابونه، رولونه او باور'),
    parts: t(
      'Create people, give the smallest role that does the job, and know how to investigate a problem.',
      'افراد را بسازید، کوچک‌ترین نقشی را بدهید که کار را انجام دهد و بدانید مشکل را چگونه بررسی کنید.',
      'کسان جوړ کړئ، تر ټولو کوچنی رول ورکړئ چې کار وکړي او وپېژنئ چې ستونزه څنګه وڅېړئ.'
    ),
    body: t(
      'Create users from Users. Assign a role. Permissions are `{module}.view/create/edit/delete`. Sidebar items hide without `.view`. Add buttons hide without `.create`. Seed permissions after adding a module.\n\nCEO and Super Admin receive every permission automatically. Ordinary admins receive operational modules but not User Manual or System Docs. Review Login History and Activity Logs after an incident. Trash restores soft-deleted records. Deletion Requests handle account-closure asks.\n\nGive people the smallest role that lets them do their work. A cashier does not need journal reversal. An accountant does not need to publish the public website.',
      'کاربر را از کاربران بسازید. نقش تعیین کنید. مجوزها `{module}.view/create/edit/delete` هستند. مورد نوار کناری بدون `.view` پنهان می‌شود. دکمه افزودن بدون `.create` پنهان می‌شود. بعد از افزودن ماژول مجوزها را seed کنید.\n\nمدیرعامل و مدیر کل همه مجوزها را خودکار می‌گیرند. مدیران عادی ماژول‌های عملیاتی را می‌گیرند اما راهنمای کاربر یا اسناد سیستم را نه. بعد از حادثه تاریخچه ورود و گزارش فعالیت را ببینید. سطل زباله سوابق حذف نرم را بازمی‌گرداند. درخواست حذف، درخواست بستن حساب را اداره می‌کند.\n\nبه افراد کوچک‌ترین نقشی را بدهید که کارشان را انجام دهند. صندوقدار به برگشت سند نیاز ندارد. حسابدار به نشر ویب‌سایت عمومی نیاز ندارد.',
      'کاروونکي له کاروونکو جوړ کړئ. رول وټاکئ. اجازې `{module}.view/create/edit/delete` دي. اړخیز توکی پرته له `.view` پټېږي. د زیاتولو تڼۍ پرته له `.create` پټېږي. له ماډل زیاتولو وروسته اجازې seed کړئ.\n\nاجرایوي مدیر او سوپر اډمین ټولې اجازې په اتومات ډول اخلي. عادي مدیران عملیاتي ماډلونه اخلي خو د کارونکي لارښود یا د سیسټم اسناد نه. له پېښې وروسته د ننوتلو تاریخچه او د فعالیت لوګونه وګورئ. کثافات نرم ړنګ شوي ریکارډونه بېرته راګرځوي. د ړنګولو غوښتنې د حساب د تړلو غوښتنې اداره کوي.\n\nخلکو ته تر ټولو کوچنی رول ورکړئ چې خپل کار وکړي. صندوقدار د سند بېرته ګرځولو ته اړتیا نه لري. محاسب د عامه وېبپاڼې خپرولو ته اړتیا نه لري.'
    ),
  },
  {
    id: 'portals',
    title: t('What families and staff see', 'خانواده و کارمند چه می‌بینند', 'کورنۍ او کارکوونکي څه ویني'),
    parts: t(
      'Know each portal, and why admission must create the guardian together with the student.',
      'هر پورتال را بشناسید و بدانید چرا پذیرش باید سرپرست را با شاگرد با هم بسازد.',
      'هر پورټل وپېژنئ او وپېژنئ چې داخله باید سرپرست له زده‌کوونکي سره یوځای جوړ کړي.'
    ),
    body: t(
      'The Student Portal shows classes, attendance, fees, and results. The Guardian Portal shows linked children, attendance, results, and fees. The Teacher Portal holds teaching tools. The Employee Portal is staff self-service. The Leave Portal takes leave requests.\n\nPortal menus also use permissions. Creating the student and guardian together during admission is what makes portal login possible. If a guardian cannot see a child, first check the link on the student profile, then the portal permission.\n\nPortals are a window, not a second database. Staff still correct the source record in the dashboard.',
      'پورتال شاگرد صنف، حاضری، فیس و نتایج را نشان می‌دهد. پورتال سرپرست فرزندان وصل، حاضری، نتایج و فیس را. پورتال استاد ابزار تدریس را نگه می‌دارد. پورتال کارمند خدمات خودی کارمند است. پورتال رخصتی درخواست رخصتی می‌گیرد.\n\nمنوی پورتال نیز از مجوز استفاده می‌کند. ساختن شاگرد و سرپرست با هم هنگام پذیرش همان چیزی است که ورود پورتال را ممکن می‌کند. اگر سرپرست نتواند فرزند را ببیند، اول پیوند پروفایل شاگرد را بررسی کنید، بعد مجوز پورتال را.\n\nپورتال پنجره است، پایگاه داده دوم نیست. کارمند همچنان سابقه منبع را در داشبورد درست می‌کند.',
      'د زده‌کوونکي پورټل ټولګي، حاضري، فیس او پایلې ښيي. د سرپرست پورټل تړلي ماشومان، حاضري، پایلې او فیس. د ښوونکي پورټل تدریسي وسایل ساتي. د کارکوونکي پورټل د کارکوونکي خپل خدمت دی. د رخصتۍ پورټل د رخصتۍ غوښتنې اخلي.\n\nد پورټل مینو هم له اجازو کار اخلي. د داخلې پر مهال د زده‌کوونکي او سرپرست یوځای جوړول هماغه څه دي چې پورټل ننوتل ممکنوي. که سرپرست ماشوم ونه شي لیدلی، لومړی د زده‌کوونکي پروفایل تړاو وګورئ، بیا د پورټل اجازه.\n\nپورټل کړکۍ ده، دوهم ډیټابیس نه. کارکوونکي لا هم اصلي ریکارډ په ډشبورډ کې سموي.'
    ),
  },
  {
    id: 'backup',
    title: t('Protecting the institute data', 'حفاظت داده مؤسسه', 'د مؤسسې د معلوماتو ساتنه'),
    parts: t(
      'Know when to download a backup, what not to import, and what to check after restore.',
      'بدانید چه وقت پشتیبان دانلود کنید، چه چیزی را وارد نکنید و بعد از بازیابی چه را بررسی کنید.',
      'وپېژنئ چې کله بیک اپ ښکته کړئ، څه مه راوړئ او له بیا رغونې وروسته څه وګورئ.'
    ),
    body: t(
      'Download a backup from Settings → Backup before migrations, bulk imports, or year closing. Store the file offline, not only on the same computer that might fail.\n\nImport only a trusted backup. Inventory Backups cover warehouse data. The Settings backup covers the institute database. After restore, sign in as CEO and confirm students, payments, and journals. A restore that brings students back but loses receipts is not finished.',
      'پیش از مهاجرت، واردسازی گروهی یا بستن سال از تنظیمات → پشتیبان دانلود کنید. فایل را بیرون از سیستم نگه دارید، نه فقط روی همان کمپیوتری که ممکن است خراب شود.\n\nفقط پشتیبان مورد اعتماد را وارد کنید. پشتیبان انبار داده گدام را پوشش می‌دهد. پشتیبان تنظیمات پایگاه داده مؤسسه را. بعد از بازیابی به‌عنوان مدیرعامل وارد شوید و شاگرد، پرداخت و اسناد را تأیید کنید. بازیابی که شاگرد را برمی‌گرداند اما رسید را گم می‌کند تمام نشده است.',
      'له مهاجرت، ډله‌ییز راوړلو یا د کال بندولو مخکې له ترتیباتو → بیک اپ ښکته کړئ. فایل له سیسټم بهر وساتئ، یوازې په هماغه کمپیوټر نه چې ښايي خراب شي.\n\nیوازې باوري بیک اپ راوړئ. د ګدام بیک اپ د ګدام معلومات پوښي. د ترتیباتو بیک اپ د مؤسسې ډیټابیس. له بیا رغونې وروسته د اجرایوي مدیر په توګه ننوځئ او زده‌کوونکي، تادیات او اسناد تایید کړئ. هغه بیا رغونه چې زده‌کوونکي راولي خو رسیدونه ورکوي بشپړه نه ده.'
    ),
  },
  {
    id: 'pages',
    title: t('Every page, explained below', 'هر صفحه، در پایین توضیح داده شده', 'هره پاڼه، لاندې تشریح شوې'),
    parts: t(
      'Use the catalog to inspect one screen at a time: who uses it, why it exists, and what each part does.',
      'از فهرست استفاده کنید تا یک صفحه را در یک زمان بررسی کنید: چه کسی از آن استفاده می‌کند، چرا وجود دارد و هر بخش چه می‌کند.',
      'له لړلیک کار واخلئ ترڅو یوه پاڼه په یوه وخت کې وڅېړئ: څوک یې کاروي، ولې شته او هره برخه څه کوي.'
    ),
    body: t(
      'The catalog under this handbook walks every Pouyan page, including the student, guardian, teacher, employee, and leave portal pages. For each page you will see who uses it, why it was built, what each part of the screen does, how a person works it, what to watch for, and which pages sit next to it.\n\nRead the numbered parts in order. They follow the live screen: header, cards, search, filters, table, form, and warnings. Search by page name or path, such as `/payments` or `/student/attendance`. Open the real page when you want to compare the explanation with the live screen.\n\nThis manual teaches the daily path. System Docs tells the deeper story of architecture and finance. You now have both, in three languages.',
      'فهرست زیر این کتابچه هر صفحه پویان را می‌گردد، از جمله صفحات پورتال شاگرد، سرپرست، استاد، کارمند و رخصتی. برای هر صفحه می‌بینید چه کسی از آن استفاده می‌کند، چرا ساخته شد، هر بخش صفحه چه می‌کند، شخص چگونه کار می‌کند، به چه توجه کنید و کدام صفحات کنار آن هستند.\n\nبخش‌های شماره‌دار را به ترتیب بخوانید. آن‌ها صفحه زنده را دنبال می‌کنند: سربرگ، کارت، جستجو، فیلتر، جدول، فرم و هشدار. با نام صفحه یا مسیر جستجو کنید، مانند `/payments` یا `/student/attendance`. وقتی می‌خواهید توضیح را با صفحه زنده مقایسه کنید صفحه واقعی را باز کنید.\n\nاین راهنما مسیر روزانه را می‌آموزد. اسناد سیستم داستان عمیق‌تر معماری و مالی را می‌گوید. اکنون هر دو را دارید، به سه زبان.',
      'د دې کتابچې لاندې لړلیک د پویان هره پاڼه ګرځي، په شمول د زده‌کوونکي، سرپرست، ښوونکي، کارکوونکي او رخصتۍ پورټل پاڼو. د هرې پاڼې لپاره به وګورئ چې څوک یې کاروي، ولې جوړه شوه، د پاڼې هره برخه څه کوي، څوک یې څنګه کاروي، څه ته پام وکړئ او کومې پاڼې ورسره نږدې دي.\n\nشمېرل شوې برخې په ترتیب ولولئ. هغه ژوندۍ پاڼه تعقیبوي: سرلیک، کارتونه، لټون، فلټر، جدول، فورمه او خبرتیا. د پاڼې نوم یا لار ولټوئ، لکه `/payments` یا `/student/attendance`. کله چې غواړئ تشریح له ژوندۍ پاڼې سره پرتله کړئ ریښتینې پاڼه پرانیزئ.\n\nدا لارښود ورځنۍ لار ښيي. د سیسټم اسناد د جوړښت او مالي ژوره کیسه وایي. اوس دواړه لرئ، په دریو ژبو.'
    ),
  },
];
