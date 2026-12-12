import { cache } from 'react';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { BUSINESS_SELECT, withBusinessMeta, type BusinessRow } from '@/lib/business';
import { isReservedBusinessSlug } from '@/lib/business-url';

export type PublicBusiness = BusinessRow;

async function publicLookupClient() {
  try {
    return createSupabaseAdminClient();
  } catch {
    return createClient();
  }
}

export const getPublicBusinessBySlug = cache(async (slug: string): Promise<PublicBusiness | null> => {
  const clean = slug.trim().toLowerCase();
  if (!clean || isReservedBusinessSlug(clean)) return null;

  const supabase = await publicLookupClient();
  const { data, error } = await supabase
    .from('tenants')
    .select(BUSINESS_SELECT)
    .eq('slug', clean)
    .eq('organization_type', 'central')
    .maybeSingle();

  if (error || !data) return null;
  const row = withBusinessMeta(data as BusinessRow);
  if (row.status !== 'active' || row.is_active === false) return null;
  return row;
});

/** Signed-in preview of an unpublished central business. */
export async function getBusinessBySlugForPreview(slug: string): Promise<PublicBusiness | null> {
  const clean = slug.trim().toLowerCase();
  if (!clean || isReservedBusinessSlug(clean)) return null;

  try {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from('tenants')
      .select(BUSINESS_SELECT)
      .eq('slug', clean)
      .eq('organization_type', 'central')
      .maybeSingle();

    if (error || !data) return null;
    return withBusinessMeta(data as BusinessRow);
  } catch {
    return null;
  }
}

export type PublicBusinessOption = {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  plan: string | null;
  logoUrl: string | null;
};

export async function listPublicBusinesses(): Promise<PublicBusinessOption[]> {
  try {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from('tenants')
      .select('id, name, slug, plan, is_active, organization_type, logo_url, settings')
      .eq('organization_type', 'central')
      .eq('is_active', true)
      .order('name')
      .limit(500);

    if (error || !data) return [];
    return data
      .map((row) => {
        const slug = String(row.slug || '').toLowerCase();
        if (!slug || isReservedBusinessSlug(slug)) return null;
        const settings =
          row.settings && typeof row.settings === 'object'
            ? (row.settings as Record<string, unknown>)
            : null;
        const tagline =
          settings && typeof settings.tagline === 'string' ? settings.tagline : null;
        return {
          id: String(row.id),
          slug,
          name: String(row.name || slug),
          tagline,
          plan: row.plan ? String(row.plan) : null,
          logoUrl: row.logo_url ? String(row.logo_url) : null,
        } satisfies PublicBusinessOption;
      })
      .filter((row): row is PublicBusinessOption => Boolean(row));
  } catch {
    return [];
  }
}

export type LandingBusinessOption = PublicBusinessOption & { published: boolean };

/** Every central business for the public "Our businesses" section, with publish state. */
export async function listLandingBusinesses(): Promise<LandingBusinessOption[]> {
  try {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from('tenants')
      .select('id, name, slug, plan, is_active, organization_type, logo_url, settings')
      .eq('organization_type', 'central')
      .order('name')
      .limit(500);

    if (error || !data) return [];
    return data
      .map((row) => {
        const slug = String(row.slug || '').toLowerCase();
        if (!slug || isReservedBusinessSlug(slug)) return null;
        const settings =
          row.settings && typeof row.settings === 'object'
            ? (row.settings as Record<string, unknown>)
            : null;
        const tagline =
          settings && typeof settings.tagline === 'string' ? settings.tagline : null;
        return {
          id: String(row.id),
          slug,
          name: String(row.name || slug),
          tagline,
          plan: row.plan ? String(row.plan) : null,
          logoUrl: row.logo_url ? String(row.logo_url) : null,
          published: row.is_active !== false,
        } satisfies LandingBusinessOption;
      })
      .filter((row): row is LandingBusinessOption => Boolean(row))
      .sort(
        (a, b) => Number(b.published) - Number(a.published) || a.name.localeCompare(b.name)
      );
  } catch {
    return [];
  }
}

export async function listPublicBusinessSlugs(): Promise<string[]> {
  const businesses = await listPublicBusinesses();
  return businesses.map((item) => item.slug);
}
