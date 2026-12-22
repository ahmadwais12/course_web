import type { SupabaseClient } from '@supabase/supabase-js';
import { APP_NAME, LOCAL_LOGO } from '@/lib/branding';
import { addYearsIso, categoryLabel, dateOnly, todayIso } from '@/lib/id-card/defaults';
import { signIdCardToken } from '@/lib/id-card/tokens';
import type { IdCardCategory, IdCardOrg, IdCardPerson, IdCardSourceTable } from '@/lib/id-card/types';

type TenantScope = { tenantId: string | null; isPlatformUser: boolean };

const EMPLOYEE_ROLES = new Set([
  'staff',
  'academic_support',
  'accountant',
  'librarian',
  'receptionist',
  'hr_manager',
  'inventory_manager',
  'it_support',
  'maintenance',
  'event_manager',
  'complaint_manager',
  'cashier',
  'branch_manager',
  'admin',
  'ceo',
  'super_admin',
]);

export async function loadIdCardPeople(admin: SupabaseClient, scope: TenantScope): Promise<IdCardPerson[]> {
  const [students, teachers, staff, parents, users, orgs, campuses, departments, classes, programs, academicYears] =
    await Promise.all([
      fetchAll(admin, 'students', scope, 'id, tenant_id, student_code, full_name, email, phone, address, city, country, father_name, guardian_phone, class_id, program_id, enrollment_date, status, photo_url, profile_id, created_at'),
      fetchAll(admin, 'teachers', scope, 'id, tenant_id, employee_code, full_name, email, phone, address, department_id, specialization, join_date, contract_end_date, contract_type, status, photo_url, profile_id, emergency_contact_phone, created_at'),
      fetchAll(admin, 'staff', scope, 'id, tenant_id, employee_code, full_name, email, phone, address, department, designation, role, join_date, contract_end_date, contract_type, status, photo_url, profile_id, emergency_contact_phone, created_at'),
      fetchAll(admin, 'parents', scope, 'id, tenant_id, profile_id, full_name, phone, email, address, occupation, created_at'),
      fetchUsers(admin, scope),
      loadOrgMap(admin, scope),
      loadCampusMap(admin, scope),
      loadNameMap(admin, 'departments', scope, 'id, name, tenant_id'),
      loadNameMap(admin, 'classes', scope, 'id, name, tenant_id'),
      loadNameMap(admin, 'programs', scope, 'id, name, tenant_id'),
      loadAcademicYearMap(admin, scope),
    ]);

  const avatars = await loadAvatars(
    admin,
    [...students, ...teachers, ...staff, ...parents]
      .map((row) => str(row.profile_id))
      .filter(Boolean)
  );

  const linkedProfiles = new Set<string>();
  const people: IdCardPerson[] = [];

  for (const row of students) {
    const profileId = str(row.profile_id);
    if (profileId) linkedProfiles.add(profileId);
    const tenantId = str(row.tenant_id) || null;
    const org = orgFor(orgs, tenantId);
    const issueDate = dateOnly(str(row.enrollment_date) || str(row.created_at)) || todayIso();
    people.push(
      person({
        sourceTable: 'students',
        sourceId: str(row.id),
        tenantId,
        category: 'student',
        fullName: str(row.full_name) || 'Student',
        cardNumber: str(row.student_code) || shortCode('STU', str(row.id)),
        roleTitle: str(row.status) === 'graduated' ? 'Graduate' : 'Student',
        department: programs.get(str(row.program_id)) || classes.get(str(row.class_id)) || 'Academics',
        campus: campuses.get(tenantId || '') || org.name,
        photoUrl: str(row.photo_url) || avatars.get(profileId) || null,
        status: str(row.status) || 'active',
        email: str(row.email) || null,
        phone: str(row.phone) || null,
        address: joinAddress(str(row.address), str(row.city), str(row.country)),
        emergencyContact: str(row.guardian_phone) || null,
        fatherName: str(row.father_name) || null,
        joinDate: dateOnly(str(row.enrollment_date)) || issueDate,
        employmentType: 'Enrolled',
        className: classes.get(str(row.class_id)) || null,
        academicYear: academicYears.get(tenantId || '') || null,
        issueDate,
        expiryDate: addYearsIso(issueDate, 1),
        organization: org,
      })
    );
  }

  for (const row of teachers) {
    const profileId = str(row.profile_id);
    if (profileId) linkedProfiles.add(profileId);
    const tenantId = str(row.tenant_id) || null;
    const org = orgFor(orgs, tenantId);
    const issueDate = dateOnly(str(row.join_date) || str(row.created_at)) || todayIso();
    people.push(
      person({
        sourceTable: 'teachers',
        sourceId: str(row.id),
        tenantId,
        category: 'teacher',
        fullName: str(row.full_name) || 'Teacher',
        cardNumber: str(row.employee_code) || shortCode('TCH', str(row.id)),
        roleTitle: str(row.specialization) || 'Teacher',
        department: departments.get(str(row.department_id)) || 'Academic Affairs',
        campus: campuses.get(tenantId || '') || org.name,
        photoUrl: str(row.photo_url) || avatars.get(profileId) || null,
        status: str(row.status) || 'active',
        email: str(row.email) || null,
        phone: str(row.phone) || null,
        address: str(row.address) || org.address,
        emergencyContact: str(row.emergency_contact_phone) || null,
        fatherName: null,
        joinDate: dateOnly(str(row.join_date)) || issueDate,
        employmentType: labelContract(str(row.contract_type)),
        className: null,
        academicYear: academicYears.get(tenantId || '') || null,
        issueDate,
        expiryDate: dateOnly(str(row.contract_end_date)) || addYearsIso(issueDate, 1),
        organization: org,
      })
    );
  }

  for (const row of staff) {
    const profileId = str(row.profile_id);
    if (profileId) linkedProfiles.add(profileId);
    const tenantId = str(row.tenant_id) || null;
    const org = orgFor(orgs, tenantId);
    const issueDate = dateOnly(str(row.join_date) || str(row.created_at)) || todayIso();
    people.push(
      person({
        sourceTable: 'staff',
        sourceId: str(row.id),
        tenantId,
        category: 'employee',
        fullName: str(row.full_name) || 'Employee',
        cardNumber: str(row.employee_code) || shortCode('EMP', str(row.id)),
        roleTitle: str(row.designation) || str(row.role) || 'Employee',
        department: str(row.department) || 'Administration',
        campus: campuses.get(tenantId || '') || org.name,
        photoUrl: str(row.photo_url) || avatars.get(profileId) || null,
        status: str(row.status) || 'active',
        email: str(row.email) || null,
        phone: str(row.phone) || null,
        address: str(row.address) || org.address,
        emergencyContact: str(row.emergency_contact_phone) || null,
        fatherName: null,
        joinDate: dateOnly(str(row.join_date)) || issueDate,
        employmentType: labelContract(str(row.contract_type)),
        className: null,
        academicYear: null,
        issueDate,
        expiryDate: dateOnly(str(row.contract_end_date)) || addYearsIso(issueDate, 1),
        organization: org,
      })
    );
  }

  for (const row of parents) {
    const profileId = str(row.profile_id);
    if (profileId) linkedProfiles.add(profileId);
    const tenantId = str(row.tenant_id) || null;
    const org = orgFor(orgs, tenantId);
    const issueDate = dateOnly(str(row.created_at)) || todayIso();
    people.push(
      person({
        sourceTable: 'parents',
        sourceId: str(row.id),
        tenantId,
        category: 'guardian',
        fullName: str(row.full_name) || 'Guardian',
        cardNumber: shortCode('GRD', str(row.id)),
        roleTitle: str(row.occupation) || 'Guardian',
        department: 'Family Affairs',
        campus: campuses.get(tenantId || '') || org.name,
        photoUrl: avatars.get(profileId) || null,
        status: 'active',
        email: str(row.email) || null,
        phone: str(row.phone) || null,
        address: str(row.address) || org.address,
        emergencyContact: str(row.phone) || null,
        fatherName: null,
        joinDate: issueDate,
        employmentType: 'Guardian',
        className: null,
        academicYear: null,
        issueDate,
        expiryDate: addYearsIso(issueDate, 1),
        organization: org,
      })
    );
  }

  for (const row of users) {
    const id = str(row.id);
    if (linkedProfiles.has(id)) continue;
    const tenantId = str(row.tenant_id) || null;
    const org = orgFor(orgs, tenantId);
    const role = str(row.role).toLowerCase();
    const category = categoryFromRole(role);
    const issueDate = dateOnly(str(row.created_at)) || todayIso();
    people.push(
      person({
        sourceTable: 'users',
        sourceId: id,
        tenantId,
        category,
        fullName: str(row.full_name) || str(row.email) || 'User',
        cardNumber: shortCode(prefixFor(category), String(row.nid || id)),
        roleTitle: roleLabel(role),
        department: category === 'student' ? 'Academics' : 'Administration',
        campus: campuses.get(tenantId || '') || org.name,
        photoUrl: str(row.avatar_url) || null,
        status: row.is_active === false ? 'inactive' : 'active',
        email: str(row.email) || null,
        phone: str(row.phone) || null,
        address: str(row.address) || org.address,
        emergencyContact: str(row.emergency_contact_phone) || null,
        fatherName: str(row.father_name) || null,
        joinDate: issueDate,
        employmentType: category === 'student' ? 'Enrolled' : 'Full Time',
        className: null,
        academicYear: academicYears.get(tenantId || '') || null,
        issueDate,
        expiryDate: addYearsIso(issueDate, 1),
        organization: org,
      })
    );
  }

  return people.sort((a, b) => a.fullName.localeCompare(b.fullName));
}

