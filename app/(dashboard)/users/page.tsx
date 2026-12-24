'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ImageThumbs,
  ListPageShell,
  StatusChip,
  InputField,
  Dropdown,
  PortButton,
  FormDialog,
  FormDialogFooter,
  PasswordField,
  ErrorBanner,
  PhoneField,
  PhoneText,
  RowActions,
} from '@/components/ports';
import { Eye, ImagePlus, KeyRound, LogIn, LogOut, Users, X } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { RoleRow } from '@/lib/rbac';
import { roleLabel } from '@/lib/rbac';
import { useListQuery } from '@/hooks/useListQuery';
import { useModulePermissions } from '@/hooks/useModulePermissions';
import { usePermissions } from '@/context/PermissionsContext';
import { BRANCH_ASSIGN_PERMISSION } from '@/lib/branch-assign';
import { isPlatformRole as isPlatformActor } from '@/lib/platform-access';
import { toast } from '@/components/ui/Toast';
import { normalizePhone } from '@/lib/format';

const AVATAR_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const AVATAR_MAX_BYTES = 5 * 1024 * 1024;

type UserRow = {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  avatar_url?: string | null;
  role: string | null;
  role_name?: string | null;
  status?: string;
  is_active: boolean | null;
  tenant_id?: string | null;
  roles?: { id: string; name: string }[];
  [key: string]: unknown;
};

function validatePassword(password: string): string | null {
  if (password.length < 8) return 'Password must be at least 8 characters';
  if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter';
  if (!/[0-9]/.test(password)) return 'Password must contain at least one number';
  return null;
}

/** Admin set-password (KMS): only new password, min 6 */
function validateAdminNewPassword(password: string): string | null {
  if (!password.trim()) return 'New password is required';
  if (password.length < 6) return 'Password must be at least 6 characters';
  return null;
}

