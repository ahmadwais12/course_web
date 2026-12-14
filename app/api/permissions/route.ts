import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { GUARD_NAME } from '@/lib/rbac';
import { isModulePermissionName } from '@/lib/permission-modules';
import { grantPermissionsToFullAccessRoles } from '@/lib/permission-seed';
import { requireDashboardUser, requirePlatformAdmin } from '@/lib/dashboard-api';

function normalizeAction(value: unknown) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '');
}

function normalizeModule(value: unknown) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '');
}

export async function GET(request: Request) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const { searchParams } = new URL(request.url);
    const moduleFilter = normalizeModule(searchParams.get('module'));

    const supabase = await createClient();
    let { data, error } = await supabase
      .from('permissions')
      .select('*')
      .eq('guard_name', GUARD_NAME)
      .is('deleted_at', null)
      .order('name');

    if (error && /deleted_at/i.test(error.message)) {
      const retry = await supabase
        .from('permissions')
        .select('*')
        .eq('guard_name', GUARD_NAME)
        .order('name');
      data = retry.data;
      error = retry.error;
    }

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    const rows = data ?? [];
    if (!moduleFilter) return NextResponse.json(rows);

    return NextResponse.json(
      rows.filter((row) => {
        const name = String((row as { name?: string }).name ?? '');
        return name === moduleFilter || name.startsWith(`${moduleFilter}.`);
      })
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch permissions';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requirePlatformAdmin();
    if (!auth.ok) return auth.response;
    const body = await request.json();
    const supabase = await createClient();

    // Karwann-style: { module, actions: string[] }
    const moduleKey = normalizeModule(body.module);
    const actionsRaw = Array.isArray(body.actions) ? body.actions : null;
    if (moduleKey && actionsRaw) {
      const actions = [
        ...new Set(actionsRaw.map(normalizeAction).filter(Boolean)),
      ];
      if (!actions.length) {
        return NextResponse.json(
          { error: 'Select at least one action' },
          { status: 400 }
        );
      }

      const names = actions.map((action) => `${moduleKey}.${action}`);
      for (const name of names) {
        if (!isModulePermissionName(name)) {
          return NextResponse.json(
            { error: `Invalid permission name: ${name}` },
            { status: 400 }
          );
        }
      }

      const { data: existing } = await supabase
        .from('permissions')
        .select('name')
        .eq('guard_name', GUARD_NAME)
        .in('name', names);
      const existingNames = new Set((existing ?? []).map((row) => String(row.name)));
      const toInsert = names
        .filter((name) => !existingNames.has(name))
        .map((name) => ({ name, guard_name: GUARD_NAME }));

      if (!toInsert.length) {
        return NextResponse.json({
          created: [],
          skipped: names,
          message: 'All selected permissions already exist',
        });
      }

      const { data, error } = await supabase
        .from('permissions')
        .insert(toInsert)
        .select('*');
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });

      const created = data ?? [];
      try {
        const admin = createSupabaseAdminClient();
        await grantPermissionsToFullAccessRoles(
          admin,
          created.map((row) => String((row as { id: string }).id))
        );
      } catch {
        /* grant must not break create */
      }

      return NextResponse.json(
        {
          created,
          skipped: names.filter((name) => existingNames.has(name)),
        },
        { status: 201 }
      );
    }

    // Legacy single permission: { name }
    const name = String(body.name ?? '').trim().toLowerCase();
    if (!name) {
      return NextResponse.json(
        { error: 'Permission name or module + actions is required' },
        { status: 400 }
      );
    }
    if (!isModulePermissionName(name)) {
      return NextResponse.json(
        {
          error:
            'Use lowercase letters, numbers, underscores, and dots, for example students.view',
        },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('permissions')
      .insert({ name, guard_name: GUARD_NAME })
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    try {
      const admin = createSupabaseAdminClient();
      await grantPermissionsToFullAccessRoles(admin, [String(data.id)]);
    } catch {
      /* grant must not break create */
    }

    return NextResponse.json(data, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create permission';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
