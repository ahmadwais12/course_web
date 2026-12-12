'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from '@/components/ui/Toast';
import type { PermissionRow } from '@/lib/rbac';
import {
  DEFAULT_PERMISSION_ACTIONS,
  PERMISSION_MODULES,
  isModulePermissionName,
  permissionAbility,
  permissionModule,
} from '@/lib/permission-modules';
import { allPortalPermissionModules } from '@/lib/portal-permissions';
import { useListQuery } from '@/hooks/useListQuery';
import { useModulePermissions } from '@/hooks/useModulePermissions';
import {
  ConfirmDialog,
  Dropdown,
  ErrorBanner,
  FormDialog,
  FormDialogFooter,
  InputField,
  ListPageShell,
  PortButton,
  RowActions,
} from '@/components/ports';

type ListedPermission = PermissionRow & { module: string; ability: string };

export default function PermissionsPage() {
  const { canCreate, canDelete } = useModulePermissions('permissions');
  const [permissions, setPermissions] = useState<PermissionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [moduleFilter, setModuleFilter] = useState('');
  const [pendingPermission, setPendingPermission] = useState<ListedPermission | null>(null);

  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [formModule, setFormModule] = useState('');
  const [defaultActions, setDefaultActions] = useState<string[]>([...DEFAULT_PERMISSION_ACTIONS]);
  const [customActions, setCustomActions] = useState<string[]>([]);
  const [customActionInput, setCustomActionInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/permissions');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load permissions');
      setPermissions(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const listed = useMemo<ListedPermission[]>(
    () =>
      permissions.map((item) => ({
        ...item,
        module: permissionModule(item.name) || 'Other',
        ability: permissionAbility(item.name),
      })),
    [permissions]
  );

  const filtered = useMemo(
    () => (moduleFilter ? listed.filter((item) => item.module === moduleFilter) : listed),
    [listed, moduleFilter]
  );

  const list = useListQuery({
    items: filtered as (ListedPermission & Record<string, unknown>)[],
    searchKeys: ['name', 'module', 'ability'],
  });

  const catalogModules = useMemo(() => {
    const seen = new Set<string>();
    const out: { value: string; label: string }[] = [];
    for (const item of [...PERMISSION_MODULES, ...allPortalPermissionModules()]) {
      if (seen.has(item.value)) continue;
      seen.add(item.value);
      out.push({ value: item.value, label: item.label });
    }
    return out;
  }, []);

  const moduleOptions = useMemo(
    () => [{ value: '', label: 'All modules' }, ...catalogModules],
    [catalogModules]
  );

  const previewNames = useMemo(() => {
    if (!formModule) return [] as string[];
    const actions = [...new Set([...defaultActions, ...customActions].filter(Boolean))];
    return actions.map((action) => `${formModule}.${action}`);
  }, [formModule, defaultActions, customActions]);

  const resetCreateForm = () => {
    setFormModule('');
    setDefaultActions([...DEFAULT_PERMISSION_ACTIONS]);
    setCustomActions([]);
    setCustomActionInput('');
    setFormError(null);
  };

  const openCreate = () => {
    resetCreateForm();
    setShowCreate(true);
  };

  const addCustomAction = () => {
    const action = customActionInput
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '');
    if (!action) return;
    setCustomActions((prev) => (prev.includes(action) ? prev : [...prev, action]));
    setCustomActionInput('');
  };

  const toggleDefaultAction = (action: string) => {
    setDefaultActions((prev) =>
      prev.includes(action) ? prev.filter((item) => item !== action) : [...prev, action]
    );
  };

  const createPermissions = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (!formModule) {
      setFormError('Please select a module.');
      return;
    }
    if (!previewNames.length) {
      setFormError('Select at least one default action or add a custom action.');
      return;
    }
    for (const name of previewNames) {
      if (!isModulePermissionName(name)) {
        setFormError(`Invalid permission name: ${name}`);
        return;
      }
    }

    setSaving(true);
    try {
      const res = await fetch('/api/permissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          module: formModule,
          actions: previewNames.map((name) => name.split('.').slice(1).join('.')),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');

      const createdCount = Array.isArray(data.created) ? data.created.length : data?.id ? 1 : 0;
      const skippedCount = Array.isArray(data.skipped) ? data.skipped.length : 0;
      if (createdCount > 0) {
        toast.success(
          createdCount === 1
            ? 'Permission created'
            : `${createdCount} permissions created${skippedCount ? ` (${skippedCount} already existed)` : ''}`
        );
      } else {
        toast.success(data.message || 'All selected permissions already exist');
      }
      setShowCreate(false);
      resetCreateForm();
      await load();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Save failed';
      setFormError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const removePermission = async (item: ListedPermission) => {
    const res = await fetch(`/api/permissions/${item.id}`, { method: 'DELETE' });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast.error(data.error || 'Delete failed');
      return;
    }
    toast.success('Permission deleted');
    await load();
  };

  const seedDefaults = async () => {
    if (seeding) return;
    setSeeding(true);
    try {
      const res = await fetch('/api/permissions/seed', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Seed failed');
      toast.success(
        data.message ||
          `Seeded defaults; CEO now has all permissions (${data.permissionsGranted ?? ''})`
      );
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Seed failed');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <>
      <ListPageShell
        title="Permissions"
        description="Karwann-style module permissions (create, edit, delete, view). Assign to roles from Users → Roles. CEO always gets every permission."
        pill={`${list.total} TOTAL`}
        primaryAction={
          canCreate ? { label: 'Add permission', onClick: openCreate } : undefined
        }
        secondaryActions={
          canCreate ? (
            <PortButton variant="secondary" onClick={seedDefaults} disabled={seeding || loading}>
              {seeding ? 'Seeding…' : 'Seed page CRUD + CEO'}
            </PortButton>
          ) : undefined
        }
        search={list.search}
        onSearchChange={list.setSearch}
        searchPlaceholder="Search permissions…"
        filters={[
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
          setModuleFilter('');
          list.reset();
        }}
        loading={loading}
        columns={[
          {
            key: 'name',
            header: 'Name',
            render: (row) => (
              <code className="rounded border border-border bg-muted px-2 py-0.5 text-xs">
                {(row as ListedPermission).name}
              </code>
            ),
          },
          {
            key: 'module',
            header: 'Module',
            render: (row) => {
              const key = (row as ListedPermission).module;
              return (
                PERMISSION_MODULES.find((item) => item.value === key)?.label || key || 'Other'
              );
            },
          },
          {
            key: 'ability',
            header: 'Action',
            render: (row) => (row as ListedPermission).ability || '—',
          },
          {
            key: 'actions',
            header: 'Actions',
            align: 'right',
            render: (row) => (
              <div className="flex justify-end">
                <RowActions
                  onDelete={
                    canDelete
                      ? () => setPendingPermission(row as ListedPermission)
                      : undefined
                  }
                />
              </div>
            ),
          },
        ]}
        rows={list.rows}
        rowKey={(row) => String((row as ListedPermission).id)}
        page={list.page}
        perPage={list.perPage}
        total={list.total}
        onPageChange={list.setPage}
        onPerPageChange={list.setPerPage}
        emptyMessage="No permissions yet. Add the first module permissions."
      >
        {error ? <ErrorBanner message={error} /> : null}
      </ListPageShell>

      <FormDialog
        open={showCreate}
        title="Add permission"
        onClose={() => {
          if (saving) return;
          setShowCreate(false);
          resetCreateForm();
        }}
        maxWidth="lg"
        footer={
          <FormDialogFooter
            onCancel={() => {
              setShowCreate(false);
              resetCreateForm();
            }}
            submitLabel={saving ? 'Saving…' : 'Save'}
            submitting={saving}
            disabled={saving || !previewNames.length}
            formId="create-permissions-form"
          />
        }
      >
        <form id="create-permissions-form" onSubmit={createPermissions} className="space-y-5">
          <section className="space-y-3">
            <div>
              <p className="m-0 text-sm font-semibold text-foreground">1. Select module</p>
              <p className="m-0 text-xs text-muted-foreground">
                Choose the area these permissions will control.
              </p>
            </div>
            <Dropdown
              label="Module"
              value={formModule}
              onChange={setFormModule}
              options={catalogModules}
              placeholder="Select module"
              clearable
            />
          </section>

          <section className="space-y-3">
            <div>
              <p className="m-0 text-sm font-semibold text-foreground">2. Choose actions</p>
              <p className="m-0 text-xs text-muted-foreground">
                Select standard actions or add a custom action below.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {DEFAULT_PERMISSION_ACTIONS.map((action) => (
                <label
                  key={action}
                  className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm capitalize"
                >
                  <input
                    type="checkbox"
                    checked={defaultActions.includes(action)}
                    onChange={() => toggleDefaultAction(action)}
                  />
                  {action}
                </label>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <div>
              <p className="m-0 text-sm font-semibold text-foreground">3. Custom actions</p>
              <p className="m-0 text-xs text-muted-foreground">
                Add a specific capability, such as export.
              </p>
            </div>
            <div className="flex gap-2">
              <InputField
                label="Custom permission name"
                value={customActionInput}
                onChange={(e) => setCustomActionInput(e.target.value)}
                placeholder="e.g. export"
                containerClassName="flex-1"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomAction();
                  }
                }}
              />
              <PortButton type="button" variant="secondary" className="mt-6" onClick={addCustomAction}>
                Add
              </PortButton>
            </div>
            {customActions.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {customActions.map((action) => (
                  <button
                    key={action}
                    type="button"
                    className="inline-flex items-center gap-2 rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-semibold"
                    onClick={() =>
                      setCustomActions((prev) => prev.filter((item) => item !== action))
                    }
                  >
                    {action}
                    <span aria-hidden>×</span>
                  </button>
                ))}
              </div>
            ) : null}
          </section>

          <section className="space-y-2">
            <p className="m-0 text-sm font-semibold text-foreground">Preview</p>
            <div className="max-h-40 overflow-auto rounded-xl border border-border bg-muted/40 p-3">
              {previewNames.length ? (
                previewNames.map((name) => (
                  <code key={name} className="mb-1 block text-xs">
                    {name}
                  </code>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">—</span>
              )}
            </div>
            <p className="m-0 text-xs text-muted-foreground">
              {previewNames.length} permission(s) will be created
            </p>
          </section>

          {formError ? <p className="m-0 text-sm text-destructive">{formError}</p> : null}
        </form>
      </FormDialog>

      <ConfirmDialog
        open={Boolean(pendingPermission)}
        title="Delete permission"
        message={pendingPermission ? `Delete permission ${pendingPermission.name}?` : ''}
        onClose={() => setPendingPermission(null)}
        onConfirm={async () => {
          if (!pendingPermission) return;
          const item = pendingPermission;
          setPendingPermission(null);
          await removePermission(item);
        }}
      />
    </>
  );
}