export default function UserManagementPage() {
  const { canCreate, canEdit } = useModulePermissions('users');
  const { role: actorRole, loading: permissionsLoading, can } = usePermissions();
  const canChooseTenant = !permissionsLoading && isPlatformActor(actorRole);
  const showBranchPicker = !permissionsLoading && can(BRANCH_ASSIGN_PERMISSION);
  const supabase = useMemo(() => createClient(), []);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [tenants, setTenants] = useState<
    {
      id: string;
      name: string;
      organization_type?: string | null;
      parent_tenant_id?: string | null;
    }[]
  >([]);
  const [ownTenantId, setOwnTenantId] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showView, setShowView] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [isCreate, setIsCreate] = useState(true);
  const [selectedUser, setSelectedUser] = useState<UserRow | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [roleId, setRoleId] = useState('');
  const [tenantId, setTenantId] = useState('');
  const [businessId, setBusinessId] = useState('');
  const [status, setStatus] = useState<'active' | 'inactive' | ''>('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarRemoved, setAvatarRemoved] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [statusFilter, setStatusFilter] = useState('');

  const clearAvatarPreview = useCallback(() => {
    setAvatarPreview((prev) => {
      if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
      return null;
    });
  }, []);

  const selectedRole = roles.find((r) => r.id === roleId);
  const selectedRoleName = selectedRole?.name;
  const selectedRoleKey = String(selectedRoleName || selectedRole?.slug || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
  /** Platform-wide roles — no institute/tenant required (CEO, super admin). */
  const isPlatformRole =
    selectedRoleKey === 'ceo' ||
    selectedRoleKey === 'super_admin' ||
    selectedRoleKey === 'superadmin';
  const requiresTenant = Boolean(selectedRoleName) && !isPlatformRole;

  useEffect(() => {
    if (!requiresTenant && tenantId) setTenantId('');
  }, [requiresTenant, tenantId]);

  const roleOptions = useMemo(
    () => roles.map((r) => ({ value: r.id, label: roleLabel(r.name) })),
    [roles]
  );
  const selectedBusinessId = canChooseTenant ? businessId : ownTenantId;
  const selectedBranchId =
    tenantId && selectedBusinessId && tenantId !== selectedBusinessId ? tenantId : '';
  const tenantOptions = useMemo(
    () =>
      tenants
        .filter(
          (t) =>
            String(t.organization_type || '').toLowerCase() !== 'branch' && !t.parent_tenant_id
        )
        .map((t) => ({ value: t.id, label: t.name })),
    [tenants]
  );
  const branchOptions = useMemo(() => {
    const parentId = selectedBusinessId;
    if (!parentId) return [];
    return tenants
      .filter((t) => {
        const isBranch =
          String(t.organization_type || '').toLowerCase() === 'branch' || Boolean(t.parent_tenant_id);
        return isBranch && t.parent_tenant_id === parentId;
      })
      .map((t) => ({ value: t.id, label: t.name }));
  }, [tenants, selectedBusinessId]);
  const statusOptions = useMemo(
    () => [
      { value: 'active', label: 'active' },
      { value: 'inactive', label: 'inactive' },
    ],
    []
  );

  const list = useListQuery({
    items: users,
    searchKeys: ['full_name', 'email', 'phone', 'role_name', 'role'],
    filterKey: statusFilter,
    filterFn: (u) => {
      if (!statusFilter) return true;
      const active = !!u.is_active;
      return statusFilter === 'active' ? active : !active;
    },
  });

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, rolesRes, tenantsRes, abilitiesRes] = await Promise.all([
        fetch('/api/users'),
        fetch('/api/roles'),
        fetch('/api/organization/units'),
        fetch('/api/abilities'),
      ]);
      const usersData = await usersRes.json();
      const rolesData = await rolesRes.json();
      const tenantsData = await tenantsRes.json();
      const abilitiesData = abilitiesRes.ok ? await abilitiesRes.json() : null;
      if (!usersRes.ok) throw new Error(usersData.error || 'Failed to load users');
      setUsers(Array.isArray(usersData) ? usersData : []);
      setRoles(Array.isArray(rolesData) ? rolesData : []);
      setTenants(
        Array.isArray(tenantsData)
          ? (tenantsData as {
              id: string;
              name: string;
              organization_type?: string | null;
              parent_tenant_id?: string | null;
            }[])
          : []
      );
      setOwnTenantId(
        abilitiesData && typeof abilitiesData.tenantId === 'string' ? abilitiesData.tenantId : ''
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load';
      setError(message);
      setUsers([]);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    if (!showModal || permissionsLoading || canChooseTenant) return;
    if (!requiresTenant) return;
    if (ownTenantId && !tenantId) setTenantId(ownTenantId);
  }, [showModal, permissionsLoading, canChooseTenant, requiresTenant, ownTenantId, tenantId]);

  const resetForm = () => {
    setFullName('');
    setEmail('');
    setPhone('');
    setPassword('');
    setPasswordConfirm('');
    setNewPassword('');
    setRoleId('');
    setTenantId('');
    setBusinessId('');
    setStatus('');
    setAvatarFile(null);
    setAvatarRemoved(false);
    clearAvatarPreview();
    if (avatarInputRef.current) avatarInputRef.current.value = '';
    setError(null);
    setPasswordError(null);
    setPasswordSuccess(null);
  };

  const pickAvatar = (file: File | undefined) => {
    if (!file) return;
    if (!AVATAR_TYPES.has(file.type)) {
      toast.error('Use a JPG, PNG, or WebP image');
      return;
    }
    if (file.size > AVATAR_MAX_BYTES) {
      toast.error('Image must be 5MB or smaller');
      return;
    }
    clearAvatarPreview();
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
    setAvatarRemoved(false);
    if (avatarInputRef.current) avatarInputRef.current.value = '';
  };

  const removeAvatar = () => {
    clearAvatarPreview();
    setAvatarFile(null);
    setAvatarRemoved(true);
    if (avatarInputRef.current) avatarInputRef.current.value = '';
  };

  const syncUserAvatar = async (userId: string) => {
    if (avatarFile) {
      const body = new FormData();
      body.append('file', avatarFile);
      const res = await fetch(`/api/users/${userId}/avatar`, { method: 'POST', body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to upload photo');
      return;
    }
    if (avatarRemoved) {
      const res = await fetch(`/api/users/${userId}/avatar`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to remove photo');
    }
  };

  const openCreate = () => {
    resetForm();
    setIsCreate(true);
    setSelectedUser(null);
    setShowModal(true);
  };

  const openEdit = (user: UserRow) => {
    resetForm();
    setIsCreate(false);
    setSelectedUser(user);
    setFullName(user.full_name || '');
    setEmail(user.email || '');
    setPhone(user.phone || '');
    setTenantId(user.tenant_id || '');
    setStatus(user.is_active ? 'active' : 'inactive');
    setAvatarPreview(user.avatar_url || null);
    setAvatarFile(null);
    setAvatarRemoved(false);
    const linked = user.roles?.[0]?.id;
    const bySlug = roles.find(
      (r) =>
        r.slug === user.role ||
        r.name === user.role ||
        r.name === user.role_name ||
        r.slug === user.role_name
    )?.id;
    setRoleId(linked || bySlug || '');
    setShowModal(true);
  };

  const openView = (user: UserRow) => {
    setSelectedUser(user);
    setShowView(true);
  };

  const openChangePassword = (user: UserRow) => {
    setSelectedUser(user);
    setNewPassword('');
    setPasswordError(null);
    setPasswordSuccess(null);
    setShowPasswordModal(true);
  };

  const controlSession = async (user: UserRow, action: 'force_logout' | 'force_login') => {
    try {
      const response = await fetch('/api/admin/session-control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, userId: user.id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not update this user session');
      toast.success(action === 'force_logout'
        ? `Signed out ${user.full_name || user.email || 'user'}`
        : `Required ${user.full_name || user.email || 'user'} to sign in again`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not update this user session';
      toast.error(message);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError('Please enter a full name');
      toast.error('Please enter a full name');
      return;
    }
    if (!email.trim()) {
      setError('Please enter an email');
      toast.error('Please enter an email');
      return;
    }
    if (!roleId) {
      setError('Please select a role');
      toast.error('Please select a role');
      return;
    }
    if (!status) {
      setError('Please select a status');
      toast.error('Please select a status');
      return;
    }
    if (requiresTenant && !tenantId) {
      setError(
        canChooseTenant
          ? 'Please select a business for this role'
          : 'Your account is not assigned to a business or branch'
      );
      toast.error(
        canChooseTenant
          ? 'Please select a business for this role'
          : 'Your account is not assigned to a business or branch'
      );
      return;
    }

    if (isCreate) {
      const passwordErrorMsg = validatePassword(password);
      if (passwordErrorMsg) {
        setError(passwordErrorMsg);
        toast.error(passwordErrorMsg);
        return;
      }
      if (password !== passwordConfirm) {
        setError('Passwords do not match');
        toast.error('Passwords do not match');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (isCreate) {
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              role: selectedRoleName,
            },
          },
        });
        if (authError) throw authError;
        if (!authData.user) throw new Error('No user returned from signUp');

        const res = await fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            uuid: authData.user.id,
            email: email.trim(),
            full_name: fullName.trim(),
            phone: normalizePhone(phone),
            role: roleId,
            tenant_id: requiresTenant ? tenantId : null,
            status,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create app user');
        await syncUserAvatar(authData.user.id);
      } else if (selectedUser) {
        const res = await fetch(`/api/users/${selectedUser.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: email.trim(),
            full_name: fullName.trim(),
            phone: normalizePhone(phone),
            role: roleId,
            tenant_id: requiresTenant ? tenantId : null,
            status,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update user');
        await syncUserAvatar(selectedUser.id);
      }

      setShowModal(false);
      toast.success(isCreate ? 'User created successfully' : 'User updated successfully');
      await fetchUsers();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Save failed';
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);
    if (!selectedUser) return;

    const errMsg = validateAdminNewPassword(newPassword);
    if (errMsg) {
      setPasswordError(errMsg);
      toast.error(errMsg);
      return;
    }

    setChangingPassword(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uuid: selectedUser.id,
          password: newPassword,
          password_confirmation: newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Password update failed');
      setNewPassword('');
      setPasswordSuccess('Password updated successfully. The user can sign in with the new password now.');
      toast.success('Password updated successfully');
      setTimeout(() => setShowPasswordModal(false), 1200);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Password update failed';
      setPasswordError(message);
      toast.error(message);
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <>
      <ListPageShell
        title="User Management"
        description="Manage system users, their roles, and permissions"
        primaryAction={
          canCreate ? { label: 'Add User', onClick: openCreate } : undefined
        }
        search={list.search}
        onSearchChange={list.setSearch}
        searchPlaceholder="Search name, email, phone…"
        onResetFilters={() => {
          list.reset();
          setStatusFilter('');
        }}
        filters={[
          {
            key: 'status',
            label: 'Status',
            value: statusFilter,
            options: statusOptions,
            onChange: setStatusFilter,
          },
        ]}
        loading={loading}
        columns={[
          {
            key: 'images',
            header: 'Images',
            className: 'w-[7rem]',
            render: (user) => <ImageThumbs images={[user.avatar_url]} alt={user.full_name || ''} />,
          },
          {
            key: 'full_name',
            header: 'User',
            render: (user) => (
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
                  <Users size={16} className="text-muted-foreground" />
                </div>
                <div>
                  <p className="font-bold text-foreground">{user.full_name || '—'}</p>
                  <p className="text-xs text-muted-foreground">
                    {user.phone ? <PhoneText value={user.phone} /> : 'No phone'}
                  </p>
                </div>
              </div>
            ),
          },
          { key: 'email', header: 'Email' },
          {
            key: 'role',
            header: 'Role',
            render: (user) => (
              <StatusChip
                label={roleLabel(user.role_name || user.role || 'unknown')}
                tone="blue"
              />
            ),
          },
          {
            key: 'status',
            header: 'Status',
            render: (user) => (
              <StatusChip
                label={user.is_active ? 'active' : 'inactive'}
                tone={user.is_active ? 'green' : 'purple'}
              />
            ),
          },
          {
            key: 'actions',
            header: 'Actions',
            align: 'right',
            render: (user) => (
              <RowActions
                items={[
                  {
                    key: 'view',
                    label: 'View',
                    icon: <Eye size={16} />,
                    onClick: () => openView(user),
                  },
                  ...(canEdit
                    ? [
                        {
                          key: 'password',
                          label: 'Password',
                          icon: <KeyRound size={16} />,
                          onClick: () => openChangePassword(user),
                        },
                        {
                          key: 'force_logout',
                          label: 'Force Logout',
                          icon: <LogOut size={16} />,
                          onClick: () => void controlSession(user, 'force_logout'),
                          danger: true,
                        },
                        {
                          key: 'force_login',
                          label: 'Force Login',
                          icon: <LogIn size={16} />,
                          onClick: () => void controlSession(user, 'force_login'),
                        },
                      ]
                    : []),
                ]}
                onEdit={canEdit ? () => openEdit(user) : undefined}
                maxInline={5}
              />
            ),
          },
        ]}
        rows={list.rows}
        rowKey={(r) => r.id}
        page={list.page}
        perPage={list.perPage}
        total={list.total}
        onPageChange={list.setPage}
        onPerPageChange={list.setPerPage}
        emptyMessage="No users found."
      />

      <FormDialog
        open={showModal}
        title={isCreate ? 'Add New User' : 'Edit User'}
        onClose={() => setShowModal(false)}
        maxWidth="2xl"
        footer={
          <FormDialogFooter
            onCancel={() => setShowModal(false)}
            submitLabel={isCreate ? 'Create User' : 'Save User'}
            submitting={submitting}
            formId="user-form"
          />
        }
      >
        <form
          id="user-form"
          onSubmit={handleSave}
          className="space-y-4"
          autoComplete="off"
        >
          <div className="space-y-2">
            <div>
              <p className="text-sm font-medium">Photo</p>
              <p className="text-xs text-muted-foreground">
                JPG, PNG, or WebP — up to 5MB.
              </p>
            </div>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => pickAvatar(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              disabled={submitting}
              className="relative flex h-40 w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-muted/40 text-muted-foreground transition-colors hover:border-[#88b6ff] hover:bg-[#88b6ff]/10 disabled:opacity-60"
            >
              {avatarPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarPreview}
                  alt={fullName || 'User photo'}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="flex flex-col items-center gap-2 text-sm">
                  <ImagePlus size={28} />
                  Choose photo
                </span>
              )}
            </button>
            {avatarPreview && (
              <div className="flex justify-end">
                <PortButton variant="ghost" type="button" onClick={removeAvatar}>
                  <X size={14} />
                  Remove
                </PortButton>
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <InputField
                label="Full Name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="User full name"
                autoComplete="off"
                name="user_full_name"
              />
            </div>
            <InputField
              label="Email"
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={!isCreate}
              placeholder="user@example.com"
              autoComplete="off"
              name="user_email"
            />
            <PhoneField
              label="Phone"
              value={phone}
              onChange={setPhone}
              placeholder="+93…"
              autoComplete="off"
            />
            <Dropdown
              label="Role *"
              value={roleId}
              onChange={(next) => {
                setRoleId(next);
                const role = roles.find((r) => r.id === next);
                const key = String(role?.name || role?.slug || '')
                  .trim()
                  .toLowerCase()
                  .replace(/[\s-]+/g, '_');
                if (key === 'ceo' || key === 'super_admin' || key === 'superadmin') {
                  setTenantId('');
                  setBusinessId('');
                }
              }}
              options={roleOptions}
              placeholder="Select a Role"
              filter
            />
            <Dropdown
              label="Status *"
              value={status}
              onChange={(v) => setStatus(v as 'active' | 'inactive' | '')}
              options={statusOptions}
              placeholder="Select status"
            />
            {requiresTenant && canChooseTenant && (
              <div className={showBranchPicker ? undefined : 'sm:col-span-2'}>
                <Dropdown
                  label="Business / branch"
                  value={selectedBusinessId}
                  onChange={(value) => {
                    setBusinessId(value);
                    setTenantId(value);
                  }}
                  options={tenantOptions}
                  placeholder="Select a business"
                  filter
                  required
                />
              </div>
            )}
            {isCreate && requiresTenant && showBranchPicker && (
              <div className={canChooseTenant ? undefined : 'sm:col-span-2'}>
                <Dropdown
                  label="Branch"
                  value={selectedBranchId}
                  onChange={(value) => setTenantId(value || selectedBusinessId)}
                  options={branchOptions}
                  placeholder={selectedBusinessId ? 'Select a branch' : 'Select a business first'}
                  clearable
                />
              </div>
            )}
            {isCreate && (
              <>
                <PasswordField
                  label="Password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  placeholder="Min. 8 characters"
                  autoComplete="new-password"
                  name="user_password"
                />
                <PasswordField
                  label="Confirm Password"
                  required
                  value={passwordConfirm}
                  onChange={(e) => setPasswordConfirm(e.target.value)}
                  minLength={8}
                  placeholder="Repeat password"
                  autoComplete="new-password"
                  name="user_password_confirm"
                />
              </>
            )}
          </div>
          {error && <ErrorBanner message={error} />}
          {!isCreate && selectedUser && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <div>
                <h4 className="text-sm font-semibold">Change Password</h4>
                <p className="text-xs text-muted-foreground">
                  Set a new password for this user. They can sign in with it immediately.
                </p>
              </div>
              <PortButton variant="secondary" onClick={() => openChangePassword(selectedUser)}>
                <KeyRound size={16} />
                Change Password
              </PortButton>
            </div>
          )}
        </form>
      </FormDialog>

      <FormDialog
        open={showPasswordModal && Boolean(selectedUser)}
        title="Change Password"
        onClose={() => setShowPasswordModal(false)}
        maxWidth="md"
        footer={
          <FormDialogFooter
            onCancel={() => setShowPasswordModal(false)}
            submitLabel="Update Password"
            submitting={changingPassword}
            disabled={!newPassword.trim()}
            formId="password-form"
          />
        }
      >
        <form id="password-form" onSubmit={handleChangePassword} className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {selectedUser?.full_name || selectedUser?.email}
          </p>
          <PasswordField
            label="New Password"
            required
            autoFocus
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength={6}
            placeholder="Enter new password"
            hint="Minimum 6 characters. Old password is replaced immediately."
          />
          {passwordError && <ErrorBanner message={passwordError} />}
          {passwordSuccess && (
            <div className="rounded-lg border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-700 dark:text-green-400">
              {passwordSuccess}
            </div>
          )}
        </form>
      </FormDialog>

      <FormDialog
        open={showView && Boolean(selectedUser)}
        title="User Information"
        onClose={() => setShowView(false)}
        maxWidth="lg"
        footer={
          <>
            <PortButton
              variant="secondary"
              onClick={() => {
                if (!selectedUser) return;
                setShowView(false);
                openEdit(selectedUser);
              }}
            >
              Edit
            </PortButton>
            <PortButton variant="primary" onClick={() => setShowView(false)}>
              Close
            </PortButton>
          </>
        }
      >
        {selectedUser && (
          <>
            <div className="mb-6 flex flex-col items-center">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-border bg-accent text-3xl font-bold text-accent-foreground">
                {selectedUser.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={selectedUser.avatar_url}
                    alt={selectedUser.full_name || 'User photo'}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  (selectedUser.full_name || '?').charAt(0).toUpperCase()
                )}
              </div>
              <p className="mt-3 text-xl font-bold">{selectedUser.full_name}</p>
              <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-muted-foreground">Phone</dt>
                <dd className="font-medium">
                  <PhoneText value={selectedUser.phone} link />
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Role</dt>
                <dd className="font-medium">
                  {roleLabel(selectedUser.role_name || selectedUser.role || '—')}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Status</dt>
                <dd className="font-medium">{selectedUser.is_active ? 'active' : 'inactive'}</dd>
              </div>
            </dl>
          </>
        )}
      </FormDialog>
    </>
  );
}
