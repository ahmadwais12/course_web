import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

const PROFILE_SELECT = 'id, full_name, email, role, phone, address, avatar_url, is_active';

type ProfileRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  role: string | null;
  phone: string | null;
  address: string | null;
  avatar_url: string | null;
  is_active: boolean | null;
};

function emptyToNull(value: unknown) {
  if (value == null) return null;
  const text = String(value).trim();
  return text ? text : null;
}

function toPayload(profile: ProfileRow) {
  return {
    id: profile.id,
    name: profile.full_name || '',
    email: profile.email || '',
    role: profile.role || 'user',
    phone: profile.phone || '',
    address: profile.address || '',
    avatarUrl: profile.avatar_url || null,
    isActive: profile.is_active !== false,
  };
}

async function loadProfile(userId: string) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from('users')
    .select(PROFILE_SELECT)
    .eq('id', userId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;
  return toPayload(data as unknown as ProfileRow);
}

export async function GET() {
  try {
    const auth = await createClient();
    const {
      data: { user },
    } = await auth.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
    }

    const payload = await loadProfile(user.id);
    if (!payload) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }
    return NextResponse.json(payload);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load profile';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const auth = await createClient();
    const {
      data: { user },
    } = await auth.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
    }

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if ('full_name' in body || 'name' in body) {
      const fullName = String(body.full_name ?? body.name ?? '').trim();
      if (!fullName) {
        return NextResponse.json({ error: 'Name is required' }, { status: 400 });
      }
      updates.full_name = fullName;
    }

    if ('phone' in body) updates.phone = emptyToNull(body.phone);
    if ('address' in body) updates.address = emptyToNull(body.address);

    if (Object.keys(updates).length === 1) {
      return NextResponse.json({ error: 'No profile changes to save' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const { error } = await admin.from('users').update(updates).eq('id', user.id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const payload = await loadProfile(user.id);
    return NextResponse.json(payload);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to save profile';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