export async function loadIdCardPerson(
  admin: SupabaseClient,
  sourceTable: IdCardSourceTable,
  sourceId: string
): Promise<IdCardPerson | null> {
  const people = await loadIdCardPeople(admin, { tenantId: null, isPlatformUser: true });
  return people.find((row) => row.sourceTable === sourceTable && row.sourceId === sourceId) ?? null;
}

export function toPublicCardView(person: IdCardPerson) {
  const expired = person.expiryDate && person.expiryDate < todayIso();
  const inactive = person.status !== 'active' && person.status !== 'on_leave';
  return {
    valid: !expired && !inactive,
    reason: expired ? 'This card has expired.' : inactive ? 'This card is not active.' : undefined,
    fullName: person.fullName,
    cardNumber: person.cardNumber,
    categoryLabel: person.categoryLabel,
    organization: person.organization.name,
    photoUrl: person.photoUrl,
    status: expired ? 'expired' : person.status,
    expiryDate: person.expiryDate,
    issueDate: person.issueDate,
  };
}

function person(
  input: Omit<IdCardPerson, 'key' | 'categoryLabel' | 'verifyToken'>
): IdCardPerson {
  return {
    ...input,
    key: `${input.sourceTable}:${input.sourceId}`,
    categoryLabel: categoryLabel(input.category),
    verifyToken: signIdCardToken(input.sourceTable, input.sourceId),
    status: normalizeStatus(input.status),
  };
}

