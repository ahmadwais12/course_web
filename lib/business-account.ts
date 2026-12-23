/**
 * Create login accounts for new businesses (Business Admin) and branches (Branch Admin).
 */

import type { OrganizationType } from '@/lib/business';
import { BUSINESS_ROLE_SLUGS, resolveOrgRoleId } from '@/lib/business-registry';

type SupabaseAdmin = {
  from: (table: string) => any;
  auth: {
    admin: {
      createUser: (opts: Record<string, unknown>) => Promise<{
        data: { user: { id: string } | null };
        error: { message: string } | null;
      }>;
      deleteUser: (id: string) => Promise<unknown>;
    };
  };
};

export type OrgAccountInput = {
  email: string;
  username: string;
  phone: string;
  password: string;
};

export function parseOrgAccount(body: Record<string, unknown>): OrgAccountInput | null {
  const email = String(body.account_email ?? body.admin_email ?? '').trim().toLowerCase();
  const username = String(body.account_username ?? body.admin_username ?? body.username ?? '').trim();
  const phone = String(body.account_phone ?? body.admin_phone ?? '').trim();
  const password = String(body.account_password ?? body.admin_password ?? body.password ?? '');
  if (!email && !username && !phone && !password) return null;
  return { email, username, phone, password };
}

export function validateOrgAccount(account: OrgAccountInput): string | null {
  if (!account.email) return 'Account email is required';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(account.email)) return 'Account email is invalid';
  if (!account.username || account.username.length < 2) return 'Account username is required';
  if (!account.phone) return 'Account phone is required';
  if (!account.password) return 'Account password is required';
  if (account.password.length < 8) return 'Password must be at least 8 characters';
  if (!/[A-Z]/.test(account.password)) return 'Password must contain at least one uppercase letter';
  if (!/[0-9]/.test(account.password)) return 'Password must contain at least one number';
  return null;
}

export async function createOrgAccount(
  admin: SupabaseAdmin,
  opts: {
    organizationType: OrganizationType;
    tenantId: string;
    account: OrgAccountInput;
    businessId?: string | null;
  }
): Promise<{ userId: string; roleId: string | null; error?: string }> {
  const spatieSlug = BUSINESS_ROLE_SLUGS[opts.organizationType];
  // users.role CHECK allows admin / branch_manager (not branch_admin)
  const usersRole = opts.organizationType === 'branch' ? 'branch_manager' : 'admin';
  const roleId = await resolveOrgRoleId(admin, opts.organizationType);

  const { data: authData, error: authError } = await admin.auth.admin.createUser({
    email: opts.account.email,
    password: opts.account.password,
    email_confirm: true,
    user_metadata: {
      full_name: opts.account.username,
      username: opts.account.username,
      role: spatieSlug,
      phone: opts.account.phone,
    },
  });

  if (authError || !authData.user) {
    return {
      userId: '',
      roleId,
      error: authError?.message || 'Failed to create account login',
    };
  }

  const userId = authData.user.id;

  const profilePayload: Record<string, unknown> = {
    id: userId,
    email: opts.account.email,
    full_name: opts.account.username,
    phone: opts.account.phone,
    role: usersRole,
    tenant_id: opts.tenantId,
    is_active: true,
  };

  const { error: profileError } = await admin.from('users').upsert(profilePayload);

  if (profileError) {
    await admin.auth.admin.deleteUser(userId).catch(() => undefined);
    return { userId: '', roleId, error: profileError.message };
  }

  if (roleId) {
    await admin.from('model_has_roles').delete().eq('model_id', userId).eq('model_type', 'user');
    const { error: assignError } = await admin.from('model_has_roles').insert({
      role_id: roleId,
      model_id: userId,
      model_type: 'user',
    });
    if (assignError) {
      await admin.auth.admin.deleteUser(userId).catch(() => undefined);
      await admin.from('users').delete().eq('id', userId);
      return { userId: '', roleId, error: assignError.message };
    }
  }

  if (opts.businessId) {
    await admin
      .from('businesses')
      .update({
        manager_id: userId,
        updated_at: new Date().toISOString(),
      })
      .eq('id', opts.businessId);
  }

  return { userId, roleId };
}
