import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';
import { getBusinessBySlugForPreview, getPublicBusinessBySlug } from '@/lib/public-business';
import { publicBusinessPath } from '@/lib/business-url';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ slug: string }>;
  children: React.ReactNode;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const business = await getPublicBusinessBySlug(slug);
  if (business) {
    return buildPageMetadata({
      title: business.name,
      description:
        business.bio ||
        business.tagline ||
        business.description ||
        `${business.name}${business.business_type_name ? ` · ${business.business_type_name}` : ''} on DreamFlow.`,
      path: publicBusinessPath(business.slug),
      image: business.cover_url || business.logo_url || undefined,
      noIndex: false,
    });
  }

  const preview = await getBusinessBySlugForPreview(slug);
  if (preview) {
    return buildPageMetadata({
      title: `${preview.name} (preview)`,
      description:
        preview.tagline ||
        preview.bio ||
        preview.description ||
        `${preview.name} — unpublished business preview on DreamFlow.`,
      path: publicBusinessPath(preview.slug),
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: 'Business not found',
    description: 'This business page does not exist.',
    path: publicBusinessPath(slug),
    noIndex: true,
  });
}

export default function PublicBusinessSeoLayout({ children }: Props) {
  return children;
}
