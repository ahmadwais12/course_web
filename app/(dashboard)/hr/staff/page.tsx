'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ConfirmDialog,
  Dropdown,
  ErrorBanner,
  FormDialog,
  FormDialogFooter,
  ImageThumbs,
  InputField,
  ListPageShell,
  RowActions,
  StatCard,
  StatusChip,
  statusToneFromValue,
} from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import { useListQuery } from '@/hooks/useListQuery';
import { useModulePermissions } from '@/hooks/useModulePermissions';
import { usePermissions } from '@/context/PermissionsContext';
import { BRANCH_ASSIGN_PERMISSION } from '@/lib/branch-assign';
import { isPlatformRole } from '@/lib/platform-access';
import { dateLabel, money } from '@/lib/display';

type EmployeeKind = 'staff' | 'teacher';

type StaffRow = {
  id: string;
  recordId: string;
  kind: EmployeeKind;
  name: string;
  code: string | null;
  role: string;
  designation: string | null;
  department: string | null;
  departmentId: string | null;
  email: string | null;
  phone: string | null;
  salary: number;
  salaryCurrencyCode: string;
  salaryExchangeRate: number;
  salaryBaseAmount: number;
  salaryBaseCurrencyCode: string;
  status: string;
  joinDate: string | null;
  contractType: string;
  specialization: string | null;
  photoUrl: string | null;
};

type Summary = {
  total: number;
  active: number;
  teachers: number;
  staff: number;
  monthlySalary: number;
  baseCurrencyCode: string;
};

type Department = { id: string; name: string; tenantId?: string | null };
type OrgUnit = {
  id: string;
  name?: string | null;
  organization_type?: string | null;
  parent_name?: string | null;
  parent_tenant_id?: string | null;
};

const KIND_LABEL: Record<EmployeeKind, string> = {
  staff: 'Non-teaching',
  teacher: 'Teaching',
};

const CONTRACT_TYPES = [
  { value: 'full-time', label: 'Full time' },
  { value: 'part-time', label: 'Part time' },
  { value: 'contract', label: 'Contract' },
  { value: 'temporary', label: 'Temporary' },
];

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'on_leave', label: 'On leave' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'resigned', label: 'Resigned' },
  { value: 'terminated', label: 'Terminated' },
];

const blankForm = () => ({
  kind: 'staff' as EmployeeKind,
  tenantId: '',
  fullName: '',
  employeeCode: '',
  email: '',
  phone: '',
  designation: '',
  department: '',
  departmentId: '',
  specialization: '',
  salary: '',
  salaryCurrencyCode: 'AFN',
  salaryExchangeRate: '1',
  joinDate: '',
  contractType: 'contract',
  status: 'active',
});

type FormState = ReturnType<typeof blankForm>;

