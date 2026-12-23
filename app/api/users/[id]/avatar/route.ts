import { NextResponse } from 'next/server';
import { requireStaff } from '@/lib/system-access';
import { newId } from '@/lib/id';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BYTES = 5 * 1024 * 1024;

type Params = { params: Promise<{ id: string }> };

function extFromType(type: string) {
  if (type === 'image/png') return 'png';
  if (type === 'image/webp') return 'webp';
  return 'jpg';
}

export async function POST(request: Request, { params }: Params) {
  try {
    const access = await requireStaff({ manage: true });
    if ('error' in access) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: 'User id required' }, { status: 400 });
    }

    const { data: target, error: targetError } = await access.admin
      .from('users')
      .select('id')
      .eq('id', id)
      .maybeSingle();
    if (targetError) {
      return NextResponse.json({ error: targetError.message }, { status: 500 });
    }
    if (!target) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Image file is required' }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: 'Use a JPG, PNG, or WebP image' }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: 'Image must be 5MB or smaller' }, { status: 400 });
    }

    const path = `avatars/${id}/${Date.now()}-${newId().slice(0, 8)}.${extFromType(file.type)}`;
    const bytes = Buffer.from(await file.arrayBuffer());

    const { error: uploadError } = await access.admin.storage.from('branding').upload(path, bytes, {
      contentType: file.type,
      upsert: true,
    });
    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }

    const { data } = access.admin.storage.from('branding').getPublicUrl(path);

    const { error: updateError } = await access.admin
      .from('users')
      .update({ avatar_url: data.publicUrl })
      .eq('id', id);
    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({ url: data.publicUrl, path });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to upload photo';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const access = await requireStaff({ manage: true });
    if ('error' in access) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: 'User id required' }, { status: 400 });
    }

    const { error } = await access.admin.from('users').update({ avatar_url: null }).eq('id', id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to remove photo';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
