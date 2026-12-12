import type { createSupabaseAdminClient } from '@/lib/supabase/admin';
import {
  DEFAULT_GUARDIAN_PERMISSIONS,
  normalizeRelationship,
  type GuardianPermissions,
  type RelationshipSlug,
} from '@/lib/guardian';

type AdminClient = ReturnType<typeof createSupabaseAdminClient>;

export type GuardianMode = 'none' | 'new' | 'existing' | 'new_no_portal';

export type ParentRow = {
  id: string;
  tenant_id: string | null;
  profile_id: string | null;
  full_name: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  occupation: string | null;
  is_guardian: boolean | null;
};

export type ParentStudentLink = {
  id: string;
  tenant_id: string | null;
  parent_id: string;
  student_id: string;
  relationship: string | null;
  relationship_type: string | null;
  is_primary: boolean | null;
  relationship_status: string | null;
  receives_notifications: boolean | null;
  can_view_academic_records: boolean | null;
  can_view_financial_records: boolean | null;
  can_pay_fees: boolean | null;
  can_contact_institute: boolean | null;
  emergency_contact: boolean | null;
};

export function parseGuardianMode(value: unknown): GuardianMode {
  const mode = String(value ?? 'new').trim().toLowerCase();
  if (mode === 'none' || mode === 'student_only' || mode === 'skip') return 'none';
  if (mode === 'existing' || mode === 'link') return 'existing';
  if (mode === 'new_no_portal' || mode === 'no_portal' || mode === 'record_only') {
    return 'new_no_portal';
  }
  return 'new';
}

export function permissionsToColumns(permissions?: Partial<GuardianPermissions> | null) {
  const merged = { ...DEFAULT_GUARDIAN_PERMISSIONS, ...(permissions ?? {}) };
  return {
    receives_notifications: merged.receivesNotifications,
    can_view_academic_records: merged.canViewAcademicRecords,
    can_view_financial_records: merged.canViewFinancialRecords,
    can_pay_fees: merged.canPayFees,
    can_contact_institute: merged.canContactInstitute,
    emergency_contact: merged.emergencyContact,
  };
}

export function parsePermissionsBody(body: Record<string, unknown> | null | undefined) {
  if (!body) return DEFAULT_GUARDIAN_PERMISSIONS;
  return {
    receivesNotifications:
      body.receives_notifications !== false && body.receivesNotifications !== false,
    canViewAcademicRecords:
      body.can_view_academic_records !== false && body.canViewAcademicRecords !== false,
    canViewFinancialRecords:
      body.can_view_financial_records !== false && body.canViewFinancialRecords !== false,
    canPayFees: body.can_pay_fees === true || body.canPayFees === true,
    canContactInstitute:
      body.can_contact_institute !== false && body.canContactInstitute !== false,
    emergencyContact: body.emergency_contact === true || body.emergencyContact === true,
  } satisfies GuardianPermissions;
}

const LINK_SELECT =
  'id, tenant_id, parent_id, student_id, relationship, relationship_type, is_primary, relationship_status, receives_notifications, can_view_academic_records, can_view_financial_records, can_pay_fees, can_contact_institute, emergency_contact';

/** Pre-migration shape (parent_students without ERP permission columns). */
const LINK_SELECT_BASE = 'id, tenant_id, parent_id, student_id, relationship, is_primary';

const LEGACY_RELATIONSHIPS = new Set(['father', 'mother', 'guardian', 'other']);

function linkSchemaFallback(message: string) {
  return /relationship_type|relationship_status|receives_notifications|can_view_|can_pay_fees|can_contact_institute|emergency_contact|does not exist|schema cache|check constraint/i.test(
    message
  );
}

export function normalizeLink(row: Record<string, unknown>): ParentStudentLink {
  const relationship = (row.relationship as string | null) ?? null;
  return {
    id: String(row.id),
    tenant_id: (row.tenant_id as string | null) ?? null,
    parent_id: String(row.parent_id),
    student_id: String(row.student_id),
    relationship,
    relationship_type: (row.relationship_type as string | null) ?? relationship,
    is_primary: Boolean(row.is_primary),
    relationship_status: (row.relationship_status as string | null) ?? 'active',
    receives_notifications: row.receives_notifications !== false,
    can_view_academic_records: row.can_view_academic_records !== false,
    can_view_financial_records: row.can_view_financial_records !== false,
    can_pay_fees: row.can_pay_fees === true,
    can_contact_institute: row.can_contact_institute !== false,
    emergency_contact: row.emergency_contact === true,
  };
}