export default function HrStaffPage() {
  const { role, loading: permissionsLoading, can } = usePermissions();
  const canChooseTenant = !permissionsLoading && isPlatformRole(role);
  const showBranchPicker = !permissionsLoading && can(BRANCH_ASSIGN_PERMISSION);
  const [items, setItems] = useState<StaffRow[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [orgUnits, setOrgUnits] = useState<OrgUnit[]>([]);
  const [ownTenantId, setOwnTenantId] = useState('');
  const [summary, setSummary] = useState<Summary | null>(null);
  const [baseCurrencyCode, setBaseCurrencyCode] = useState('AFN');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [kind, setKind] = useState('');
  const [department, setDepartment] = useState('');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<StaffRow | null>(null);
  const [form, setForm] = useState<FormState>(blankForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState<StaffRow | null>(null);
  const [businessId, setBusinessId] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [res, unitsRes, abilitiesRes] = await Promise.all([
        fetch('/api/hr/staff'),
        fetch('/api/organization/units'),
        fetch('/api/abilities'),
      ]);
      const data = await res.json();
      const unitsData = await unitsRes.json();
      const abilitiesData = abilitiesRes.ok ? await abilitiesRes.json() : null;
      if (!res.ok) throw new Error(data.error || 'Failed to load staff');
      setItems(Array.isArray(data.rows) ? data.rows : []);
      setDepartments(Array.isArray(data.departments) ? data.departments : []);
      setOrgUnits(Array.isArray(unitsData) ? unitsData : []);
      setOwnTenantId(
        abilitiesData && typeof abilitiesData.tenantId === 'string' ? abilitiesData.tenantId : ''
      );
      setSummary(data.summary ?? null);
      setBaseCurrencyCode(data.baseCurrencyCode || 'AFN');
      setError(null);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Failed to load staff';
      setItems([]);
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const { canCreate, canEdit, canDelete } = useModulePermissions('staff');

  useEffect(() => {
    if (!dialogOpen || editing || canChooseTenant) return;
    if (ownTenantId && !form.tenantId) {
      setForm((prev) => ({ ...prev, tenantId: ownTenantId }));
    }
  }, [dialogOpen, editing, canChooseTenant, ownTenantId, form.tenantId]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...blankForm(),
      tenantId: canChooseTenant
        ? ''
        : ownTenantId || (orgUnits.length === 1 ? orgUnits[0].id : ''),
      salaryCurrencyCode: baseCurrencyCode,
      salaryExchangeRate: '1',
    });
    setBusinessId('');
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (row: StaffRow) => {
    setEditing(row);
    setForm({
      kind: row.kind,
      tenantId: '',
      fullName: row.name,
      employeeCode: row.code ?? '',
      email: row.email ?? '',
      phone: row.phone ?? '',
      designation: row.kind === 'staff' ? row.designation ?? '' : '',
      department: row.kind === 'staff' ? row.department ?? '' : '',
      departmentId: row.kind === 'teacher' ? row.departmentId ?? '' : '',
      specialization: row.specialization ?? '',
      salary: String(row.salary || ''),
      salaryCurrencyCode: row.salaryCurrencyCode || baseCurrencyCode,
      salaryExchangeRate: String(row.salaryExchangeRate || 1),
      joinDate: row.joinDate ?? '',
      contractType: row.contractType.toLowerCase().replaceAll('_', '-'),
      status: row.status,
    });
    setFormError(null);
    setDialogOpen(true);
  };

  const changeSalaryCurrency = async (currencyCode: string) => {
    setForm((current) => ({ ...current, salaryCurrencyCode: currencyCode, salaryExchangeRate: currencyCode === baseCurrencyCode ? '1' : '' }));
    if (currencyCode === baseCurrencyCode) return;
    try {
      const params = new URLSearchParams({ from: currencyCode, to: baseCurrencyCode, date: new Date().toISOString().slice(0, 10) });
      const response = await fetch(`/api/finance/exchange-rates?${params.toString()}`);
      const data = await response.json();
      if (response.ok && data.rate) setForm((current) => ({ ...current, salaryExchangeRate: String(data.rate) }));
    } catch {
      // The exchange rate can be entered manually if no saved rate is available.
    }
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.fullName.trim()) {
      setFormError('Enter the employee name.');
      return;
    }
    if (!editing && !form.tenantId) {
      setFormError(
        canChooseTenant
          ? 'Select a business or branch.'
          : 'Your account is not assigned to a business or branch.'
      );
      return;
    }

    const payload = {
      kind: form.kind,
      tenantId: form.tenantId || null,
      fullName: form.fullName,
      employeeCode: form.employeeCode || null,
      email: form.email || null,
      phone: form.phone || null,
      designation: form.kind === 'staff' ? form.designation || null : undefined,
      department: form.kind === 'staff' ? form.department || null : undefined,
      specialization: form.kind === 'teacher' ? form.specialization || null : undefined,
      departmentId: form.kind === 'teacher' ? form.departmentId || null : undefined,
      salary: form.salary || '0',
      salaryCurrencyCode: form.salaryCurrencyCode,
      salaryExchangeRate: form.salaryExchangeRate,
      joinDate: form.joinDate || null,
      contractType: form.contractType,
      status: form.status,
    };

    setSubmitting(true);
    setFormError(null);
    try {
      const res = await fetch(
        editing ? `/api/hr/staff/${editing.recordId}?kind=${editing.kind}` : '/api/hr/staff',
        {
          method: editing ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to save employee');
      toast.success(editing ? 'Employee updated.' : 'Employee added.');
      setDialogOpen(false);
      setEditing(null);
      await load();
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Failed to save employee';
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/hr/staff/${deleting.recordId}?kind=${deleting.kind}`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to delete employee');
      toast.success('Employee removed.');
      setDeleting(null);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete employee');
    } finally {
      setSubmitting(false);
    }
  };

  const filterFn = useCallback(
    (item: StaffRow) =>
      (!status || item.status === status) &&
      (!kind || item.kind === kind) &&
      (!department || item.department === department),
    [status, kind, department]
  );

  const list = useListQuery({
    items: items as (StaffRow & Record<string, unknown>)[],
    searchKeys: ['name', 'code', 'role', 'email', 'department'],
    filterKey: `${status}|${kind}|${department}`,
    filterFn: filterFn as (item: StaffRow & Record<string, unknown>) => boolean,
  });

  const statusOptions = useMemo(() => {
    const set = new Set(items.map((item) => item.status).filter(Boolean));
    return [...set].map((value) => ({
      value,
      label: STATUS_OPTIONS.find((option) => option.value === value)?.label ?? value.replaceAll('_', ' '),
    }));
  }, [items]);

  const departmentOptions = useMemo(() => {
    const set = new Set(items.map((item) => item.department).filter(Boolean) as string[]);
    return [...set].sort().map((value) => ({ value, label: value }));
  }, [items]);

  const selectedBusinessId = canChooseTenant ? businessId : ownTenantId;
  const selectedBranchId =
    form.tenantId && selectedBusinessId && form.tenantId !== selectedBusinessId
      ? form.tenantId
      : '';
  const orgUnitOptions = useMemo(
    () =>
      orgUnits
        .filter(
          (row) =>
            String(row.organization_type || '').toLowerCase() !== 'branch' && !row.parent_tenant_id
        )
        .map((row) => ({ value: row.id, label: row.name || row.id })),
    [orgUnits]
  );
  const branchOptions = useMemo(() => {
    const parentId = selectedBusinessId;
    if (!parentId) return [];
    return orgUnits
      .filter((row) => {
        const isBranch =
          String(row.organization_type || '').toLowerCase() === 'branch' ||
          Boolean(row.parent_tenant_id);
        return isBranch && row.parent_tenant_id === parentId;
      })
      .map((row) => ({
        value: row.id,
        label: row.parent_name
          ? `${row.name || row.id} · ${row.parent_name}`
          : row.name || row.id,
      }));
  }, [orgUnits, selectedBusinessId]);

  const departmentSelectOptions = useMemo(
    () =>
      departments
        .filter((row) => !form.tenantId || !row.tenantId || row.tenantId === form.tenantId)
        .map((row) => ({ value: row.id, label: row.name })),
    [departments, form.tenantId]
  );

  return (
    <>
      <ListPageShell
        title="Staff Directory"
        description="Employees and teachers with roles, departments, and salaries"
        primaryAction={
          canCreate ? { label: 'Add employee', onClick: openCreate } : undefined
        }
        search={list.search}
        onSearchChange={list.setSearch}
        searchPlaceholder="Search name, role, code, or email…"
        onResetFilters={() => {
          list.reset();
          setStatus('');
          setKind('');
          setDepartment('');
        }}
        filters={[
          {
            key: 'status',
            label: 'Status',
            value: status,
            options: statusOptions,
            onChange: setStatus,
          },
          {
            key: 'kind',
            label: 'Employee type',
            value: kind,
            options: [
              { value: 'teacher', label: 'Teaching' },
              { value: 'staff', label: 'Non-teaching' },
            ],
            onChange: setKind,
          },
          {
            key: 'department',
            label: 'Department',
            value: department,
            options: departmentOptions,
            onChange: setDepartment,
          },
        ]}
        loading={loading}
        columns={[
          {
            key: 'images',
            header: 'Images',
            className: 'w-[7rem]',
            render: (r) => <ImageThumbs images={[r.photoUrl]} alt={r.name} />,
          },
          {
            key: 'name',
            header: 'Employee',
            render: (r) => (
              <div>
                <div className="font-semibold">{r.name}</div>
                <div className="text-xs text-muted-foreground">
                  {[r.code, r.email].filter(Boolean).join(' · ') || '—'}
                </div>
              </div>
            ),
          },
          {
            key: 'role',
            header: 'Role',
            render: (r) => (
              <div>
                <div>{r.role}</div>
                <div className="text-[11px] text-muted-foreground">{KIND_LABEL[r.kind]}</div>
              </div>
            ),
          },
          { key: 'department', header: 'Department', render: (r) => r.department || '—' },
          {
            key: 'salary',
            header: 'Salary',
            align: 'right',
            render: (r) => money(r.salary, r.salaryCurrencyCode),
          },
          { key: 'joinDate', header: 'Joined', render: (r) => dateLabel(r.joinDate) },
          {
            key: 'status',
            header: 'Status',
            render: (r) => (
              <StatusChip label={r.status.replaceAll('_', ' ')} tone={statusToneFromValue(r.status)} />
            ),
          },
          {
            key: 'actions',
            header: '',
            align: 'right',
            render: (r) => (
              <RowActions
                onEdit={canEdit ? () => openEdit(r) : undefined}
                onDelete={canDelete ? () => setDeleting(r) : undefined}
              />
            ),
          },
        ]}
        rows={list.rows as StaffRow[]}
        rowKey={(r) => r.id}
        page={list.page}
        perPage={list.perPage}
        total={list.total}
        onPageChange={list.setPage}
        onPerPageChange={list.setPerPage}
        emptyMessage="No staff records yet."
      >
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Employees" value={summary?.total ?? 0} accent="blue" />
          <StatCard label="Active" value={summary?.active ?? 0} accent="green" />
          <StatCard
            label="Teaching / non-teaching"
            value={`${summary?.teachers ?? 0} / ${summary?.staff ?? 0}`}
            accent="purple"
          />
          <StatCard label="Monthly salary bill" value={money(summary?.monthlySalary ?? 0, baseCurrencyCode)} accent="gold" />
        </div>
        {error && <ErrorBanner message={error} />}
      </ListPageShell>

      <FormDialog
        open={dialogOpen}
        title={editing ? 'Edit Employee' : 'New Employee'}
        onClose={() => {
          if (submitting) return;
          setDialogOpen(false);
          setEditing(null);
        }}
        maxWidth="2xl"
      >
        <form id="employee-form" className="space-y-4" onSubmit={submit}>
          {!editing && canChooseTenant ? (
            <Dropdown
              label="Business / branch"
              value={selectedBusinessId}
              onChange={(value) => {
                setBusinessId(value);
                setForm((prev) => ({ ...prev, tenantId: value, departmentId: '' }));
              }}
              options={orgUnitOptions}
              placeholder={
                orgUnitOptions.length
                  ? 'Search and select a business'
                  : 'No businesses found'
              }
              required
            />
          ) : null}
          {!editing && showBranchPicker ? (
            <Dropdown
              label="Branch"
              value={selectedBranchId}
              onChange={(value) =>
                setForm((prev) => ({
                  ...prev,
                  tenantId: value || selectedBusinessId,
                  departmentId: '',
                }))
              }
              options={branchOptions}
              placeholder={selectedBusinessId ? 'Select a branch' : 'Select a business first'}
              clearable
            />
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <Dropdown
              label="Employee type"
              value={form.kind}
              onChange={(value) =>
                setForm((prev) => ({ ...prev, kind: value === 'teacher' ? 'teacher' : 'staff' }))
              }
              options={[
                { value: 'staff', label: 'Non-teaching staff' },
                { value: 'teacher', label: 'Teacher' },
              ]}
              disabled={Boolean(editing)}
              required
            />
            <InputField
              label="Full name"
              value={form.fullName}
              onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))}
              required
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <InputField
              label="Employee code"
              value={form.employeeCode}
              onChange={(e) => setForm((prev) => ({ ...prev, employeeCode: e.target.value }))}
              hint={editing ? undefined : 'Leave blank to generate one automatically.'}
            />
            <InputField
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <InputField
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
            />
            {form.kind === 'staff' ? (
              <InputField
                label="Designation"
                value={form.designation}
                onChange={(e) => setForm((prev) => ({ ...prev, designation: e.target.value }))}
                placeholder="e.g. Accountant"
              />
            ) : (
              <InputField
                label="Specialization"
                value={form.specialization}
                onChange={(e) => setForm((prev) => ({ ...prev, specialization: e.target.value }))}
                placeholder="e.g. Mathematics"
              />
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {form.kind === 'staff' ? (
              <InputField
                label="Department"
                value={form.department}
                onChange={(e) => setForm((prev) => ({ ...prev, department: e.target.value }))}
                placeholder="e.g. Finance"
              />
            ) : (
              <Dropdown
                label="Department"
                value={form.departmentId}
                onChange={(value) => setForm((prev) => ({ ...prev, departmentId: value }))}
                options={departmentSelectOptions}
                placeholder="Select department"
                clearable
              />
            )}
            <InputField
              label={`Monthly salary (${form.salaryCurrencyCode})`}
              type="number"
              min="0"
              step="0.00000001"
              value={form.salary}
              onChange={(e) => setForm((prev) => ({ ...prev, salary: e.target.value }))}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Dropdown
              label="Salary currency"
              value={form.salaryCurrencyCode}
              onChange={(value) => void changeSalaryCurrency(value)}
              options={[{ value: 'AFN', label: 'AFN — Afghan Afghani' }, { value: 'USD', label: 'USD — US Dollar' }]}
              required
            />
            <InputField
              label={`Exchange rate (1 ${form.salaryCurrencyCode} = ? ${baseCurrencyCode})`}
              type="number"
              min="0"
              step="0.00000001"
              value={form.salaryExchangeRate}
              onChange={(e) => setForm((prev) => ({ ...prev, salaryExchangeRate: e.target.value }))}
              disabled={form.salaryCurrencyCode === baseCurrencyCode}
              required
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <InputField
              label="Join date"
              type="date"
              value={form.joinDate}
              onChange={(e) => setForm((prev) => ({ ...prev, joinDate: e.target.value }))}
            />
            <Dropdown
              label="Contract type"
              value={form.contractType}
              onChange={(value) => setForm((prev) => ({ ...prev, contractType: value }))}
              options={CONTRACT_TYPES}
              required
            />
          </div>

          <Dropdown
            label="Employment status"
            value={form.status}
            onChange={(value) => setForm((prev) => ({ ...prev, status: value }))}
            options={STATUS_OPTIONS}
            required
          />

          <p className="text-xs text-muted-foreground">
            Employee records appear in payroll, attendance, and the contracts register. Portal login
            accounts are linked separately.
          </p>
          {formError && <ErrorBanner message={formError} />}
        </form>
        <FormDialogFooter
          onCancel={() => {
            setDialogOpen(false);
            setEditing(null);
          }}
          submitLabel={editing ? 'Save changes' : 'Add employee'}
          submitting={submitting}
          formId="employee-form"
        />
      </FormDialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Remove employee"
        message={
          deleting
            ? `Remove ${deleting.name} from the staff directory? Records linked to this employee may block deletion.`
            : ''
        }
        confirmLabel="Remove"
        submitting={submitting}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
