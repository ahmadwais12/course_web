import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import {
  SETTINGS_KEY,
  hydrateBusinessPlan,
  isActiveBusinessPlan,
  parseStoredPlans,
} from '@/lib/business-plans';

export type PublicPlan = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  price: number;
  currency: string;
  billing_interval: string;
  duration_months: number | null;
  trial_days: number;
  max_users: number | null;
  max_storage_mb: number | null;
  max_branches: number | null;
  features: string[];
  sort_order: number;
};

function toPublicPlan(row: ReturnType<typeof hydrateBusinessPlan>): PublicPlan {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    price: row.price,
    currency: row.currency,
    billing_interval: row.billing_interval,
    duration_months: row.duration_months,
    trial_days: row.trial_days,
    max_users: row.max_users,
    max_storage_mb: row.max_storage_mb,
    max_branches: row.max_branches,
    features: row.features,
    sort_order: row.sort_order,
  };
}

/** Active billing plans for the public pricing section — real values only. */
export async function listPublicPlans(): Promise<PublicPlan[]> {
  try {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from('business_plans')
      .select(
        'id, name, slug, description, status, is_active, price, currency, billing_interval, duration_months, trial_days, max_users, max_storage_mb, max_branches, features, sort_order'
      )
      .is('deleted_at', null)
      .order('sort_order')
      .limit(20);

    if (error) {
      const { data: setting } = await supabase
        .from('settings')
        .select('value')
        .eq('key', SETTINGS_KEY)
        .is('tenant_id', null)
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      return parseStoredPlans(setting?.value).filter(isActiveBusinessPlan).map(toPublicPlan);
    }

    const rows = (data ?? [])
      .filter((row) => row.is_active !== false)
      .map((row) => hydrateBusinessPlan(row))
      .filter(isActiveBusinessPlan);

    return rows.map(toPublicPlan);
  } catch {
    return [];
  }
}
