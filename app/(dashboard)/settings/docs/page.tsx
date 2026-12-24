'use client';

import DocsReader from '@/components/docs/DocsReader';
import { ALL_PAGE_GUIDES, SYSTEM_DOC_SECTIONS } from '@/lib/docs';

export default function SystemDocsPage() {
  return (
    <DocsReader
      kind="docs"
      title={{ en: 'System Docs', dr: 'اسناد سیستم', ps: 'د سیسټم اسناد' }}
      description={{
        en: 'The full map of Pouyan: why each page exists, how the modules lean on each other, how finance books work, and what every part of every screen is for.',
        dr: 'نقشه کامل پویان: چرا هر صفحه وجود دارد، ماژول‌ها چگونه به هم تکیه می‌کنند، دفاتر مالی چگونه کار می‌کنند و هر بخش هر صفحه برای چیست.',
        ps: 'د پویان بشپړه نقشه: هره پاڼه ولې شته، ماډلونه څنګه یو پر بل تکیه کوي، مالي کتابونه څنګه کار کوي او د هرې پاڼې هره برخه د څه لپاره ده.',
      }}
      sections={SYSTEM_DOC_SECTIONS}
      pages={ALL_PAGE_GUIDES}
    />
  );
}
