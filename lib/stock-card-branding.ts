import type { SupabaseClient } from '@supabase/supabase-js';
import { APP_NAME, LOCAL_LOGO } from '@/lib/branding';
import { isPlatformRole } from '@/lib/platform-access';

export type StockCardBrand = {
  name: string;
  logoUrl: string;
  source: 'system' | 'business';
  departmentLabel: string;
};

/** Resolve header brand for printable stock cards. */
export async function resolveStockCardBrand(
  admin: SupabaseClient,
  role: string | null | undefined,
  tenantId: string | null | undefined
): Promise<StockCardBrand> {
  if (isPlatformRole(role)) {
    return {
      name: APP_NAME,
      logoUrl: LOCAL_LOGO.light,
      source: 'system',
      departmentLabel: 'Logistics Department',
    };
  }

  if (tenantId) {
    const { data } = await admin
      .from('businesses')
      .select('name, logo_url')
      .eq('tenant_id', tenantId)
      .is('deleted_at', null)
      .maybeSingle();

    const name = String((data as { name?: string } | null)?.name ?? '').trim();
    const logoUrl = String((data as { logo_url?: string | null } | null)?.logo_url ?? '').trim();
    if (name || logoUrl) {
      return {
        name: name || APP_NAME,
        logoUrl: logoUrl || LOCAL_LOGO.light,
        source: 'business',
        departmentLabel: 'Logistics Department',
      };
    }
  }

  return {
    name: APP_NAME,
    logoUrl: LOCAL_LOGO.light,
    source: 'system',
    departmentLabel: 'Logistics Department',
  };
}
