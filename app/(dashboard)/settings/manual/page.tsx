'use client';

import DocsReader from '@/components/docs/DocsReader';
import { ALL_PAGE_GUIDES, USER_MANUAL_SECTIONS } from '@/lib/docs';

export default function UserManualPage() {
  return (
    <DocsReader
      kind="manual"
      title={{ en: 'User Manual', dr: 'راهنمای کاربر', ps: 'د کارونکي لارښود' }}
      description={{
        en: 'A practical handbook for running Pouyan day to day. Read it in English, Dari, or Pashto, then open any page to see who uses it and what each part of the screen does.',
        dr: 'کتابچه عملی برای اداره روزانه پویان. به انگلیسی، دری یا پشتو بخوانید و بعد هر صفحه را باز کنید تا ببینید چه کسی از آن استفاده می‌کند و هر بخش صفحه چه می‌کند.',
        ps: 'د پویان د ورځني چلولو عملي کتابچه. په انګلیسي، دري یا پښتو یې ولولئ او بیا هره پاڼه پرانیزئ ترڅو وګورئ چې څوک یې کاروي او د پاڼې هره برخه څه کوي.',
      }}
      sections={USER_MANUAL_SECTIONS}
      pages={ALL_PAGE_GUIDES}
    />
  );
}