async function fetchAll(
  admin: SupabaseClient,
  table: string,
  scope: TenantScope,
  columns: string
) {
  const rows: Record<string, unknown>[] = [];
  const pageSize = 1000;
  for (let from = 0; from < 10_000; from += pageSize) {
    let query = admin.from(table).select(columns).range(from, from + pageSize - 1);
    if (!scope.isPlatformUser && scope.tenantId) query = query.eq('tenant_id', scope.tenantId);
    const { data, error } = await query;
    if (error) return rows;
    const chunk = ((data ?? []) as unknown) as Record<string, unknown>[];
    rows.push(...chunk);
    if (chunk.length < pageSize) break;
  }
  return rows;
}

async function fetchUsers(admin: SupabaseClient, scope: TenantScope) {
  const rows: Record<string, unknown>[] = [];
  const pageSize = 1000;
  for (let from = 0; from < 10_000; from += pageSize) {
    let query = admin
      .from('users')
      .select('id, tenant_id, full_name, email, phone, address, role, avatar_url, is_active, nid, emergency_contact_phone, father_name, created_at, deleted_at')
      .range(from, from + pageSize - 1);
    if (!scope.isPlatformUser && scope.tenantId) query = query.eq('tenant_id', scope.tenantId);
    const { data, error } = await query;
    if (error && /deleted_at/i.test(error.message)) {
      let retry = admin
        .from('users')
        .select('id, tenant_id, full_name, email, phone, address, role, avatar_url, is_active, nid, emergency_contact_phone, father_name, created_at')
        .range(from, from + pageSize - 1);
      if (!scope.isPlatformUser && scope.tenantId) retry = retry.eq('tenant_id', scope.tenantId);
      const again = await retry;
      if (again.error) return rows;
      const chunk = ((again.data ?? []) as unknown) as Record<string, unknown>[];
      rows.push(...chunk.filter((row) => row.is_active !== false));
      if (chunk.length < pageSize) break;
      continue;
    }
    if (error) return rows;
    const chunk = ((data ?? []) as unknown) as Record<string, unknown>[];
    rows.push(...chunk.filter((row) => !row.deleted_at));
    if (chunk.length < pageSize) break;
  }
  return rows;
}

async function loadOrgMap(admin: SupabaseClient, scope: TenantScope) {
  const map = new Map<string, IdCardOrg>();
  let tenantQuery = admin.from('tenants').select('id, name, logo_url, phone, email, address, city, country, tagline');
  if (!scope.isPlatformUser && scope.tenantId) tenantQuery = tenantQuery.eq('id', scope.tenantId);
  const { data: tenants } = await tenantQuery;
  let businessQuery = admin.from('businesses').select('tenant_id, name, logo_url, phone, email, address');
  if (!scope.isPlatformUser && scope.tenantId) businessQuery = businessQuery.eq('tenant_id', scope.tenantId);
  const { data: businesses } = await businessQuery;
  const businessByTenant = new Map<string, Record<string, unknown>>();
  for (const row of ((businesses ?? []) as unknown) as Record<string, unknown>[]) {
    const tenantId = str(row.tenant_id);
    if (tenantId && !businessByTenant.has(tenantId)) businessByTenant.set(tenantId, row);
  }
  for (const tenant of ((tenants ?? []) as unknown) as Record<string, unknown>[]) {
    const id = str(tenant.id);
    const biz = businessByTenant.get(id);
    map.set(id, {
      name: str(biz?.name) || str(tenant.name) || APP_NAME,
      tagline: str(tenant.tagline) || 'Learn • Grow • Excel',
      logoUrl: str(biz?.logo_url) || str(tenant.logo_url) || LOCAL_LOGO.light,
      phone: str(biz?.phone) || str(tenant.phone) || '',
      email: str(biz?.email) || str(tenant.email) || '',
      address: str(biz?.address) || joinAddress(str(tenant.address), str(tenant.city), str(tenant.country)) || '',
    });
  }
  return map;
}

