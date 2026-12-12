import { NextResponse } from 'next/server';
import { requireBusinessAdmin } from '@/lib/business-access';
import {
  allocateTenantCode,
  BUSINESS_SELECT,
  businessStatusFromRow,
  normalizeTenantPayload,
  optionalTenantColumns,
  slugIsTaken,
  withoutMissingProfileColumns,
  withBusinessMeta,
} from '@/lib/business';
import { isReservedBusinessSlug } from '@/lib/business-url';

export const dynamic = 'force-dynamic';

/** List businesses (central) and/or branches. Default: central only. */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = (searchParams.get('type') || 'central').toLowerCase();
    const parentId = searchParams.get('parent_id');

    const access = await requireBusinessAdmin();
    if ('error' in access) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }
    const supabase = access.admin;
    let query = supabase
      .from('tenants')
      .select(BUSINESS_SELECT)
      .is('deleted_at', null)
      .order('name');

    if (type === 'central') {
      query = query.eq('organization_type', 'central');
    } else if (type === 'branch') {
      query = query.eq('organization_type', 'branch');
      if (parentId) query = query.eq('parent_tenant_id', parentId);
    }

    let { data, error } = await query.limit(500);
    // Soft-delete column may be missing until migration is applied
    if (error && /deleted_at/i.test(error.message)) {
      let fallback = supabase.from('tenants').select(BUSINESS_SELECT).order('name');
      if (type === 'central') fallback = fallback.eq('organization_type', 'central');
      else if (type === 'branch') {
        fallback = fallback.eq('organization_type', 'branch');
        if (parentId) fallback = fallback.eq('parent_tenant_id', parentId);
      }
      const retry = await fallback.limit(500);
      data = retry.data;
      error = retry.error;
    }
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    const rows = data ?? [];

    if (type === 'central' || type === 'all') {
      let branchQuery = supabase
        .from('tenants')
        .select('parent_tenant_id')
        .eq('organization_type', 'branch')
        .is('deleted_at', null);
      let { data: branches, error: branchErr } = await branchQuery;
      if (branchErr && /deleted_at/i.test(branchErr.message)) {
        const retry = await supabase
          .from('tenants')
          .select('parent_tenant_id')
          .eq('organization_type', 'branch');
        branches = retry.data;
      }

      const counts = new Map<string, number>();
      for (const b of branches ?? []) {
        if (!b.parent_tenant_id) continue;
        counts.set(b.parent_tenant_id, (counts.get(b.parent_tenant_id) ?? 0) + 1);
      }

      if (type === 'central') {
        return NextResponse.json(
          rows.map((r) => withBusinessMeta({ ...r, branch_count: counts.get(r.id) ?? 0 }))
        );
      }
    }

    if (type === 'branch' || type === 'all') {
      const parentIds = [
        ...new Set(rows.map((r) => r.parent_tenant_id).filter(Boolean) as string[]),
      ];
      const namesById = new Map<string, string>();
      if (parentIds.length) {
        const { data: parents } = await supabase
          .from('tenants')
          .select('id, name')
          .in('id', parentIds);
        for (const p of parents ?? []) namesById.set(p.id, p.name);
      }
      return NextResponse.json(
        rows.map((r) =>
          withBusinessMeta({
            ...r,
            parent_name: r.parent_tenant_id ? namesById.get(r.parent_tenant_id) ?? null : null,
          })
        )
      );
    }

    return NextResponse.json(rows);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch businesses';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/** Create a business (central) or branch. */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const payload = normalizeTenantPayload(body);

    if (!payload.name || !payload.slug) {
      return NextResponse.json({ error: 'Name and slug are required' }, { status: 400 });
    }

    const { parseOrgAccount, validateOrgAccount, createOrgAccount } = await import(
      '@/lib/business-account'
    );
    const account = parseOrgAccount(body as Record<string, unknown>);
    if (!account) {
      return NextResponse.json(
        {
          error:
            payload.organization_type === 'branch'
              ? 'Branch Admin account is required (email, username, phone, password)'
              : 'Admin account is required (email, username, phone, password)',
        },
        { status: 400 }
      );
    }
    const accountError = validateOrgAccount(account);
    if (accountError) {
      return NextResponse.json({ error: accountError }, { status: 400 });
    }

    if (payload.organization_type === 'central' && isReservedBusinessSlug(payload.slug)) {
      return NextResponse.json(
        { error: 'This slug is reserved. Choose another public URL.' },
        { status: 400 }
      );
    }

    if (payload.organization_type === 'branch' && !payload.parent_tenant_id) {
      return NextResponse.json(
        { error: 'Branches require a parent business (parent_tenant_id)' },
        { status: 400 }
      );
    }

    if (payload.organization_type === 'central') {
      payload.parent_tenant_id = null;
      payload.is_active = false;
      payload.settings = { ...payload.settings, status: 'pending' };
    }

    const access = await requireBusinessAdmin();
    if ('error' in access) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }
    const supabase = access.admin;
    let parentCode: string | null = null;

    if (payload.parent_tenant_id) {
      const { data: parent, error: parentError } = await supabase
        .from('tenants')
        .select('id, organization_type, is_active, tenant_code, settings')
        .eq('id', payload.parent_tenant_id)
        .maybeSingle();

      if (parentError) {
        return NextResponse.json({ error: parentError.message }, { status: 500 });
      }
      const parentStatus = parent ? businessStatusFromRow(parent) : null;
      if (!parent || parent.organization_type !== 'central' || parentStatus === 'inactive') {
        return NextResponse.json(
          { error: 'Parent must be a central business that is not inactive' },
          { status: 400 }
        );
      }
      parentCode = parent.tenant_code || null;

      if (payload.organization_type === 'branch') {
        const { assertPlanAllows } = await import('@/lib/subscription-limits');
        const limit = await assertPlanAllows(supabase, payload.parent_tenant_id, 'branches');
        if (!limit.ok) {
          return NextResponse.json(
            { error: limit.message, code: limit.code, usage: limit.usage, limit: limit.limit },
            { status: 403 }
          );
        }
      }
    }

    if (await slugIsTaken(supabase, payload.slug)) {
      return NextResponse.json(
        { error: 'This public URL is already used. Choose another slug.' },
        { status: 400 }
      );
    }

    payload.tenant_code = await allocateTenantCode(supabase, payload.organization_type, parentCode);

    const coverUrl = body.cover_url ? String(body.cover_url).trim() : null;
    const profileColumns = optionalTenantColumns(body);
    const insertPayload = {
      ...payload,
      ...profileColumns,
      ...(coverUrl ? { cover_url: coverUrl } : {}),
    };

    let { data, error } = await supabase
      .from('tenants')
      .insert(insertPayload)
      .select(BUSINESS_SELECT)
      .single();

    if (error && /cover_url|bio|tagline|city|country/i.test(error.message)) {
      const retry = await supabase
        .from('tenants')
        .insert(payload)
        .select(BUSINESS_SELECT)
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error && /slug/i.test(error.message)) {
      return NextResponse.json(
        { error: 'This public URL is already used. Choose another slug.' },
        { status: 400 }
      );
    }

    if (error && /tenant_code|duplicate|unique/i.test(error.message)) {
      payload.tenant_code = await allocateTenantCode(
        supabase,
        payload.organization_type,
        parentCode
      );
      const retry = await supabase
        .from('tenants')
        .insert(
          withoutMissingProfileColumns(
            {
              ...payload,
              ...profileColumns,
              ...(coverUrl ? { cover_url: coverUrl } : {}),
            },
            error.message
          )
        )
        .select(BUSINESS_SELECT)
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    let businessId: string | null = null;
    let roleId: string | null = null;
    try {
      const { syncBusinessRegistry } = await import('@/lib/business-registry');
      const synced = await syncBusinessRegistry(
        supabase,
        {
          id: data!.id,
          name: data!.name,
          slug: data!.slug,
          tenant_code: data!.tenant_code,
          organization_type: data!.organization_type,
          parent_tenant_id: data!.parent_tenant_id,
          description: data!.description,
          website: data!.website,
          address: data!.address,
          phone: data!.phone,
          email: data!.email,
          plan: data!.plan,
          logo_url: data!.logo_url,
          cover_url: coverUrl,
          is_active: data!.is_active,
          settings: (data!.settings as Record<string, unknown> | null) ?? null,
          services: data!.services,
          working_hours: data!.working_hours as Record<string, unknown> | string | null,
        },
        { createdBy: access.user.id }
      );
      businessId = synced.id;
      roleId = synced.role_id;
      if (synced.error && !/schema cache|does not exist|Could not find the table/i.test(synced.error)) {
        console.warn('[businesses] registry sync:', synced.error);
      }
    } catch (syncErr) {
      console.warn('[businesses] registry sync failed', syncErr);
    }

    const orgType =
      data!.organization_type === 'branch' ? ('branch' as const) : ('central' as const);
    const accountResult = await createOrgAccount(supabase, {
      organizationType: orgType,
      tenantId: data!.id,
      account,
      businessId,
    });

    if (accountResult.error || !accountResult.userId) {
      await supabase.from('businesses').delete().eq('tenant_id', data!.id);
      await supabase.from('tenants').delete().eq('id', data!.id);
      return NextResponse.json(
        { error: accountResult.error || 'Failed to create login account' },
        { status: 400 }
      );
    }

    if (accountResult.roleId) roleId = accountResult.roleId;

    try {
      const { logAccountWork } = await import('@/lib/audit');
      const { requestMeta } = await import('@/lib/system-access');
      const meta = requestMeta(request);
      const { data: actorProfile } = await supabase
        .from('users')
        .select('tenant_id')
        .eq('id', access.user.id)
        .maybeSingle();
      await logAccountWork(
        {
          admin: supabase,
          userId: access.user.id,
          tenantId: (actorProfile?.tenant_id as string | null) ?? data?.id ?? null,
          ipAddress: meta.ipAddress,
          userAgent: meta.userAgent,
        },
        {
          action: 'create',
          entityType: 'tenant',
          entityId: data!.id,
          tableName: 'tenants',
          historyAction: 'insert',
          details: {
            display_name: data?.name,
            organization_type: data?.organization_type,
            business_id: businessId,
            role_id: roleId,
            manager_id: accountResult.userId,
            account_email: account.email,
          },
          newValues: { name: data?.name, slug: data?.slug },
        }
      );
    } catch {
      /* logging must not break create */
    }

    return NextResponse.json(
      withBusinessMeta({
        ...(data ?? {}),
        cover_url:
          coverUrl ??
          (data as { settings?: { cover_url?: string } } | null)?.settings?.cover_url ??
          null,
        business_id: businessId,
        role_id: roleId,
        manager_id: accountResult.userId,
      }),
      { status: 201 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create business';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
