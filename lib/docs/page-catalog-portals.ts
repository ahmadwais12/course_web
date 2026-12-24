import { t, type PageGuide } from './types';

const portal = t('Portals', 'پورتال‌ها', 'پورټلونه');

export const PORTAL_PAGE_GUIDES: PageGuide[] = [
  {
    href: '/employee/announcements',
    section: portal,
    title: t('Employee Announcements', 'کارمند — اعلانات', 'کارکوونکی — اعلانونه'),
    why: t(
      'This portal page lets the signed-in person see or send only their own employee announcements records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق کارمند — اعلانات خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل کارکوونکی — اعلانونه ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/employee', '/dashboard'],
    who: t('The signed-in employee.', 'کارمند واردشده.', 'ننوتلی کارکوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Employee Announcements. The working area shows Announcements, Announcements, Notice board, New announcement, Settings, Appearance. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ کارمند — اعلانات را نام می‌برد. بخش کاری Announcements, Announcements, Notice board, New announcement, Settings, Appearance را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک کارکوونکی — اعلانونه نوموي. کاري برخه Announcements, Announcements, Notice board, New announcement, Settings, Appearance ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/employee/attendance',
    section: portal,
    title: t('Employee Attendance', 'کارمند — حاضری', 'کارکوونکی — حاضري'),
    why: t(
      'This portal page lets the signed-in person see or send only their own employee attendance records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق کارمند — حاضری خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل کارکوونکی — حاضري ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/employee', '/dashboard'],
    who: t('The signed-in employee.', 'کارمند واردشده.', 'ننوتلی کارکوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Employee Attendance. The working area shows Date, Status, Check in, Check out, Late (min), Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ کارمند — حاضری را نام می‌برد. بخش کاری Date, Status, Check in, Check out, Late (min), Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک کارکوونکی — حاضري نوموي. کاري برخه Date, Status, Check in, Check out, Late (min), Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/employee/check-in',
    section: portal,
    title: t('Employee Check In', 'کارمند — ورود', 'کارکوونکی — ننوتل'),
    why: t(
      'This portal page lets the signed-in person see or send only their own employee check in records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق کارمند — ورود خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل کارکوونکی — ننوتل ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/employee', '/dashboard'],
    who: t('The signed-in employee.', 'کارمند واردشده.', 'ننوتلی کارکوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Employee Check In. The working area shows Date, Check in, Check out, Worked, Overtime, Status. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ کارمند — ورود را نام می‌برد. بخش کاری Date, Check in, Check out, Worked, Overtime, Status را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک کارکوونکی — ننوتل نوموي. کاري برخه Date, Check in, Check out, Worked, Overtime, Status ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/employee/document-requests',
    section: portal,
    title: t('Employee Document Requests', 'کارمند — درخواست اسناد', 'کارکوونکی — د اسنادو غوښتنې'),
    why: t(
      'This portal page lets the signed-in person see or send only their own employee document requests records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق کارمند — درخواست اسناد خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل کارکوونکی — د اسنادو غوښتنې ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/employee', '/dashboard'],
    who: t('The signed-in employee.', 'کارمند واردشده.', 'ننوتلی کارکوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Employee Document Requests. The working area shows Document, Requested, Status, Approved, Issued, HR note. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ کارمند — درخواست اسناد را نام می‌برد. بخش کاری Document, Requested, Status, Approved, Issued, HR note را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک کارکوونکی — د اسنادو غوښتنې نوموي. کاري برخه Document, Requested, Status, Approved, Issued, HR note ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/employee/documents',
    section: portal,
    title: t('Employee Documents', 'کارمند — اسناد', 'کارکوونکی — اسناد'),
    why: t(
      'This portal page lets the signed-in person see or send only their own employee documents records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق کارمند — اسناد خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل کارکوونکی — اسناد ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/employee', '/dashboard'],
    who: t('The signed-in employee.', 'کارمند واردشده.', 'ننوتلی کارکوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Employee Documents. The working area shows Date, Status, Check in, Check out, Late (min), Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ کارمند — اسناد را نام می‌برد. بخش کاری Date, Status, Check in, Check out, Late (min), Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک کارکوونکی — اسناد نوموي. کاري برخه Date, Status, Check in, Check out, Late (min), Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/employee/expenses',
    section: portal,
    title: t('Employee Expenses', 'کارمند — مصارف', 'کارکوونکی — لګښتونه'),
    why: t(
      'This portal page lets the signed-in person see or send only their own employee expenses records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق کارمند — مصارف خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل کارکوونکی — لګښتونه ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/employee', '/dashboard'],
    who: t('The signed-in employee.', 'کارمند واردشده.', 'ننوتلی کارکوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Employee Expenses. The working area shows Date, Status, Check in, Check out, Late (min), Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ کارمند — مصارف را نام می‌برد. بخش کاری Date, Status, Check in, Check out, Late (min), Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک کارکوونکی — لګښتونه نوموي. کاري برخه Date, Status, Check in, Check out, Late (min), Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/employee/holidays',
    section: portal,
    title: t('Employee Holidays', 'کارمند — رخصتی‌های رسمی', 'کارکوونکی — رخصتۍ'),
    why: t(
      'This portal page lets the signed-in person see or send only their own employee holidays records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق کارمند — رخصتی‌های رسمی خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل کارکوونکی — رخصتۍ ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/employee', '/dashboard'],
    who: t('The signed-in employee.', 'کارمند واردشده.', 'ننوتلی کارکوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Employee Holidays. The working area shows Date, Check in, Check out, Worked, Overtime, Status. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ کارمند — رخصتی‌های رسمی را نام می‌برد. بخش کاری Date, Check in, Check out, Worked, Overtime, Status را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک کارکوونکی — رخصتۍ نوموي. کاري برخه Date, Check in, Check out, Worked, Overtime, Status ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/employee/hours',
    section: portal,
    title: t('Employee Hours', 'کارمند — ساعات کار', 'کارکوونکی — کاري ساعتونه'),
    why: t(
      'This portal page lets the signed-in person see or send only their own employee hours records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق کارمند — ساعات کار خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل کارکوونکی — کاري ساعتونه ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/employee', '/dashboard'],
    who: t('The signed-in employee.', 'کارمند واردشده.', 'ننوتلی کارکوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Employee Hours. The working area shows Date, Check in, Check out, Worked, Overtime, Status. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ کارمند — ساعات کار را نام می‌برد. بخش کاری Date, Check in, Check out, Worked, Overtime, Status را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک کارکوونکی — کاري ساعتونه نوموي. کاري برخه Date, Check in, Check out, Worked, Overtime, Status ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/employee/leaves',
    section: portal,
    title: t('Employee Leaves', 'کارمند — رخصتی', 'کارکوونکی — رخصتي'),
    why: t(
      'This portal page lets the signed-in person see or send only their own employee leaves records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق کارمند — رخصتی خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل کارکوونکی — رخصتي ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/employee', '/dashboard'],
    who: t('The signed-in employee.', 'کارمند واردشده.', 'ننوتلی کارکوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Employee Leaves. The working area shows Date, Status, Check in, Check out, Late (min), Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ کارمند — رخصتی را نام می‌برد. بخش کاری Date, Status, Check in, Check out, Late (min), Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک کارکوونکی — رخصتي نوموي. کاري برخه Date, Status, Check in, Check out, Late (min), Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/employee/payslips',
    section: portal,
    title: t('Employee Payslips', 'کارمند — فیش معاش', 'کارکوونکی — د معاش پاڼې'),
    why: t(
      'This portal page lets the signed-in person see or send only their own employee payslips records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق کارمند — فیش معاش خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل کارکوونکی — د معاش پاڼې ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/employee', '/dashboard'],
    who: t('The signed-in employee.', 'کارمند واردشده.', 'ننوتلی کارکوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Employee Payslips. The working area shows Date, Status, Check in, Check out, Late (min), Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ کارمند — فیش معاش را نام می‌برد. بخش کاری Date, Status, Check in, Check out, Late (min), Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک کارکوونکی — د معاش پاڼې نوموي. کاري برخه Date, Status, Check in, Check out, Late (min), Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/employee/performance',
    section: portal,
    title: t('Employee Performance', 'کارمند — کارکرد', 'کارکوونکی — کړنه'),
    why: t(
      'This portal page lets the signed-in person see or send only their own employee performance records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق کارمند — کارکرد خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل کارکوونکی — کړنه ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/employee', '/dashboard'],
    who: t('The signed-in employee.', 'کارمند واردشده.', 'ننوتلی کارکوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Employee Performance. The working area shows Date, Status, Check in, Check out, Late (min), Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ کارمند — کارکرد را نام می‌برد. بخش کاری Date, Status, Check in, Check out, Late (min), Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک کارکوونکی — کړنه نوموي. کاري برخه Date, Status, Check in, Check out, Late (min), Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/employee/profile',
    section: portal,
    title: t('Employee Profile', 'کارمند — پروفایل', 'کارکوونکی — پروفایل'),
    why: t(
      'This portal page lets the signed-in person see or send only their own employee profile records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق کارمند — پروفایل خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل کارکوونکی — پروفایل ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/employee', '/dashboard'],
    who: t('The signed-in employee.', 'کارمند واردشده.', 'ننوتلی کارکوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Employee Profile. The working area shows Date, Status, Check in, Check out, Late (min), Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ کارمند — پروفایل را نام می‌برد. بخش کاری Date, Status, Check in, Check out, Late (min), Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک کارکوونکی — پروفایل نوموي. کاري برخه Date, Status, Check in, Check out, Late (min), Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/employee/requests',
    section: portal,
    title: t('Employee Requests', 'کارمند — درخواست‌ها', 'کارکوونکی — غوښتنې'),
    why: t(
      'This portal page lets the signed-in person see or send only their own employee requests records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق کارمند — درخواست‌ها خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل کارکوونکی — غوښتنې ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/employee', '/dashboard'],
    who: t('The signed-in employee.', 'کارمند واردشده.', 'ننوتلی کارکوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Employee Requests. The working area shows Date, Check in, Check out, Worked, Overtime, Status. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ کارمند — درخواست‌ها را نام می‌برد. بخش کاری Date, Check in, Check out, Worked, Overtime, Status را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک کارکوونکی — غوښتنې نوموي. کاري برخه Date, Check in, Check out, Worked, Overtime, Status ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/employee/schedule',
    section: portal,
    title: t('Employee Schedule', 'کارمند — برنامه', 'کارکوونکی — مهالویش'),
    why: t(
      'This portal page lets the signed-in person see or send only their own employee schedule records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق کارمند — برنامه خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل کارکوونکی — مهالویش ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/employee', '/dashboard'],
    who: t('The signed-in employee.', 'کارمند واردشده.', 'ننوتلی کارکوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Employee Schedule. The working area shows Date, Check in, Check out, Worked, Overtime, Status. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ کارمند — برنامه را نام می‌برد. بخش کاری Date, Check in, Check out, Worked, Overtime, Status را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک کارکوونکی — مهالویش نوموي. کاري برخه Date, Check in, Check out, Worked, Overtime, Status ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/employee/settings',
    section: portal,
    title: t('Employee Settings', 'کارمند — تنظیمات', 'کارکوونکی — ترتیبات'),
    why: t(
      'This portal page lets the signed-in person see or send only their own employee settings records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق کارمند — تنظیمات خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل کارکوونکی — ترتیبات ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/employee', '/dashboard'],
    who: t('The signed-in employee.', 'کارمند واردشده.', 'ننوتلی کارکوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Employee Settings. The working area shows Settings, Notice board, New announcement, Settings, Appearance, Language. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ کارمند — تنظیمات را نام می‌برد. بخش کاری Settings, Notice board, New announcement, Settings, Appearance, Language را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک کارکوونکی — ترتیبات نوموي. کاري برخه Settings, Notice board, New announcement, Settings, Appearance, Language ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/employee/shifts',
    section: portal,
    title: t('Employee Shifts', 'کارمند — شیفت‌ها', 'کارکوونکی — شفټونه'),
    why: t(
      'This portal page lets the signed-in person see or send only their own employee shifts records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق کارمند — شیفت‌ها خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل کارکوونکی — شفټونه ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/employee', '/dashboard'],
    who: t('The signed-in employee.', 'کارمند واردشده.', 'ننوتلی کارکوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Employee Shifts. The working area shows Date, Check in, Check out, Worked, Overtime, Status. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ کارمند — شیفت‌ها را نام می‌برد. بخش کاری Date, Check in, Check out, Worked, Overtime, Status را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک کارکوونکی — شفټونه نوموي. کاري برخه Date, Check in, Check out, Worked, Overtime, Status ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/employee/tasks',
    section: portal,
    title: t('Employee Tasks', 'کارمند — وظایف', 'کارکوونکی — دندې'),
    why: t(
      'This portal page lets the signed-in person see or send only their own employee tasks records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق کارمند — وظایف خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل کارکوونکی — دندې ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/employee', '/dashboard'],
    who: t('The signed-in employee.', 'کارمند واردشده.', 'ننوتلی کارکوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Employee Tasks. The working area shows Date, Status, Check in, Check out, Late (min), Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ کارمند — وظایف را نام می‌برد. بخش کاری Date, Status, Check in, Check out, Late (min), Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک کارکوونکی — دندې نوموي. کاري برخه Date, Status, Check in, Check out, Late (min), Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/guardian/announcements',
    section: portal,
    title: t('Guardian Announcements', 'سرپرست — اعلانات', 'سرپرست — اعلانونه'),
    why: t(
      'This portal page lets the signed-in person see or send only their own guardian announcements records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق سرپرست — اعلانات خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل سرپرست — اعلانونه ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/guardian', '/dashboard'],
    who: t('The guardian of linked children.', 'سرپرست فرزندان وصل.', 'د تړلو ماشومانو سرپرست.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Guardian Announcements. The working area shows Child, Class / program, Status, Attendance, Avg grade, Outstanding. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ سرپرست — اعلانات را نام می‌برد. بخش کاری Child, Class / program, Status, Attendance, Avg grade, Outstanding را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک سرپرست — اعلانونه نوموي. کاري برخه Child, Class / program, Status, Attendance, Avg grade, Outstanding ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/guardian/assistant',
    section: portal,
    title: t('Guardian Assistant', 'سرپرست — دستیار', 'سرپرست — مرستندوی'),
    why: t(
      'This portal page lets the signed-in person see or send only their own guardian assistant records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق سرپرست — دستیار خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل سرپرست — مرستندوی ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/guardian', '/dashboard'],
    who: t('The guardian of linked children.', 'سرپرست فرزندان وصل.', 'د تړلو ماشومانو سرپرست.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Guardian Assistant. The working area shows the records that belong to this person. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ سرپرست — دستیار را نام می‌برد. بخش کاری the records that belong to this person را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک سرپرست — مرستندوی نوموي. کاري برخه the records that belong to this person ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/guardian/attendance',
    section: portal,
    title: t('Guardian Attendance', 'سرپرست — حاضری', 'سرپرست — حاضري'),
    why: t(
      'This portal page lets the signed-in person see or send only their own guardian attendance records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق سرپرست — حاضری خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل سرپرست — حاضري ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/guardian', '/dashboard'],
    who: t('The guardian of linked children.', 'سرپرست فرزندان وصل.', 'د تړلو ماشومانو سرپرست.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Guardian Attendance. The working area shows Child, Class / program, Status, Attendance, Avg grade, Outstanding. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ سرپرست — حاضری را نام می‌برد. بخش کاری Child, Class / program, Status, Attendance, Avg grade, Outstanding را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک سرپرست — حاضري نوموي. کاري برخه Child, Class / program, Status, Attendance, Avg grade, Outstanding ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/guardian/children',
    section: portal,
    title: t('Guardian Children', 'سرپرست — فرزندان', 'سرپرست — ماشومان'),
    why: t(
      'This portal page lets the signed-in person see or send only their own guardian children records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق سرپرست — فرزندان خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل سرپرست — ماشومان ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/guardian', '/dashboard'],
    who: t('The guardian of linked children.', 'سرپرست فرزندان وصل.', 'د تړلو ماشومانو سرپرست.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Guardian Children. The working area shows Child, Class / program, Status, Attendance, Avg grade, Outstanding. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ سرپرست — فرزندان را نام می‌برد. بخش کاری Child, Class / program, Status, Attendance, Avg grade, Outstanding را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک سرپرست — ماشومان نوموي. کاري برخه Child, Class / program, Status, Attendance, Avg grade, Outstanding ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/guardian/finance',
    section: portal,
    title: t('Guardian Finance', 'سرپرست — مالی', 'سرپرست — مالي'),
    why: t(
      'This portal page lets the signed-in person see or send only their own guardian finance records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق سرپرست — مالی خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل سرپرست — مالي ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/guardian', '/dashboard'],
    who: t('The guardian of linked children.', 'سرپرست فرزندان وصل.', 'د تړلو ماشومانو سرپرست.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Guardian Finance. The working area shows Child, Class / program, Status, Attendance, Avg grade, Outstanding. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ سرپرست — مالی را نام می‌برد. بخش کاری Child, Class / program, Status, Attendance, Avg grade, Outstanding را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک سرپرست — مالي نوموي. کاري برخه Child, Class / program, Status, Attendance, Avg grade, Outstanding ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/guardian/profile',
    section: portal,
    title: t('Guardian Profile', 'سرپرست — پروفایل', 'سرپرست — پروفایل'),
    why: t(
      'This portal page lets the signed-in person see or send only their own guardian profile records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق سرپرست — پروفایل خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل سرپرست — پروفایل ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/guardian', '/dashboard'],
    who: t('The guardian of linked children.', 'سرپرست فرزندان وصل.', 'د تړلو ماشومانو سرپرست.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Guardian Profile. The working area shows Child, Class / program, Status, Attendance, Avg grade, Outstanding. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ سرپرست — پروفایل را نام می‌برد. بخش کاری Child, Class / program, Status, Attendance, Avg grade, Outstanding را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک سرپرست — پروفایل نوموي. کاري برخه Child, Class / program, Status, Attendance, Avg grade, Outstanding ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/guardian/results',
    section: portal,
    title: t('Guardian Results', 'سرپرست — نتایج', 'سرپرست — پایلې'),
    why: t(
      'This portal page lets the signed-in person see or send only their own guardian results records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق سرپرست — نتایج خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل سرپرست — پایلې ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/guardian', '/dashboard'],
    who: t('The guardian of linked children.', 'سرپرست فرزندان وصل.', 'د تړلو ماشومانو سرپرست.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Guardian Results. The working area shows Child, Class / program, Status, Attendance, Avg grade, Outstanding. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ سرپرست — نتایج را نام می‌برد. بخش کاری Child, Class / program, Status, Attendance, Avg grade, Outstanding را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک سرپرست — پایلې نوموي. کاري برخه Child, Class / program, Status, Attendance, Avg grade, Outstanding ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/leave/approvals',
    section: portal,
    title: t('Leave Approvals', 'رخصتی — تأییدها', 'رخصتي — تاییدونه'),
    why: t(
      'This portal page lets the signed-in person see or send only their own leave approvals records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق رخصتی — تأییدها خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل رخصتي — تاییدونه ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/leave', '/dashboard'],
    who: t('Staff using the leave portal, and approvers when this is an approval page.', 'کارمند پورتال رخصتی، و تأییدکنندگان وقتی این صفحه تأیید است.', 'د رخصتۍ پورټل کارکوونکی، او تاییدوونکي کله چې دا د تایید پاڼه وي.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Leave Approvals. The working area shows Period, Type, Status, Submitted, Reason, Reviewed. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ رخصتی — تأییدها را نام می‌برد. بخش کاری Period, Type, Status, Submitted, Reason, Reviewed را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک رخصتي — تاییدونه نوموي. کاري برخه Period, Type, Status, Submitted, Reason, Reviewed ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/leave/holidays',
    section: portal,
    title: t('Leave Holidays', 'رخصتی — رخصتی‌های رسمی', 'رخصتي — رخصتۍ'),
    why: t(
      'This portal page lets the signed-in person see or send only their own leave holidays records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق رخصتی — رخصتی‌های رسمی خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل رخصتي — رخصتۍ ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/leave', '/dashboard'],
    who: t('Staff using the leave portal, and approvers when this is an approval page.', 'کارمند پورتال رخصتی، و تأییدکنندگان وقتی این صفحه تأیید است.', 'د رخصتۍ پورټل کارکوونکی، او تاییدوونکي کله چې دا د تایید پاڼه وي.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Leave Holidays. The working area shows Period, Type, Status, Submitted, Reason, Reviewed. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ رخصتی — رخصتی‌های رسمی را نام می‌برد. بخش کاری Period, Type, Status, Submitted, Reason, Reviewed را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک رخصتي — رخصتۍ نوموي. کاري برخه Period, Type, Status, Submitted, Reason, Reviewed ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/leave/requests',
    section: portal,
    title: t('Leave Requests', 'رخصتی — درخواست‌ها', 'رخصتي — غوښتنې'),
    why: t(
      'This portal page lets the signed-in person see or send only their own leave requests records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق رخصتی — درخواست‌ها خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل رخصتي — غوښتنې ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/leave', '/dashboard'],
    who: t('Staff using the leave portal, and approvers when this is an approval page.', 'کارمند پورتال رخصتی، و تأییدکنندگان وقتی این صفحه تأیید است.', 'د رخصتۍ پورټل کارکوونکی، او تاییدوونکي کله چې دا د تایید پاڼه وي.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Leave Requests. The working area shows Period, Type, Status, Submitted, Reason, Reviewed. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ رخصتی — درخواست‌ها را نام می‌برد. بخش کاری Period, Type, Status, Submitted, Reason, Reviewed را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک رخصتي — غوښتنې نوموي. کاري برخه Period, Type, Status, Submitted, Reason, Reviewed ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/leave/settings',
    section: portal,
    title: t('Leave Settings', 'رخصتی — تنظیمات', 'رخصتي — ترتیبات'),
    why: t(
      'This portal page lets the signed-in person see or send only their own leave settings records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق رخصتی — تنظیمات خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل رخصتي — ترتیبات ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/leave', '/dashboard'],
    who: t('Staff using the leave portal, and approvers when this is an approval page.', 'کارمند پورتال رخصتی، و تأییدکنندگان وقتی این صفحه تأیید است.', 'د رخصتۍ پورټل کارکوونکی، او تاییدوونکي کله چې دا د تایید پاڼه وي.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Leave Settings. The working area shows Leave Portal Settings, Notice board, New announcement, Settings, Appearance, Language. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ رخصتی — تنظیمات را نام می‌برد. بخش کاری Leave Portal Settings, Notice board, New announcement, Settings, Appearance, Language را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک رخصتي — ترتیبات نوموي. کاري برخه Leave Portal Settings, Notice board, New announcement, Settings, Appearance, Language ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/academics',
    section: portal,
    title: t('Student Academics', 'شاگرد — تعلیمی', 'زده‌کوونکی — تعلیمي'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student academics records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — تعلیمی خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — تعلیمي ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Academics. The working area shows Date, Status, Check in, Check out, Late (min), Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — تعلیمی را نام می‌برد. بخش کاری Date, Status, Check in, Check out, Late (min), Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — تعلیمي نوموي. کاري برخه Date, Status, Check in, Check out, Late (min), Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/announcements',
    section: portal,
    title: t('Student Announcements', 'شاگرد — اعلانات', 'زده‌کوونکی — اعلانونه'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student announcements records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — اعلانات خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — اعلانونه ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Announcements. The working area shows Announcements, Announcements, Notice board, New announcement, Settings, Appearance. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — اعلانات را نام می‌برد. بخش کاری Announcements, Announcements, Notice board, New announcement, Settings, Appearance را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — اعلانونه نوموي. کاري برخه Announcements, Announcements, Notice board, New announcement, Settings, Appearance ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/assignments',
    section: portal,
    title: t('Student Assignments', 'شاگرد — تکالیف', 'زده‌کوونکی — دندې'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student assignments records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — تکالیف خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — دندې ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Assignments. The working area shows Date, Status, Check in, Check out, Late (min), Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — تکالیف را نام می‌برد. بخش کاری Date, Status, Check in, Check out, Late (min), Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — دندې نوموي. کاري برخه Date, Status, Check in, Check out, Late (min), Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/assistant',
    section: portal,
    title: t('Student Assistant', 'شاگرد — دستیار', 'زده‌کوونکی — مرستندوی'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student assistant records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — دستیار خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — مرستندوی ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Assistant. The working area shows the records that belong to this person. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — دستیار را نام می‌برد. بخش کاری the records that belong to this person را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — مرستندوی نوموي. کاري برخه the records that belong to this person ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/attendance',
    section: portal,
    title: t('Student Attendance', 'شاگرد — حاضری', 'زده‌کوونکی — حاضري'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student attendance records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — حاضری خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — حاضري ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Attendance. The working area shows Date, Status, Check in, Check out, Late (min), Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — حاضری را نام می‌برد. بخش کاری Date, Status, Check in, Check out, Late (min), Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — حاضري نوموي. کاري برخه Date, Status, Check in, Check out, Late (min), Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/calendar',
    section: portal,
    title: t('Student Calendar', 'شاگرد — تقویم', 'زده‌کوونکی — جنتري'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student calendar records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — تقویم خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — جنتري ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Calendar. The working area shows Assignment, Submitted, Due, Status, Marks, Teacher feedback. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — تقویم را نام می‌برد. بخش کاری Assignment, Submitted, Due, Status, Marks, Teacher feedback را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — جنتري نوموي. کاري برخه Assignment, Submitted, Due, Status, Marks, Teacher feedback ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/certificates',
    section: portal,
    title: t('Student Certificates', 'شاگرد — اسناد فراغت', 'زده‌کوونکی — سندونه'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student certificates records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — اسناد فراغت خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — سندونه ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Certificates. The working area shows Date, Status, Check in, Check out, Late (min), Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — اسناد فراغت را نام می‌برد. بخش کاری Date, Status, Check in, Check out, Late (min), Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — سندونه نوموي. کاري برخه Date, Status, Check in, Check out, Late (min), Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/documents',
    section: portal,
    title: t('Student Documents', 'شاگرد — اسناد', 'زده‌کوونکی — اسناد'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student documents records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — اسناد خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — اسناد ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Documents. The working area shows Date, Status, Check in, Check out, Late (min), Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — اسناد را نام می‌برد. بخش کاری Date, Status, Check in, Check out, Late (min), Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — اسناد نوموي. کاري برخه Date, Status, Check in, Check out, Late (min), Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/enrollment',
    section: portal,
    title: t('Student Enrollment', 'شاگرد — ثبت‌نام', 'زده‌کوونکی — نوم‌لیکنه'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student enrollment records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — ثبت‌نام خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — نوم‌لیکنه ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Enrollment. The working area shows Date, Status, Check in, Check out, Late (min), Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — ثبت‌نام را نام می‌برد. بخش کاری Date, Status, Check in, Check out, Late (min), Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — نوم‌لیکنه نوموي. کاري برخه Date, Status, Check in, Check out, Late (min), Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/exams',
    section: portal,
    title: t('Student Exams', 'شاگرد — امتحانات', 'زده‌کوونکی — ازموینې'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student exams records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — امتحانات خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — ازموینې ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Exams. The working area shows Date, Status, Check in, Check out, Late (min), Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — امتحانات را نام می‌برد. بخش کاری Date, Status, Check in, Check out, Late (min), Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — ازموینې نوموي. کاري برخه Date, Status, Check in, Check out, Late (min), Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/fee-structure',
    section: portal,
    title: t('Student Fee Structure', 'شاگرد — ساختار فیس', 'زده‌کوونکی — د فیس جوړښت'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student fee structure records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — ساختار فیس خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — د فیس جوړښت ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Fee Structure. The working area shows Assignment, Submitted, Due, Status, Marks, Teacher feedback. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — ساختار فیس را نام می‌برد. بخش کاری Assignment, Submitted, Due, Status, Marks, Teacher feedback را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — د فیس جوړښت نوموي. کاري برخه Assignment, Submitted, Due, Status, Marks, Teacher feedback ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/feedback',
    section: portal,
    title: t('Student Feedback', 'شاگرد — بازخورد', 'زده‌کوونکی — فیډبیک'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student feedback records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — بازخورد خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — فیډبیک ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Feedback. The working area shows Leave period, Type, Reason, Status, Approved, Office note. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — بازخورد را نام می‌برد. بخش کاری Leave period, Type, Reason, Status, Approved, Office note را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — فیډبیک نوموي. کاري برخه Leave period, Type, Reason, Status, Approved, Office note ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/finance',
    section: portal,
    title: t('Student Finance', 'شاگرد — مالی', 'زده‌کوونکی — مالي'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student finance records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — مالی خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — مالي ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Finance. The working area shows Date, Status, Check in, Check out, Late (min), Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — مالی را نام می‌برد. بخش کاری Date, Status, Check in, Check out, Late (min), Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — مالي نوموي. کاري برخه Date, Status, Check in, Check out, Late (min), Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/invoices',
    section: portal,
    title: t('Student Invoices', 'شاگرد — بل‌ها', 'زده‌کوونکی — بلونه'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student invoices records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — بل‌ها خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — بلونه ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Invoices. The working area shows Assignment, Submitted, Due, Status, Marks, Teacher feedback. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — بل‌ها را نام می‌برد. بخش کاری Assignment, Submitted, Due, Status, Marks, Teacher feedback را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — بلونه نوموي. کاري برخه Assignment, Submitted, Due, Status, Marks, Teacher feedback ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/leaves',
    section: portal,
    title: t('Student Leaves', 'شاگرد — رخصتی', 'زده‌کوونکی — رخصتي'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student leaves records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — رخصتی خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — رخصتي ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Leaves. The working area shows Leave period, Type, Reason, Status, Approved, Office note. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — رخصتی را نام می‌برد. بخش کاری Leave period, Type, Reason, Status, Approved, Office note را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — رخصتي نوموي. کاري برخه Leave period, Type, Reason, Status, Approved, Office note ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/library',
    section: portal,
    title: t('Student Library', 'شاگرد — کتابخانه', 'زده‌کوونکی — کتابتون'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student library records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — کتابخانه خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — کتابتون ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Library. The working area shows Leave period, Type, Reason, Status, Approved, Office note. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — کتابخانه را نام می‌برد. بخش کاری Leave period, Type, Reason, Status, Approved, Office note را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — کتابتون نوموي. کاري برخه Leave period, Type, Reason, Status, Approved, Office note ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/materials',
    section: portal,
    title: t('Student Materials', 'شاگرد — مواد درسی', 'زده‌کوونکی — درسي توکي'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student materials records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — مواد درسی خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — درسي توکي ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Materials. The working area shows Assignment, Submitted, Due, Status, Marks, Teacher feedback. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — مواد درسی را نام می‌برد. بخش کاری Assignment, Submitted, Due, Status, Marks, Teacher feedback را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — درسي توکي نوموي. کاري برخه Assignment, Submitted, Due, Status, Marks, Teacher feedback ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/placement-tests',
    section: portal,
    title: t('Student Placement Tests', 'شاگرد — آزمون تعیین سطح', 'زده‌کوونکی — د کچې ازموینې'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student placement tests records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — آزمون تعیین سطح خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — د کچې ازموینې ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Placement Tests. The working area shows Leave period, Type, Reason, Status, Approved, Office note. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — آزمون تعیین سطح را نام می‌برد. بخش کاری Leave period, Type, Reason, Status, Approved, Office note را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — د کچې ازموینې نوموي. کاري برخه Leave period, Type, Reason, Status, Approved, Office note ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/profile',
    section: portal,
    title: t('Student Profile', 'شاگرد — پروفایل', 'زده‌کوونکی — پروفایل'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student profile records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — پروفایل خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — پروفایل ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Profile. The working area shows Date, Status, Check in, Check out, Late (min), Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — پروفایل را نام می‌برد. بخش کاری Date, Status, Check in, Check out, Late (min), Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — پروفایل نوموي. کاري برخه Date, Status, Check in, Check out, Late (min), Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/progress',
    section: portal,
    title: t('Student Progress', 'شاگرد — پیشرفت', 'زده‌کوونکی — پرمختګ'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student progress records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — پیشرفت خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — پرمختګ ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Progress. The working area shows Leave period, Type, Reason, Status, Approved, Office note. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — پیشرفت را نام می‌برد. بخش کاری Leave period, Type, Reason, Status, Approved, Office note را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — پرمختګ نوموي. کاري برخه Leave period, Type, Reason, Status, Approved, Office note ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/results',
    section: portal,
    title: t('Student Results', 'شاگرد — نتایج', 'زده‌کوونکی — پایلې'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student results records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — نتایج خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — پایلې ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Results. The working area shows Assignment, Submitted, Due, Status, Marks, Teacher feedback. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — نتایج را نام می‌برد. بخش کاری Assignment, Submitted, Due, Status, Marks, Teacher feedback را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — پایلې نوموي. کاري برخه Assignment, Submitted, Due, Status, Marks, Teacher feedback ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/settings',
    section: portal,
    title: t('Student Settings', 'شاگرد — تنظیمات', 'زده‌کوونکی — ترتیبات'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student settings records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — تنظیمات خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — ترتیبات ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Settings. The working area shows Settings, Notice board, New announcement, Settings, Appearance, Language. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — تنظیمات را نام می‌برد. بخش کاری Settings, Notice board, New announcement, Settings, Appearance, Language را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — ترتیبات نوموي. کاري برخه Settings, Notice board, New announcement, Settings, Appearance, Language ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/submissions',
    section: portal,
    title: t('Student Submissions', 'شاگرد — تحویل تکلیف', 'زده‌کوونکی — سپارنې'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student submissions records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — تحویل تکلیف خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — سپارنې ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Submissions. The working area shows Assignment, Submitted, Due, Status, Marks, Teacher feedback. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — تحویل تکلیف را نام می‌برد. بخش کاری Assignment, Submitted, Due, Status, Marks, Teacher feedback را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — سپارنې نوموي. کاري برخه Assignment, Submitted, Due, Status, Marks, Teacher feedback ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/support',
    section: portal,
    title: t('Student Support', 'شاگرد — پشتیبانی', 'زده‌کوونکی — ملاتړ'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student support records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — پشتیبانی خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — ملاتړ ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Support. The working area shows Assignment, Submitted, Due, Status, Marks, Teacher feedback. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — پشتیبانی را نام می‌برد. بخش کاری Assignment, Submitted, Due, Status, Marks, Teacher feedback را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — ملاتړ نوموي. کاري برخه Assignment, Submitted, Due, Status, Marks, Teacher feedback ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/timetable',
    section: portal,
    title: t('Student Timetable', 'شاگرد — تقسیم اوقات', 'زده‌کوونکی — مهالویش'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student timetable records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — تقسیم اوقات خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — مهالویش ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Timetable. The working area shows Date, Status, Check in, Check out, Late (min), Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — تقسیم اوقات را نام می‌برد. بخش کاری Date, Status, Check in, Check out, Late (min), Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — مهالویش نوموي. کاري برخه Date, Status, Check in, Check out, Late (min), Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/student/transcript',
    section: portal,
    title: t('Student Transcript', 'شاگرد — کارنامه', 'زده‌کوونکی — کارنامه'),
    why: t(
      'This portal page lets the signed-in person see or send only their own student transcript records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق شاگرد — کارنامه خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل زده‌کوونکی — کارنامه ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/student', '/dashboard'],
    who: t('The signed-in student.', 'شاگرد واردشده.', 'ننوتلی زده‌کوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Student Transcript. The working area shows Assignment, Submitted, Due, Status, Marks, Teacher feedback. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ شاگرد — کارنامه را نام می‌برد. بخش کاری Assignment, Submitted, Due, Status, Marks, Teacher feedback را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک زده‌کوونکی — کارنامه نوموي. کاري برخه Assignment, Submitted, Due, Status, Marks, Teacher feedback ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/teacher/announcements',
    section: portal,
    title: t('Teacher Announcements', 'استاد — اعلانات', 'ښوونکی — اعلانونه'),
    why: t(
      'This portal page lets the signed-in person see or send only their own teacher announcements records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق استاد — اعلانات خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل ښوونکی — اعلانونه ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/teacher', '/dashboard'],
    who: t('The signed-in teacher.', 'استاد واردشده.', 'ننوتلی ښوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Teacher Announcements. The working area shows Announcements, Announcements, Notice board, New announcement, Settings, Appearance. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ استاد — اعلانات را نام می‌برد. بخش کاری Announcements, Announcements, Notice board, New announcement, Settings, Appearance را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک ښوونکی — اعلانونه نوموي. کاري برخه Announcements, Announcements, Notice board, New announcement, Settings, Appearance ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/teacher/assignments',
    section: portal,
    title: t('Teacher Assignments', 'استاد — تکالیف', 'ښوونکی — دندې'),
    why: t(
      'This portal page lets the signed-in person see or send only their own teacher assignments records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق استاد — تکالیف خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل ښوونکی — دندې ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/teacher', '/dashboard'],
    who: t('The signed-in teacher.', 'استاد واردشده.', 'ننوتلی ښوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Teacher Assignments. The working area shows Student, Class, Attendance, Average grade, Status, Assignment. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ استاد — تکالیف را نام می‌برد. بخش کاری Student, Class, Attendance, Average grade, Status, Assignment را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک ښوونکی — دندې نوموي. کاري برخه Student, Class, Attendance, Average grade, Status, Assignment ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/teacher/attendance',
    section: portal,
    title: t('Teacher Attendance', 'استاد — حاضری', 'ښوونکی — حاضري'),
    why: t(
      'This portal page lets the signed-in person see or send only their own teacher attendance records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق استاد — حاضری خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل ښوونکی — حاضري ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/teacher', '/dashboard'],
    who: t('The signed-in teacher.', 'استاد واردشده.', 'ننوتلی ښوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Teacher Attendance. The working area shows Student, Class, Attendance, Average grade, Status, Assignment. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ استاد — حاضری را نام می‌برد. بخش کاری Student, Class, Attendance, Average grade, Status, Assignment را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک ښوونکی — حاضري نوموي. کاري برخه Student, Class, Attendance, Average grade, Status, Assignment ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/teacher/attendance-history',
    section: portal,
    title: t('Teacher Attendance History', 'استاد — تاریخچه حاضری', 'ښوونکی — د حاضرۍ تاریخچه'),
    why: t(
      'This portal page lets the signed-in person see or send only their own teacher attendance history records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق استاد — تاریخچه حاضری خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل ښوونکی — د حاضرۍ تاریخچه ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/teacher', '/dashboard'],
    who: t('The signed-in teacher.', 'استاد واردشده.', 'ننوتلی ښوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Teacher Attendance History. The working area shows Date, Student, Class, Status, Late minutes, Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ استاد — تاریخچه حاضری را نام می‌برد. بخش کاری Date, Student, Class, Status, Late minutes, Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک ښوونکی — د حاضرۍ تاریخچه نوموي. کاري برخه Date, Student, Class, Status, Late minutes, Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/teacher/attendance-reports',
    section: portal,
    title: t('Teacher Attendance Reports', 'استاد — گزارش حاضری', 'ښوونکی — د حاضرۍ راپورونه'),
    why: t(
      'This portal page lets the signed-in person see or send only their own teacher attendance reports records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق استاد — گزارش حاضری خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل ښوونکی — د حاضرۍ راپورونه ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/teacher', '/dashboard'],
    who: t('The signed-in teacher.', 'استاد واردشده.', 'ننوتلی ښوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Teacher Attendance Reports. The working area shows Date, Student, Class, Status, Late minutes, Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ استاد — گزارش حاضری را نام می‌برد. بخش کاری Date, Student, Class, Status, Late minutes, Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک ښوونکی — د حاضرۍ راپورونه نوموي. کاري برخه Date, Student, Class, Status, Late minutes, Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/teacher/classes',
    section: portal,
    title: t('Teacher Classes', 'استاد — صنوف', 'ښوونکی — ټولګي'),
    why: t(
      'This portal page lets the signed-in person see or send only their own teacher classes records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق استاد — صنوف خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل ښوونکی — ټولګي ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/teacher', '/dashboard'],
    who: t('The signed-in teacher.', 'استاد واردشده.', 'ننوتلی ښوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Teacher Classes. The working area shows Student, Class, Attendance, Average grade, Status, Assignment. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ استاد — صنوف را نام می‌برد. بخش کاری Student, Class, Attendance, Average grade, Status, Assignment را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک ښوونکی — ټولګي نوموي. کاري برخه Student, Class, Attendance, Average grade, Status, Assignment ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/teacher/exams',
    section: portal,
    title: t('Teacher Exams', 'استاد — امتحانات', 'ښوونکی — ازموینې'),
    why: t(
      'This portal page lets the signed-in person see or send only their own teacher exams records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق استاد — امتحانات خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل ښوونکی — ازموینې ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/teacher', '/dashboard'],
    who: t('The signed-in teacher.', 'استاد واردشده.', 'ننوتلی ښوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Teacher Exams. The working area shows Student, Class, Attendance, Average grade, Status, Assignment. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ استاد — امتحانات را نام می‌برد. بخش کاری Student, Class, Attendance, Average grade, Status, Assignment را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک ښوونکی — ازموینې نوموي. کاري برخه Student, Class, Attendance, Average grade, Status, Assignment ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/teacher/grades',
    section: portal,
    title: t('Teacher Grades', 'استاد — نمرات', 'ښوونکی — نمرې'),
    why: t(
      'This portal page lets the signed-in person see or send only their own teacher grades records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق استاد — نمرات خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل ښوونکی — نمرې ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/teacher', '/dashboard'],
    who: t('The signed-in teacher.', 'استاد واردشده.', 'ننوتلی ښوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Teacher Grades. The working area shows Date, Student, Class, Status, Late minutes, Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ استاد — نمرات را نام می‌برد. بخش کاری Date, Student, Class, Status, Late minutes, Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک ښوونکی — نمرې نوموي. کاري برخه Date, Student, Class, Status, Late minutes, Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/teacher/leaves',
    section: portal,
    title: t('Teacher Leaves', 'استاد — رخصتی', 'ښوونکی — رخصتي'),
    why: t(
      'This portal page lets the signed-in person see or send only their own teacher leaves records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق استاد — رخصتی خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل ښوونکی — رخصتي ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/teacher', '/dashboard'],
    who: t('The signed-in teacher.', 'استاد واردشده.', 'ننوتلی ښوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Teacher Leaves. The working area shows Class, Students, Weekly slots, Assignments, Exams, Attendance. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ استاد — رخصتی را نام می‌برد. بخش کاری Class, Students, Weekly slots, Assignments, Exams, Attendance را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک ښوونکی — رخصتي نوموي. کاري برخه Class, Students, Weekly slots, Assignments, Exams, Attendance ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/teacher/materials',
    section: portal,
    title: t('Teacher Materials', 'استاد — مواد درسی', 'ښوونکی — درسي توکي'),
    why: t(
      'This portal page lets the signed-in person see or send only their own teacher materials records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق استاد — مواد درسی خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل ښوونکی — درسي توکي ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/teacher', '/dashboard'],
    who: t('The signed-in teacher.', 'استاد واردشده.', 'ننوتلی ښوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Teacher Materials. The working area shows Student, Class, Attendance, Average grade, Status, Assignment. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ استاد — مواد درسی را نام می‌برد. بخش کاری Student, Class, Attendance, Average grade, Status, Assignment را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک ښوونکی — درسي توکي نوموي. کاري برخه Student, Class, Attendance, Average grade, Status, Assignment ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/teacher/profile',
    section: portal,
    title: t('Teacher Profile', 'استاد — پروفایل', 'ښوونکی — پروفایل'),
    why: t(
      'This portal page lets the signed-in person see or send only their own teacher profile records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق استاد — پروفایل خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل ښوونکی — پروفایل ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/teacher', '/dashboard'],
    who: t('The signed-in teacher.', 'استاد واردشده.', 'ننوتلی ښوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Teacher Profile. The working area shows Student, Class, Attendance, Average grade, Status, Assignment. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ استاد — پروفایل را نام می‌برد. بخش کاری Student, Class, Attendance, Average grade, Status, Assignment را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک ښوونکی — پروفایل نوموي. کاري برخه Student, Class, Attendance, Average grade, Status, Assignment ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/teacher/reports',
    section: portal,
    title: t('Teacher Reports', 'استاد — گزارشات', 'ښوونکی — راپورونه'),
    why: t(
      'This portal page lets the signed-in person see or send only their own teacher reports records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق استاد — گزارشات خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل ښوونکی — راپورونه ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/teacher', '/dashboard'],
    who: t('The signed-in teacher.', 'استاد واردشده.', 'ننوتلی ښوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Teacher Reports. The working area shows Student, Class, Attendance, Average grade, Status, Assignment. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ استاد — گزارشات را نام می‌برد. بخش کاری Student, Class, Attendance, Average grade, Status, Assignment را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک ښوونکی — راپورونه نوموي. کاري برخه Student, Class, Attendance, Average grade, Status, Assignment ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/teacher/results',
    section: portal,
    title: t('Teacher Results', 'استاد — نتایج', 'ښوونکی — پایلې'),
    why: t(
      'This portal page lets the signed-in person see or send only their own teacher results records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق استاد — نتایج خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل ښوونکی — پایلې ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/teacher', '/dashboard'],
    who: t('The signed-in teacher.', 'استاد واردشده.', 'ننوتلی ښوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Teacher Results. The working area shows Date, Student, Class, Status, Late minutes, Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ استاد — نتایج را نام می‌برد. بخش کاری Date, Student, Class, Status, Late minutes, Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک ښوونکی — پایلې نوموي. کاري برخه Date, Student, Class, Status, Late minutes, Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/teacher/schedule',
    section: portal,
    title: t('Teacher Schedule', 'استاد — برنامه', 'ښوونکی — مهالویش'),
    why: t(
      'This portal page lets the signed-in person see or send only their own teacher schedule records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق استاد — برنامه خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل ښوونکی — مهالویش ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/teacher', '/dashboard'],
    who: t('The signed-in teacher.', 'استاد واردشده.', 'ننوتلی ښوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Teacher Schedule. The working area shows Student, Class, Attendance, Average grade, Status, Assignment. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ استاد — برنامه را نام می‌برد. بخش کاری Student, Class, Attendance, Average grade, Status, Assignment را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک ښوونکی — مهالویش نوموي. کاري برخه Student, Class, Attendance, Average grade, Status, Assignment ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/teacher/settings',
    section: portal,
    title: t('Teacher Settings', 'استاد — تنظیمات', 'ښوونکی — ترتیبات'),
    why: t(
      'This portal page lets the signed-in person see or send only their own teacher settings records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق استاد — تنظیمات خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل ښوونکی — ترتیبات ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/teacher', '/dashboard'],
    who: t('The signed-in teacher.', 'استاد واردشده.', 'ننوتلی ښوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Teacher Settings. The working area shows Settings, Notice board, New announcement, Settings, Appearance, Language. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ استاد — تنظیمات را نام می‌برد. بخش کاری Settings, Notice board, New announcement, Settings, Appearance, Language را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک ښوونکی — ترتیبات نوموي. کاري برخه Settings, Notice board, New announcement, Settings, Appearance, Language ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/teacher/students',
    section: portal,
    title: t('Teacher Students', 'استاد — شاگردان', 'ښوونکی — زده‌کوونکي'),
    why: t(
      'This portal page lets the signed-in person see or send only their own teacher students records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق استاد — شاگردان خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل ښوونکی — زده‌کوونکي ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/teacher', '/dashboard'],
    who: t('The signed-in teacher.', 'استاد واردشده.', 'ننوتلی ښوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Teacher Students. The working area shows Student, Class, Attendance, Average grade, Status, Assignment. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ استاد — شاگردان را نام می‌برد. بخش کاری Student, Class, Attendance, Average grade, Status, Assignment را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک ښوونکی — زده‌کوونکي نوموي. کاري برخه Student, Class, Attendance, Average grade, Status, Assignment ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/teacher/subjects',
    section: portal,
    title: t('Teacher Subjects', 'استاد — مضامین', 'ښوونکی — مضمونونه'),
    why: t(
      'This portal page lets the signed-in person see or send only their own teacher subjects records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق استاد — مضامین خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل ښوونکی — مضمونونه ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/teacher', '/dashboard'],
    who: t('The signed-in teacher.', 'استاد واردشده.', 'ننوتلی ښوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Teacher Subjects. The working area shows Date, Student, Class, Status, Late minutes, Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ استاد — مضامین را نام می‌برد. بخش کاری Date, Student, Class, Status, Late minutes, Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک ښوونکی — مضمونونه نوموي. کاري برخه Date, Student, Class, Status, Late minutes, Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/teacher/submissions',
    section: portal,
    title: t('Teacher Submissions', 'استاد — تحویل تکلیف', 'ښوونکی — سپارنې'),
    why: t(
      'This portal page lets the signed-in person see or send only their own teacher submissions records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق استاد — تحویل تکلیف خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل ښوونکی — سپارنې ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/teacher', '/dashboard'],
    who: t('The signed-in teacher.', 'استاد واردشده.', 'ننوتلی ښوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Teacher Submissions. The working area shows Date, Student, Class, Status, Late minutes, Remarks. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ استاد — تحویل تکلیف را نام می‌برد. بخش کاری Date, Student, Class, Status, Late minutes, Remarks را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک ښوونکی — سپارنې نوموي. کاري برخه Date, Student, Class, Status, Late minutes, Remarks ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
  {
    href: '/teacher/workload',
    section: portal,
    title: t('Teacher Workload', 'استاد — حجم کار', 'ښوونکی — کاري حجم'),
    why: t(
      'This portal page lets the signed-in person see or send only their own teacher workload records. Staff still keep the official source in the dashboard.',
      'این صفحه پورتال به شخص واردشده اجازه می‌دهد فقط سوابق استاد — حجم کار خود را ببیند یا بفرستد. کارمند همچنان منبع رسمی را در داشبورد نگه می‌دارد.',
      'دا د پورټل پاڼه ننوتلي کس ته اجازه ورکوي چې یوازې خپل ښوونکی — کاري حجم ریکارډونه وویني یا ولېږي. کارکوونکي لا هم رسمي سرچینه په ډشبورډ کې ساتي.'
    ),
    how: t(
      'Sign in with the portal account, open this page from the portal menu, read the cards and list, and send a request only if the page offers it. If something is missing, staff must fix the source record.',
      'با حساب پورتال وارد شوید، این صفحه را از منوی پورتال باز کنید، کارت‌ها و فهرست را بخوانید و فقط اگر صفحه اجازه داد درخواست بفرستید. اگر چیزی کم است، کارمند باید سابقه منبع را درست کند.',
      'د پورټل حساب سره ننوځئ، دا پاڼه د پورټل له مینو پرانیزئ، کارتونه او لړلیک ولولئ او یوازې که پاڼه اجازه ورکړي غوښتنه ولېږئ. که څه کم وي، کارکوونکی باید سرچینه ریکارډ سم کړي.'
    ),
    related: ['/teacher', '/dashboard'],
    who: t('The signed-in teacher.', 'استاد واردشده.', 'ننوتلی ښوونکی.'),
    parts: t(
      'This is a portal window, not the staff register. The header names Teacher Workload. The working area shows Class, Students, Weekly slots, Assignments, Exams, Attendance. Read first; only use a request or submit button if it is on the page. Official corrections still happen on the matching dashboard page.',
      'این پنجره پورتال است، دفتر کارمند نیست. سربرگ استاد — حجم کار را نام می‌برد. بخش کاری Class, Students, Weekly slots, Assignments, Exams, Attendance را نشان می‌دهد. اول بخوانید؛ فقط اگر دکمه درخواست یا ارسال روی صفحه بود استفاده کنید. اصلاح رسمی هنوز در صفحه داشبورد مربوط انجام می‌شود.',
      'دا د پورټل کړکۍ ده، د کارکوونکي دفتر نه. سرلیک ښوونکی — کاري حجم نوموي. کاري برخه Class, Students, Weekly slots, Assignments, Exams, Attendance ښيي. لومړی ولولئ؛ یوازې که د غوښتنې یا سپارلو تڼۍ په پاڼه وي وکاروئ. رسمي سمون لا هم په اړوند ډشبورډ پاڼه کې کېږي.'
    ),
    watch: t(
      'If a number looks wrong, do not ask the family to keep a private notebook. Check the staff source page and the portal permission.',
      'اگر عددی نادرست به نظر رسید، از خانواده نخواهید دفترچه خصوصی نگه دارد. صفحه منبع کارمند و مجوز پورتال را بررسی کنید.',
      'که شمېره ناسمه ښکاره شي، له کورنۍ مه غواړئ شخصي کتابچه وساتي. د کارکوونکي سرچینه پاڼه او د پورټل اجازه وګورئ.'
    ),
  },
];
