import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { loadIdCardPerson, toPublicCardView } from '@/lib/id-card/load-people';
import { parseIdCardToken } from '@/lib/id-card/tokens';

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get('token')?.trim() || '';
  const parsed = parseIdCardToken(token);
  if (!parsed) {
    return NextResponse.json({ valid: false, reason: 'This QR code is not a valid ID card.' }, { status: 400 });
  }

  try {
    const admin = createSupabaseAdminClient();
    const person = await loadIdCardPerson(admin, parsed.sourceTable, parsed.sourceId);
    if (!person) {
      return NextResponse.json({ valid: false, reason: 'No matching card was found.' }, { status: 404 });
    }
    return NextResponse.json(toPublicCardView(person));
  } catch {
    return NextResponse.json({ valid: false, reason: 'Verification is temporarily unavailable.' }, { status: 503 });
  }
}
