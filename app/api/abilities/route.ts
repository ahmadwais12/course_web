import { NextResponse } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { loadUserAbilities } from '@/lib/abilities-server';
import { ensureIdCardPermissions } from '@/lib/id-card/access';

/** KMS-style GET /abilities — flat permission name strings for the current user */
export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ abilities: [], role: null }, { status: 200 });

    // Service role avoids RLS + huge `.in()` failures that emptied CEO menus.
    let db: SupabaseClient = supabase as unknown as SupabaseClient;
    try {
      db = createSupabaseAdminClient() as unknown as SupabaseClient;
    } catch {
      /* fall back to user client */
    }
    try {
      await ensureIdCardPermissions(db);
    } catch {
      /* sidebar still loads if ID card permission rows cannot be written */
    }

    const { abilities, error, role } = await loadUserAbilities(db, user.id);
    const { data: profile } = await db
      .from('users')
      .select('tenant_id')
      .eq('id', user.id)
      .maybeSingle();
    const tenantId = (profile as { tenant_id?: string | null } | null)?.tenant_id ?? null;
    if (error) {
      return NextResponse.json({ abilities: [], role: role ?? null, tenantId });
    }
    return NextResponse.json({ abilities, role: role ?? null, tenantId });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load abilities';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