export async function searchGuardians(
  admin: AdminClient,
  opts: {
    tenantId: string;
    q?: string | null;
    limit?: number;
  }
) {
  const limit = Math.min(Math.max(opts.limit ?? 20, 1), 50);
  const q = String(opts.q ?? '').trim();
  let query = admin
    .from('parents')
    .select(
      'id, tenant_id, profile_id, full_name, phone, email, address, occupation, is_guardian'
    )
    .eq('tenant_id', opts.tenantId)
    .order('full_name', { ascending: true })
    .limit(limit);

  if (q) {
    const like = `%${q.replace(/[%_]/g, '')}%`;
    query = query.or(
      `full_name.ilike.${like},phone.ilike.${like},email.ilike.${like}`
    );
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as ParentRow[];
}

export async function findDuplicateGuardians(
  admin: AdminClient,
  opts: {
    tenantId: string;
    email?: string | null;
    phone?: string | null;
    fullName?: string | null;
    excludeId?: string | null;
  }
) {
  const matches: ParentRow[] = [];
  const seen = new Set<string>();

  const push = (rows: ParentRow[]) => {
    for (const row of rows) {
      if (opts.excludeId && row.id === opts.excludeId) continue;
      if (seen.has(row.id)) continue;
      seen.add(row.id);
      matches.push(row);
    }
  };

  if (opts.email) {
    const { data } = await admin
      .from('parents')
      .select(
        'id, tenant_id, profile_id, full_name, phone, email, address, occupation, is_guardian'
      )
      .eq('tenant_id', opts.tenantId)
      .ilike('email', opts.email.trim())
      .limit(10);
    push((data ?? []) as ParentRow[]);
  }

  if (opts.phone) {
    const phone = opts.phone.trim();
    const { data } = await admin
      .from('parents')
      .select(
        'id, tenant_id, profile_id, full_name, phone, email, address, occupation, is_guardian'
      )
      .eq('tenant_id', opts.tenantId)
      .eq('phone', phone)
      .limit(10);
    push((data ?? []) as ParentRow[]);
  }

  if (opts.fullName && matches.length < 5) {
    const { data } = await admin
      .from('parents')
      .select(
        'id, tenant_id, profile_id, full_name, phone, email, address, occupation, is_guardian'
      )
      .eq('tenant_id', opts.tenantId)
      .ilike('full_name', opts.fullName.trim())
      .limit(10);
    push((data ?? []) as ParentRow[]);
  }

  return matches;
}

export async function getParentById(admin: AdminClient, parentId: string) {
  const { data, error } = await admin
    .from('parents')
    .select(
      'id, tenant_id, profile_id, full_name, phone, email, address, occupation, is_guardian'
    )
    .eq('id', parentId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as ParentRow | null) ?? null;
}

export async function listStudentGuardians(admin: AdminClient, studentId: string) {
  const full = await admin
    .from('parent_students')
    .select(LINK_SELECT)
    .eq('student_id', studentId)
    .order('is_primary', { ascending: false });

  let rowsRaw = full.data as unknown as Record<string, unknown>[] | null;
  let error = full.error;

  if (error && linkSchemaFallback(error.message)) {
    const retry = await admin
      .from('parent_students')
      .select(LINK_SELECT_BASE)
      .eq('student_id', studentId)
      .order('is_primary', { ascending: false });
    rowsRaw = retry.data as unknown as Record<string, unknown>[] | null;
    error = retry.error;
  }
  if (error) throw new Error(error.message);

  const rows = (rowsRaw ?? []).map(normalizeLink);
  const parentIds = [...new Set(rows.map((row) => row.parent_id))];
  if (!parentIds.length) return [];

  const { data: parents, error: parentError } = await admin
    .from('parents')
    .select(
      'id, tenant_id, profile_id, full_name, phone, email, address, occupation, is_guardian'
    )
    .in('id', parentIds);
  if (parentError) throw new Error(parentError.message);

  const parentById = new Map(
    ((parents ?? []) as ParentRow[]).map((parent) => [parent.id, parent])
  );

  return rows.map((link) => ({
    link,
    parent: parentById.get(link.parent_id) ?? null,
  }));
}

export async function linkGuardianToStudent(
  admin: AdminClient,
  opts: {
    tenantId: string;
    parentId: string;
    studentId: string;
    relationship?: string | null;
    isPrimary?: boolean;
    permissions?: Partial<GuardianPermissions> | null;
  }
) {
  const relationship = normalizeRelationship(opts.relationship);
  const permissionCols = permissionsToColumns(opts.permissions);

  if (opts.isPrimary) {
    await admin
      .from('parent_students')
      .update({ is_primary: false })
      .eq('student_id', opts.studentId)
      .eq('is_primary', true);
  }

  const buildPayload = (full: boolean) => {
    const payload: Record<string, unknown> = {
      tenant_id: opts.tenantId,
      parent_id: opts.parentId,
      student_id: opts.studentId,
      relationship: full || LEGACY_RELATIONSHIPS.has(relationship) ? relationship : 'other',
      is_primary: Boolean(opts.isPrimary),
    };
    if (full) {
      payload.relationship_type = relationship;
      payload.relationship_status = 'active';
      Object.assign(payload, permissionCols);
    }
    return payload;
  };

  const upsertLink = async (full: boolean) =>
    admin
      .from('parent_students')
      .upsert(buildPayload(full), { onConflict: 'parent_id,student_id' })
      .select(full ? LINK_SELECT : LINK_SELECT_BASE)
      .single();

  let result = await upsertLink(true);
  if (result.error && linkSchemaFallback(result.error.message)) {
    result = await upsertLink(false);
  }
  if (!result.error && result.data) {
    return normalizeLink(result.data as unknown as Record<string, unknown>);
  }

  // No (parent_id, student_id) unique constraint yet — resolve the pair manually.
  const existing = await admin
    .from('parent_students')
    .select('id')
    .eq('parent_id', opts.parentId)
    .eq('student_id', opts.studentId)
    .maybeSingle();

  if (existing.data?.id) {
    let updated = await admin
      .from('parent_students')
      .update(buildPayload(true))
      .eq('id', existing.data.id)
      .select(LINK_SELECT)
      .single();
    if (updated.error && linkSchemaFallback(updated.error.message)) {
      updated = await admin
        .from('parent_students')
        .update(buildPayload(false))
        .eq('id', existing.data.id)
        .select(LINK_SELECT_BASE)
        .single();
    }
    if (updated.error || !updated.data) {
      throw new Error(updated.error?.message || result.error?.message || 'Failed to link guardian');
    }
    return normalizeLink(updated.data as unknown as Record<string, unknown>);
  }

  let inserted = await admin
    .from('parent_students')
    .insert(buildPayload(true))
    .select(LINK_SELECT)
    .single();
  if (inserted.error && linkSchemaFallback(inserted.error.message)) {
    inserted = await admin
      .from('parent_students')
      .insert(buildPayload(false))
      .select(LINK_SELECT_BASE)
      .single();
  }
  if (inserted.error || !inserted.data) {
    throw new Error(inserted.error?.message || 'Failed to link guardian');
  }
  return normalizeLink(inserted.data as unknown as Record<string, unknown>);
}

export async function unlinkGuardianFromStudent(
  admin: AdminClient,
  opts: { parentId: string; studentId: string }
) {
  const { error } = await admin
    .from('parent_students')
    .delete()
    .eq('parent_id', opts.parentId)
    .eq('student_id', opts.studentId);
  if (error) throw new Error(error.message);
}

export async function createGuardianRecord(
  admin: AdminClient,
  opts: {
    tenantId: string;
    fullName: string;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
    occupation?: string | null;
    profileId?: string | null;
  }
) {
  const { data, error } = await admin
    .from('parents')
    .insert({
      tenant_id: opts.tenantId,
      profile_id: opts.profileId ?? null,
      full_name: opts.fullName,
      email: opts.email || null,
      phone: opts.phone || null,
      address: opts.address || null,
      occupation: opts.occupation || null,
      is_guardian: true,
    })
    .select(
      'id, tenant_id, profile_id, full_name, phone, email, address, occupation, is_guardian'
    )
    .single();
  if (error) throw new Error(error.message);
  return data as ParentRow;
}

export async function createGuardianWithPortal(
  admin: AdminClient,
  opts: {
    tenantId: string;
    fullName: string;
    email: string;
    phone?: string | null;
    address?: string | null;
    password: string;
  }
) {
  const { data: authData, error: authError } = await admin.auth.admin.createUser({
    email: opts.email,
    password: opts.password,
    email_confirm: true,
    user_metadata: { full_name: opts.fullName, role: 'guardian' },
  });
  if (authError || !authData.user) {
    throw new Error(authError?.message || 'Failed to create guardian login');
  }

  const profileId = authData.user.id;
  const { error: userError } = await admin.from('users').upsert({
    id: profileId,
    email: opts.email,
    full_name: opts.fullName,
    phone: opts.phone || null,
    role: 'guardian',
    tenant_id: opts.tenantId,
    is_active: true,
  });
  if (userError) {
    await admin.auth.admin.deleteUser(profileId).catch(() => undefined);
    throw new Error(userError.message);
  }

  try {
    const parent = await createGuardianRecord(admin, {
      tenantId: opts.tenantId,
      fullName: opts.fullName,
      email: opts.email,
      phone: opts.phone,
      address: opts.address,
      profileId,
    });
    return { parent, profileId };
  } catch (error) {
    await admin.auth.admin.deleteUser(profileId).catch(() => undefined);
    throw error;
  }
}

export async function syncStudentDenormalizedGuardian(
  admin: AdminClient,
  studentId: string,
  guardian: {
    name: string | null;
    email: string | null;
    phone: string | null;
    relationship: RelationshipSlug | string | null;
  } | null
) {
  await admin
    .from('students')
    .update({
      guardian_name: guardian?.name ?? null,
      guardian_email: guardian?.email ?? null,
      guardian_phone: guardian?.phone ?? null,
      guardian_relationship: guardian?.relationship
        ? normalizeRelationship(guardian.relationship)
        : null,
    })
    .eq('id', studentId);
}
