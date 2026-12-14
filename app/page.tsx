import type { Metadata } from 'next';
import LandingPageClient from '@/components/landing/LandingPageClient';
import JsonLd from '@/components/seo/JsonLd';
import { listPublicBusinesses, listLandingBusinesses } from '@/lib/public-business';
import { listPublicDurations } from '@/lib/public-durations';
import { listPublicPlans } from '@/lib/public-plans';
import { getLandingContent, getPlatformStats } from '@/lib/landing-content';
import { APP_NAME } from '@/lib/branding';
import {
  buildPageMetadata,
  organizationJsonLd,
  websiteJsonLd,
} from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const content = await getLandingContent();
  return buildPageMetadata({
    title: `${content.eyebrow} — ${APP_NAME}`,
    description: content.subtitle,
    path: '/',
    keywords: [
      'Pouyan',
      'EMIS',
      'education management',
      'school management system',
      'student information system',
      'institute software',
    ],
  });
}

export default async function HomePage() {
  const [businesses, allBusinesses, durations, content, stats, plans] = await Promise.all([
    listPublicBusinesses(),
    listLandingBusinesses(),
    listPublicDurations(),
    getLandingContent(),
    getPlatformStats(),
    listPublicPlans(),
  ]);

  return (
    <>
      <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
      <LandingPageClient
        businesses={businesses}
        allBusinesses={allBusinesses}
        durations={durations}
        content={content}
        stats={stats}
        plans={plans}
      />
    </>
  );
}