async function loadCampusMap(admin: SupabaseClient, scope: TenantScope) {
  const map = new Map<string, string>();
  let query = admin.from('branches').select('tenant_id, name, is_headquarters, is_active');
  if (!scope.isPlatformUser && scope.tenantId) query = query.eq('tenant_id', scope.tenantId);
  const { data } = await query;
  for (const row of ((data ?? []) as unknown) as Record<string, unknown>[]) {
    const tenantId = str(row.tenant_id);
    if (!tenantId) continue;
    if (row.is_headquarters === true || !map.has(tenantId)) map.set(tenantId, str(row.name) || 'Main Campus');
  }
  return map;
}

async function loadNameMap(admin: SupabaseClient, table: string, scope: TenantScope, columns: string) {
  const map = new Map<string, string>();
  let query = admin.from(table).select(columns);
  if (!scope.isPlatformUser && scope.tenantId) query = query.eq('tenant_id', scope.tenantId);
  const { data, error } = await query;
  if (error) return map;
  for (const row of ((data ?? []) as unknown) as Record<string, unknown>[]) {
    map.set(str(row.id), str(row.name));
  }
  return map;
}

async function loadAcademicYearMap(admin: SupabaseClient, scope: TenantScope) {
  const map = new Map<string, string>();
  let query = admin.from('academic_years').select('tenant_id, name, is_current');
  if (!scope.isPlatformUser && scope.tenantId) query = query.eq('tenant_id', scope.tenantId);
  const { data } = await query;
  for (const row of ((data ?? []) as unknown) as Record<string, unknown>[]) {
    const tenantId = str(row.tenant_id);
    if (!tenantId) continue;
    if (row.is_current === true || !map.has(tenantId)) map.set(tenantId, str(row.name));
  }
  return map;
}

async function loadAvatars(admin: SupabaseClient, ids: string[]) {
  const map = new Map<string, string>();
  const unique = [...new Set(ids.filter(Boolean))];
  for (let i = 0; i < unique.length; i += 80) {
    const chunk = unique.slice(i, i + 80);
    const { data } = await admin.from('users').select('id, avatar_url').in('id', chunk);
    for (const row of (data ?? []) as { id: string; avatar_url: string | null }[]) {
      if (row.avatar_url) map.set(row.id, row.avatar_url);
    }
  }
  return map;
}

function orgFor(map: Map<string, IdCardOrg>, tenantId: string | null): IdCardOrg {
  if (tenantId && map.get(tenantId)) return map.get(tenantId)!;
  return {
    name: APP_NAME,
    tagline: 'Learn • Grow • Excel',
    logoUrl: LOCAL_LOGO.light,
    phone: '',
    email: '',
    address: '',
  };
}

function categoryFromRole(role: string): IdCardCategory {
  if (role === 'student') return 'student';
  if (role === 'teacher') return 'teacher';
  if (role === 'guardian' || role === 'parent') return 'guardian';
  if (EMPLOYEE_ROLES.has(role)) return 'employee';
  return 'user';
}

function prefixFor(category: IdCardCategory) {
  if (category === 'student') return 'STU';
  if (category === 'teacher') return 'TCH';
  if (category === 'employee') return 'EMP';
  if (category === 'guardian') return 'GRD';
  return 'USR';
}

function roleLabel(role: string) {
  return role
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ') || 'User';
}

function labelContract(value: string) {
  if (!value) return 'Full Time';
  return value
    .split(/[-_]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function shortCode(prefix: string, id: string) {
  const compact = id.replace(/-/g, '').slice(-6).toUpperCase() || '000000';
  return `${prefix}-${compact}`;
}

function joinAddress(...parts: Array<string | null | undefined>) {
  return parts.map((part) => String(part ?? '').trim()).filter(Boolean).join(', ') || null;
}

function normalizeStatus(status: string) {
  const value = status.trim().toLowerCase();
  if (!value) return 'active';
  if (['active', 'true'].includes(value)) return 'active';
  return value;
}

function str(value: unknown) {
  return String(value ?? '').trim();
}
