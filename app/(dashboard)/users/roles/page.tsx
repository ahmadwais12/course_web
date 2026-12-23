'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from '@/components/ui/Toast';
import { Eye, KeyRound, Shield } from 'lucide-react';
import type { PermissionRow, RoleRow } from '@/lib/rbac';
import { roleLabel } from '@/lib/rbac';
import {
  PERMISSION_MODULES,
  permissionAbility,
  permissionModule,
} from '@/lib/permission-modules';
import { allPortalPermissionModules } from '@/lib/portal-permissions';
import { useListQuery } from '@/hooks/useListQuery';
import { useModulePermissions } from '@/hooks/useModulePermissions';
import {
  Dropdown,
  ErrorBanner,
  FormDialog,
  FormDialogFooter,
  InputField,
  ListPageShell,
  MultiSelectField,
  PortButton,
  RowActions,
  SearchBar,
  StatusChip,
  TextAreaField,
} from '@/components/ports';

export default function RolesPage() {
  const { canCreate, canEdit, canDelete } = useModulePermissions('roles');
  const [items, setItems] = useState<RoleRow[]>([]);
  const [permissions, setPermissions] = useState<PermissionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [showAllPerms, setShowAllPerms] = useState(false);
  const [permsRole, setPermsRole] = useState<RoleRow | null>(null);
  const [editing, setEditing] = useState<RoleRow | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [selectedPermissionIds, setSelectedPermissionIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [assignRole, setAssignRole] = useState<RoleRow | null>(null);
  const [assignModule, setAssignModule] = useState('');
  const [assignSelectedIds, setAssignSelectedIds] = useState<string[]>([]);
  const [assignSearch, setAssignSearch] = useState('');
  const [assignSaving, setAssignSaving] = useState(false);
  const [assignError, setAssignError] = useState<string | null>(null);
  const [permissionFilter, setPermissionFilter] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');

  const permissionOptions = useMemo(
    () => permissions.map((p) => ({ value: p.id, label: p.name })),
    [permissions]
  );

  const moduleOptions = useMemo(() => {
    const seen = new Set<string>();
    const out: { value: string; label: string }[] = [];
    for (const item of [...PERMISSION_MODULES, ...allPortalPermissionModules()]) {
      if (seen.has(item.value)) continue;
      seen.add(item.value);
      out.push({ value: item.value, label: item.label });
    }
    return out;
  }, []);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [rolesRes, permsRes] = await Promise.all([
        fetch('/api/roles'),
        fetch('/api/permissions'),
      ]);
      const rolesData = await rolesRes.json();
      const permsData = await permsRes.json();
      if (!rolesRes.ok) throw new Error(rolesData.error || 'Failed to load roles');
      setItems(Array.isArray(rolesData) ? rolesData : []);
      setPermissions(Array.isArray(permsData) ? permsData : []);
      setError(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load';
      setError(message);
      setItems([]);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  const list = useListQuery({
    items: items as (RoleRow & Record<string, unknown>)[],
    searchKeys: ['name', 'slug', 'description'],
    filterKey: `${permissionFilter}|${moduleFilter}`,
    filterFn: (role) => {
      const perms = (role.permissions ?? []) as PermissionRow[];
      if (permissionFilter === 'assigned' && perms.length === 0) return false;
      if (permissionFilter === 'none' && perms.length > 0) return false;
      if (moduleFilter && !perms.some((perm) => permissionModule(perm.name) === moduleFilter)) {
        return false;
      }
      return true;
    },
  });

  const openAdd = () => {
    if (!canCreate) return;
    setEditing(null);
    setName('');
    setSlug('');
    setDescription('');
    setSelectedPermissionIds([]);
    setError(null);
    setShowDialog(true);
  };

  const openEdit = (role: RoleRow) => {
    setEditing(role);
    setName(role.name);
    setSlug(role.slug || role.name);
    setDescription(role.description || '');
    setSelectedPermissionIds((role.permissions ?? []).map((p) => p.id));
    setError(null);
    setShowDialog(true);
  };

  const openAllPermissions = (role: RoleRow) => {
    setPermsRole(role);
    setShowAllPerms(true);
  };

  const openAssign = (role: RoleRow) => {
    setAssignRole(role);
    setAssignModule('');
    setAssignSelectedIds([]);
    setAssignSearch('');
    setAssignError(null);
  };

  const closeAssign = () => {
    if (assignSaving) return;
    setAssignRole(null);
    setAssignModule('');
    setAssignSelectedIds([]);
    setAssignSearch('');
    setAssignError(null);
  };

  const modulePermissions = useMemo(() => {
    if (!assignModule) return [] as PermissionRow[];
    return permissions
      .filter((item) => permissionModule(item.name) === assignModule)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [permissions, assignModule]);

  const filteredModulePermissions = useMemo(() => {
    const q = assignSearch.trim().toLowerCase();
    if (!q) return modulePermissions;
    return modulePermissions.filter((item) => {
      const ability = permissionAbility(item.name).toLowerCase();
      return item.name.toLowerCase().includes(q) || ability.includes(q);
    });
  }, [modulePermissions, assignSearch]);

  useEffect(() => {
    if (!assignRole || !assignModule) {
      setAssignSelectedIds([]);
      return;
    }
    const ids = (assignRole.permissions ?? [])
      .filter((item) => permissionModule(item.name) === assignModule)
      .map((item) => item.id);
    setAssignSelectedIds(ids);
  }, [assignRole, assignModule]);

  const toggleAssignPermission = (id: string) => {
    setAssignSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAllModule = () => {
    setAssignSelectedIds(modulePermissions.map((item) => item.id));
  };

  const clearModule = () => {
    setAssignSelectedIds([]);
  };

  const saveAssignPermissions = async () => {
    if (!assignRole || !assignModule) return;
    setAssignSaving(true);
    setAssignError(null);
    try {
      const moduleIds = new Set(modulePermissions.map((item) => item.id));
      const kept = (assignRole.permissions ?? [])
        .map((item) => item.id)
        .filter((id) => !moduleIds.has(id));
      const next = [...kept, ...assignSelectedIds.filter((id) => moduleIds.has(id))];

      const res = await fetch(`/api/roles/${assignRole.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: assignRole.name,
          slug: assignRole.slug || assignRole.name,
          permissions: next,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to assign permissions');

      toast.success(`Permissions saved for ${roleLabel(assignRole.name)}`);

      const [rolesRes, permsRes] = await Promise.all([
        fetch('/api/roles'),
        fetch('/api/permissions'),
      ]);
      const rolesData = await rolesRes.json();
      const permsData = await permsRes.json();
      if (rolesRes.ok && Array.isArray(rolesData)) {
        setItems(rolesData);
        const updated = rolesData.find((item: RoleRow) => item.id === assignRole.id) as
          | RoleRow
          | undefined;
        if (updated) setAssignRole(updated);
      }
      if (permsRes.ok && Array.isArray(permsData)) setPermissions(permsData);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Save failed';
      setAssignError(message);
      toast.error(message);
    } finally {
      setAssignSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing && !canCreate) {
      const message = 'roles.create permission required';
      setError(message);
      toast.error(message);
      return;
    }
    if (!name.trim() || !slug.trim()) {
      const message = 'Role name and slug are required';
      setError(message);
      toast.error(message);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim() || null,
        permissions: selectedPermissionIds,
      };
      const res = await fetch(editing ? `/api/roles/${editing.id}` : '/api/roles', {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setShowDialog(false);
      toast.success(editing ? 'Role updated successfully' : 'Role created successfully');
      await fetchAll();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Save failed';
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (role: RoleRow) => {
    if (!confirm(`Delete role "${role.name}"?`)) return;
    try {
      const res = await fetch(`/api/roles/${role.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      toast.success(`Role "${role.name}" deleted`);
      await fetchAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const submitDisabled = submitting || !name.trim() || !slug.trim();
  const selectedModuleLabel =
    moduleOptions.find((item) => item.value === assignModule)?.label || assignModule;

  return (
    <>
      <ListPageShell
        title="Roles"
        description="Manage roles, then assign permissions by module — same flow as Karwann."
        primaryAction={canCreate ? { label: 'Add Role', onClick: openAdd } : undefined}
        search={list.search}
        onSearchChange={list.setSearch}
        searchPlaceholder="Search roles…"
        searchClassName="w-full sm:w-64 sm:max-w-xs sm:flex-none"
        filters={[
          {
            key: 'permissions',
            label: 'Permissions',
            value: permissionFilter,
            onChange: setPermissionFilter,
            options: [
              { value: 'assigned', label: 'Has permissions' },
              { value: 'none', label: 'No permissions' },
            ],
            placeholder: 'All roles',
          },
          {
            key: 'module',
            label: 'Module',
            value: moduleFilter,
            onChange: setModuleFilter,
            options: moduleOptions,
            placeholder: 'All modules',
          },
        ]}
        onResetFilters={() => {
          setPermissionFilter('');
          setModuleFilter('');
          list.reset();
        }}
        loading={loading}
        columns={[
          {
            key: 'name',
            header: 'Role Name',
            render: (role) => {
              const perms = role.permissions ?? [];
              return (
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                    <Shield size={14} className="text-primary-foreground" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-foreground">
                      {roleLabel(role.name)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {perms.length} permission{perms.length !== 1 ? 's' : ''}
                    </div>
                  </div>
                </div>
              );
            },
          },
          {
            key: 'description',
            header: 'Description',
            render: (role) => (
              <p className="m-0 max-w-xs text-sm text-muted-foreground">
                {role.description ? (
                  <span className="line-clamp-2">{role.description}</span>
                ) : (
                  <span className="text-muted-foreground/70">No description</span>
                )}
              </p>
            ),
          },
          {
            key: 'slug',
            header: 'Slug',
            render: (role) => (
              <code className="rounded border border-border bg-muted px-2 py-1 text-xs">
                {role.slug || role.name}
              </code>
            ),
          },
          {
            key: 'permissions',
            header: 'Permissions',
            render: (role) => {
              const perms = role.permissions ?? [];
              if (perms.length === 0) {
                return (
                  <span className="text-xs text-muted-foreground">No permissions assigned</span>
                );
              }
              return (
                <div className="flex max-w-xl flex-wrap gap-1.5">
                  {perms.slice(0, 3).map((p) => (
                    <StatusChip key={p.id} label={p.name} tone="blue" />
                  ))}
                  {perms.length > 3 && (
                    <button
                      type="button"
                      onClick={() => openAllPermissions(role)}
                      className="text-xs font-medium text-muted-foreground underline-offset-2 hover:underline"
                    >
                      +{perms.length - 3} more
                    </button>
                  )}
                </div>
              );
            },
          },
          {
            key: 'actions',
            header: 'Actions',
            align: 'center',
            render: (role) => (
              <div className="flex justify-center">
                <RowActions
                  items={[
                    ...(canEdit
                      ? [
                          {
                            key: 'assign',
                            label: 'Assign Permissions',
                            icon: <KeyRound size={16} />,
                            onClick: () => openAssign(role),
                          },
                        ]
                      : []),
                    {
                      key: 'view',
                      label: 'View Permissions',
                      icon: <Eye size={16} />,
                      onClick: () => openAllPermissions(role),
                    },
                  ]}
                  onEdit={canEdit ? () => openEdit(role) : undefined}
                  onDelete={canDelete ? () => handleDelete(role) : undefined}
                />
              </div>
            ),
          },
        ]}
        rows={list.rows as RoleRow[]}
        rowKey={(role) => role.id}
        page={list.page}
        perPage={list.perPage}
        total={list.total}
        onPageChange={list.setPage}
        onPerPageChange={list.setPerPage}
        emptyMessage="No roles yet. Run sql/migrate_profiles_to_users_and_roles.sql first."
      >
        {error && !showDialog && !assignRole && <ErrorBanner message={error} />}
      </ListPageShell>

      <FormDialog
        open={showDialog}
        title={editing ? 'Edit Role' : 'Add New Role'}
        onClose={() => setShowDialog(false)}
        maxWidth="2xl"
        footer={
          <FormDialogFooter
            onCancel={() => setShowDialog(false)}
            submitLabel={editing ? 'Update Role' : 'Create Role'}
            submitting={submitting}
            disabled={submitDisabled}
            formId="role-form"
          />
        }
      >
        <form id="role-form" onSubmit={handleSubmit} className="space-y-4">
          <InputField
            label="Role Name"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!editing) {
                setSlug(
                  e.target.value
                    .trim()
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '_')
                    .replace(/^_+|_+$/g, '')
                );
              }
            }}
            placeholder="Enter role name (e.g., Branch Manager)"
          />
          <InputField
            label="Slug"
            required
            value={slug}
            onChange={(e) =>
              setSlug(e.target.value.trim().toLowerCase().replace(/[^a-z0-9_]+/g, '_'))
            }
            placeholder="e.g. branch_manager, cashier"
          />
          <TextAreaField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this role responsible for? (e.g., runs day-to-day branch operations and approves expenses)"
            hint="Optional — shown in the roles table so other admins know what the role is for."
          />
          {editing && <InputField label="Role ID" value={editing.id} disabled />}
          <MultiSelectField
            label="Permissions"
            value={selectedPermissionIds}
            onChange={setSelectedPermissionIds}
            options={permissionOptions}
            placeholder="Optional — or use Assign Permissions by module"
            filterPlaceholder="Search permissions…"
            clearable
            maxSelectedLabels={5}
          />
          {error && showDialog && <ErrorBanner message={error} />}
        </form>
      </FormDialog>

      <FormDialog
        open={Boolean(assignRole)}
        title="Assign Permissions"
        onClose={closeAssign}
        maxWidth="lg"
        footer={
          <FormDialogFooter
            onCancel={closeAssign}
            submitLabel={assignSaving ? 'Saving…' : 'Save'}
            submitting={assignSaving}
            disabled={assignSaving || !assignModule}
            formId="assign-permissions-form"
          />
        }
      >
        <form
          id="assign-permissions-form"
          onSubmit={(e) => {
            e.preventDefault();
            void saveAssignPermissions();
          }}
          className="space-y-4"
        >
          {assignRole ? (
            <div className="flex flex-wrap items-center gap-2">
              <StatusChip label={roleLabel(assignRole.name)} tone="blue" />
              <span className="text-xs text-muted-foreground">
                {(assignRole.permissions ?? []).length} permissions assigned
              </span>
            </div>
          ) : null}

          <Dropdown
            label="Module"
            value={assignModule}
            onChange={setAssignModule}
            options={moduleOptions}
            placeholder="Select module"
            clearable
          />

          {!assignModule ? (
            <div className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-8 text-center">
              <p className="m-0 text-sm font-semibold text-foreground">Choose a module</p>
              <p className="m-0 mt-1 text-xs text-muted-foreground">
                Select a module to view and assign its permissions.
              </p>
            </div>
          ) : (
            <div className="space-y-3 rounded-xl border border-border p-3 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="m-0 text-sm font-semibold">{selectedModuleLabel}</p>
                  <p className="m-0 text-xs text-muted-foreground">
                    {assignSelectedIds.length}/{modulePermissions.length} selected
                  </p>
                </div>
                <div className="flex gap-2">
                  <PortButton
                    type="button"
                    variant="ghost"
                    className="h-8 px-2.5 text-xs"
                    disabled={!modulePermissions.length}
                    onClick={selectAllModule}
                  >
                    Select All
                  </PortButton>
                  <PortButton
                    type="button"
                    variant="ghost"
                    className="h-8 px-2.5 text-xs"
                    disabled={!assignSelectedIds.length}
                    onClick={clearModule}
                  >
                    Clear
                  </PortButton>
                </div>
              </div>

              {modulePermissions.length > 0 ? (
                <SearchBar
                  value={assignSearch}
                  onChange={setAssignSearch}
                  placeholder="Search permissions…"
                />
              ) : null}

              {modulePermissions.length === 0 ? (
                <p className="m-0 text-sm text-muted-foreground">
                  No permissions for this module yet. Create them first in Users → Permissions.
                </p>
              ) : filteredModulePermissions.length === 0 ? (
                <p className="m-0 text-sm text-muted-foreground">No matching permissions.</p>
              ) : (
                <div className="max-h-72 space-y-1.5 overflow-auto">
                  {filteredModulePermissions.map((perm) => {
                    const checked = assignSelectedIds.includes(perm.id);
                    return (
                      <label
                        key={perm.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 transition ${
                          checked
                            ? 'border-[#88b6ff]/50 bg-[#88b6ff]/10'
                            : 'border-border hover:bg-muted/40'
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="mt-1"
                          checked={checked}
                          onChange={() => toggleAssignPermission(perm.id)}
                        />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold capitalize">
                            {permissionAbility(perm.name) || perm.name}
                          </span>
                          <code className="text-xs text-muted-foreground">{perm.name}</code>
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {assignError ? <ErrorBanner message={assignError} /> : null}
        </form>
      </FormDialog>

      <FormDialog
        open={showAllPerms && Boolean(permsRole)}
        title={permsRole ? `${roleLabel(permsRole.name)} — All Permissions` : 'Permissions'}
        onClose={() => setShowAllPerms(false)}
        maxWidth="2xl"
      >
        {(permsRole?.permissions ?? []).length === 0 ? (
          <p className="text-sm text-muted-foreground">No permissions assigned</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(permsRole?.permissions ?? []).map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm"
              >
                <Shield size={14} className="shrink-0 text-primary" />
                <span className="font-medium">{p.name}</span>
              </div>
            ))}
          </div>
        )}
      </FormDialog>
    </>
  );
}
