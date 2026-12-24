'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ClipboardList,
  GraduationCap,
  Pencil,
  UserRound,
  UserSquare2,
} from 'lucide-react';
import {
  Dropdown,
  ErrorBanner,
  FormDialog,
  FormDialogFooter,
  InputField,
  PageHeader,
  PasswordField,
  PortButton,
  SearchBar,
  SectionPanel,
  SegmentedControl,
  StatusChip,
  TextAreaField,
} from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import PermissionGate from '@/components/auth/PermissionGate';
import { usePermissions } from '@/context/PermissionsContext';
import { RELATIONSHIP_TYPES } from '@/lib/guardian';
import { isPlatformRole } from '@/lib/platform-access';
import { BRANCH_ASSIGN_PERMISSION } from '@/lib/branch-assign';
import { cn } from '@/lib/utils';

const STEPS = [
  {
    id: 1,
    title: 'Account',
    hint: 'Student login',
    blurb: 'Set the student login details.',
    icon: GraduationCap,
  },
  {
    id: 2,
    title: 'Details',
    hint: 'Personal info',
    blurb: 'Identity and contact details for the student record.',
    icon: UserSquare2,
  },
  {
    id: 3,
    title: 'Academic',
    hint: 'Program & fees',
    blurb: 'Program placement, duration, and fee schedule.',
    icon: BookOpen,
  },
  {
    id: 4,
    title: 'Guardian',
    hint: 'Guardian options',
    blurb: 'Choose whether to skip guardian, create one, or link an existing guardian.',
    icon: UserRound,
  },
  {
    id: 5,
    title: 'Overview',
    hint: 'Review & create',
    blurb: 'Confirm every phase, then create the student record.',
    icon: ClipboardList,
  },
] as const;

const TOTAL_STEPS = STEPS.length;

const GENDER_OPTIONS = [
  { value: 'Male', label: 'Male' },
  { value: 'Female', label: 'Female' },
  { value: 'Other', label: 'Other' },
];

const RELATIONSHIP_OPTIONS = [...RELATIONSHIP_TYPES];
const GUARDIAN_MODE_OPTIONS = [
  { value: 'none', label: 'Student only' },
  { value: 'new', label: 'New + portal' },
  { value: 'new_no_portal', label: 'New record only' },
  { value: 'existing', label: 'Link existing' },
];

type GuardianMode = 'none' | 'new' | 'new_no_portal' | 'existing';
type GuardianSearchRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  has_portal?: boolean;
  linked_students?: number;
};

const GUARDIAN_MODE_LABELS: Record<GuardianMode, string> = {
  none: 'Student only',
  new: 'New guardian with portal',
  new_no_portal: 'New guardian record only',
  existing: 'Existing guardian link',
};

function validatePassword(password: string, label: string): string | null {
  if (password.length < 6) return `${label} password must be at least 6 characters`;
  return null;
}

function labelOf(options: { value: string; label: string }[], value: string) {
  return options.find((o) => o.value === value)?.label || value || '—';
}

function maskSecret(value: string) {
  if (!value) return '—';
  return '•'.repeat(Math.min(Math.max(value.length, 6), 14));
}

type Option = {
  value: string;
  label: string;
  tenantId?: string | null;
  organizationType?: string | null;
  parentTenantId?: string | null;
};

function OverviewBlock({
  phase,
  title,
  onEdit,
  children,
}: {
  phase: string;
  title: string;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  return (
    <SectionPanel
      title={title}
      description={`Phase ${phase}`}
      headerRight={
        <PortButton type="button" variant="ghost" className="h-9 gap-1.5 px-2.5" onClick={onEdit}>
          <Pencil size={14} />
          Edit
        </PortButton>
      }
      bodyClassName="!p-0"
    >
      <dl className="grid gap-0 sm:grid-cols-2">{children}</dl>
    </SectionPanel>
  );
}

function OverviewRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="border-b border-border px-4 py-3.5 last:border-b-0 sm:odd:border-e sm:px-5">
      <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 break-words text-sm font-semibold text-foreground">{value || '—'}</dd>
    </div>
  );
}

function StepForm({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-5 sm:grid-cols-2">{children}</div>;
}

export default function CreateStudentParentPage() {
  const router = useRouter();
  const { role, loading: permissionsLoading, can } = usePermissions();
  const canChooseTenant = !permissionsLoading && isPlatformRole(role);
  const showBranchPicker = !permissionsLoading && can(BRANCH_ASSIGN_PERMISSION);
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [duplicateMatches, setDuplicateMatches] = useState<GuardianSearchRow[]>([]);
  const [programOptions, setProgramOptions] = useState<Option[]>([]);
  const [classOptions, setClassOptions] = useState<Option[]>([]);
  const [durationOptions, setDurationOptions] = useState<Option[]>([]);
  const [levelOptions, setLevelOptions] = useState<Option[]>([]);
  const [tenantOptions, setTenantOptions] = useState<Option[]>([]);
  const [tenantId, setTenantId] = useState('');
  const [businessId, setBusinessId] = useState('');
  const [ownTenantId, setOwnTenantId] = useState('');
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [tenantLoading, setTenantLoading] = useState(true);
  const [tenantLoadError, setTenantLoadError] = useState<string | null>(null);
  const [entered, setEntered] = useState(false);
  const visibleProgramOptions = useMemo(
    () =>
      programOptions.filter(
        (option) => !tenantId || !option.tenantId || option.tenantId === tenantId
      ),
    [programOptions, tenantId]
  );
  const visibleClassOptions = useMemo(
    () =>
      classOptions.filter(
        (option) => !tenantId || !option.tenantId || option.tenantId === tenantId
      ),
    [classOptions, tenantId]
  );
  const selectedBusinessId = canChooseTenant ? businessId : ownTenantId;
  const selectedBranchId =
    tenantId && selectedBusinessId && tenantId !== selectedBusinessId ? tenantId : '';
  const businessOptions = useMemo(
    () =>
      tenantOptions
        .filter((option) => option.organizationType !== 'branch')
        .map((option) => ({
          ...option,
          label: option.label.replace(/\s·\sBusiness$/, ''),
        })),
    [tenantOptions]
  );
  const branchOptions = useMemo(() => {
    const parentId = selectedBusinessId;
    if (!parentId) return [];
    return tenantOptions.filter(
      (option) =>
        option.organizationType === 'branch' && option.parentTenantId === parentId
    );
  }, [tenantOptions, selectedBusinessId]);

  const [studentFullName, setStudentFullName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [studentPasswordConfirm, setStudentPasswordConfirm] = useState('');
  const [studentAddress, setStudentAddress] = useState('');
  const [city, setCity] = useState('');
  const [gender, setGender] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [tazkiraNumber, setTazkiraNumber] = useState('');
  const [enrollmentDate, setEnrollmentDate] = useState('');

  const [programId, setProgramId] = useState('');
  const [classId, setClassId] = useState('');
  const [durationMonths, setDurationMonths] = useState('');
  const [studentLevel, setStudentLevel] = useState('');
  const [totalFees, setTotalFees] = useState('');
  const [discountPercentage, setDiscountPercentage] = useState('');
  const [notes, setNotes] = useState('');

  const [parentFullName, setParentFullName] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [parentPassword, setParentPassword] = useState('');
  const [parentPasswordConfirm, setParentPasswordConfirm] = useState('');
  const [parentAddress, setParentAddress] = useState('');
  const [relationship, setRelationship] = useState('');
  const [guardianMode, setGuardianMode] = useState<GuardianMode>('none');
  const [existingParentId, setExistingParentId] = useState('');
  const [guardianSearch, setGuardianSearch] = useState('');
  const [guardianSearchResults, setGuardianSearchResults] = useState<GuardianSearchRow[]>([]);
  const [guardianSearchLoading, setGuardianSearchLoading] = useState(false);

  const current = STEPS[step - 1];
  const CurrentIcon = current.icon;
  const progress = useMemo(() => (step / TOTAL_STEPS) * 100, [step]);
  const feesNum = Number(totalFees) || 0;
  const discountNum = Number(discountPercentage) || 0;
  const netAmount = feesNum - feesNum * (discountNum / 100);

  useEffect(() => {
    const id = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    setEntered(false);
    const id = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(id);
  }, [step]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setTenantLoading(true);
      setTenantLoadError(null);
      try {
        const [unitsRes, abilitiesRes] = await Promise.all([
          fetch('/api/organization/units', { credentials: 'include' }),
          fetch('/api/abilities', { credentials: 'include' }),
        ]);
        const unitsPayload = await unitsRes.json().catch(() => null);
        const abilitiesPayload = abilitiesRes.ok ? await abilitiesRes.json().catch(() => null) : null;
        if (!unitsRes.ok) {
          throw new Error(
            unitsPayload && typeof unitsPayload === 'object' && 'error' in unitsPayload
              ? String((unitsPayload as { error?: string }).error || 'Failed to load businesses and branches')
              : 'Failed to load businesses and branches'
          );
        }
        type TenantRow = {
          id: string;
          name?: string;
          organization_type?: string;
          parent_name?: string | null;
          parent_tenant_id?: string | null;
          is_active?: boolean | null;
          status?: string | null;
        };
        const units = Array.isArray(unitsPayload) ? (unitsPayload as TenantRow[]) : [];
        const sessionTenantId =
          abilitiesPayload && typeof abilitiesPayload.tenantId === 'string'
            ? abilitiesPayload.tenantId
            : '';
        if (!cancelled) {
          const combined = units
            .filter(
              (row) =>
                row.is_active !== false && String(row.status || '').toLowerCase() !== 'inactive'
            )
            .map((row) => {
              const isBranch =
                String(row.organization_type || '').toLowerCase() === 'branch' ||
                Boolean(row.parent_tenant_id);
              const label = isBranch
                ? row.parent_name
                  ? `${row.name || row.id} · Branch · ${row.parent_name}`
                  : `${row.name || row.id} · Branch`
                : `${row.name || row.id} · Business`;
              return {
                value: row.id,
                label,
                organizationType: isBranch ? 'branch' : 'central',
                parentTenantId: row.parent_tenant_id ?? null,
              };
            })
            .sort((a, b) => a.label.localeCompare(b.label));
          setTenantOptions(combined);
          setOwnTenantId(sessionTenantId);
          setTenantId((prev) =>
            prev && !combined.some((option) => option.value === prev) ? '' : prev
          );
        }
      } catch (err) {
        if (!cancelled) {
          setTenantOptions([]);
          setTenantLoadError(
            err instanceof Error ? err.message : 'Failed to load businesses and branches'
          );
        }
      } finally {
        if (!cancelled) setTenantLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setOptionsLoading(true);
      try {
        const [programsRes, classesRes, durationsRes, levelsRes] = await Promise.all([
          fetch('/api/programs', { credentials: 'include' }),
          fetch('/api/classes', { credentials: 'include' }),
          fetch('/api/durations', { credentials: 'include' }),
          fetch('/api/student-levels', { credentials: 'include' }),
        ]);
        if (programsRes.ok) {
          const programs = await programsRes.json();
          if (!cancelled && Array.isArray(programs)) {
            setProgramOptions(
              programs
                .filter((p: { status?: string }) => p.status !== 'inactive')
                .map((p: { id: string; name?: string; code?: string; tenant_id?: string | null }) => ({
                  value: p.id,
                  label: p.name || p.code || p.id,
                  tenantId: p.tenant_id ?? null,
                }))
            );
          }
        }
        if (classesRes.ok) {
          const classes = await classesRes.json();
          if (!cancelled && Array.isArray(classes)) {
            setClassOptions(
              classes
                .filter((c: { status?: string; active?: boolean }) => c.status !== 'inactive' && c.active !== false)
                .map((c: { id: string; name?: string; grade?: string; tenant_id?: string | null }) => ({
                  value: c.id,
                  label: c.name || c.grade || c.id,
                  tenantId: c.tenant_id ?? null,
                }))
            );
          }
        }
        if (durationsRes.ok) {
          const durations = await durationsRes.json();
          if (!cancelled && Array.isArray(durations)) {
            setDurationOptions(
              durations
                .filter(
                  (d: { is_active?: boolean; status?: string; months?: number }) =>
                    d.is_active !== false && d.status !== 'inactive' && d.status !== 'archived'
                )
                .map((d: { months?: number; name?: string }) => ({
                  value: String(d.months ?? ''),
                  label: d.name || `${d.months} Months`,
                }))
                .filter((o: Option) => o.value)
            );
          }
        }
        if (levelsRes.ok) {
          const levels = await levelsRes.json();
          if (!cancelled && Array.isArray(levels)) {
            setLevelOptions(
              levels
                .filter(
                  (l: { is_active?: boolean; status?: string; name?: string }) =>
                    l.is_active !== false && l.status !== 'inactive' && l.status !== 'archived'
                )
                .map((l: { name?: string; slug?: string; id?: string }) => ({
                  value: l.name || l.slug || l.id || '',
                  label: l.name || l.slug || l.id || '',
                }))
                .filter((o: Option) => o.value)
            );
          }
        }
      } catch {
        /* optional */
      } finally {
        if (!cancelled) setOptionsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (permissionsLoading || canChooseTenant) return;
    if (!ownTenantId) return;
    if (!showBranchPicker) {
      setTenantId(ownTenantId);
      return;
    }
    setTenantId((prev) => prev || ownTenantId);
  }, [permissionsLoading, canChooseTenant, showBranchPicker, ownTenantId]);

  useEffect(() => {
    setExistingParentId('');
    setGuardianSearchResults([]);
  }, [tenantId]);

  useEffect(() => {
    if (guardianMode !== 'existing') return;
    const q = guardianSearch.trim();
    if (!q) {
      setGuardianSearchResults([]);
      setGuardianSearchLoading(false);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setGuardianSearchLoading(true);
      try {
        const params = new URLSearchParams({ q });
        if (tenantId) params.set('tenant_id', tenantId);
        const res = await fetch(`/api/guardians?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = await res.json().catch(() => []);
        if (!res.ok) throw new Error(data.error || 'Failed to search guardians');
        if (!controller.signal.aborted) {
          setGuardianSearchResults(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setGuardianSearchResults([]);
          toast.error(err instanceof Error ? err.message : 'Failed to search guardians');
        }
      } finally {
        if (!controller.signal.aborted) setGuardianSearchLoading(false);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [guardianMode, guardianSearch, tenantId]);

  const validateAccount = () => {
    if (!tenantId) {
      return canChooseTenant
        ? 'Select a business'
        : 'Your account is not assigned to a business or branch';
    }
    if (!studentFullName.trim()) return 'Student full name is required';
    if (!studentEmail.trim() || !studentEmail.includes('@')) return 'Valid student email is required';
    if (!studentPhone.trim()) return 'Student phone is required';
    const pwdErr = validatePassword(studentPassword, 'Student');
    if (pwdErr) return pwdErr;
    if (studentPassword !== studentPasswordConfirm) return 'Student passwords do not match';
    return null;
  };

  const validateDetails = () => {
    if (!gender) return 'Gender is required';
    return null;
  };

  const validateAcademic = () => {
    if (!programId) return 'Program is required';
    if (!durationMonths) return 'Duration is required';
    if (feesNum < 0) return 'Total fees cannot be negative';
    if (discountNum < 0 || discountNum > 100) return 'Discount must be between 0 and 100';
    return null;
  };

  const validateParent = () => {
    if (guardianMode === 'none') return null;
    if (guardianMode === 'existing') {
      if (!existingParentId) return 'Select an existing guardian to link';
      if (!relationship) return 'Relationship is required';
      return null;
    }
    if (!parentFullName.trim()) return 'Parent / guardian full name is required';
    if (guardianMode === 'new') {
      if (!relationship) return 'Relationship is required';
      if (!parentEmail.trim() || !parentEmail.includes('@')) return 'Valid parent email is required';
      if (!parentPhone.trim()) return 'Parent phone is required';
      const pwdErr = validatePassword(parentPassword, 'Parent');
      if (pwdErr) return pwdErr;
      if (parentPassword !== parentPasswordConfirm) return 'Parent passwords do not match';
      if (studentEmail.trim().toLowerCase() === parentEmail.trim().toLowerCase()) {
        return 'Student and parent must use different emails';
      }
      return null;
    }
    return null;
  };

  const validateUpTo = (targetStep: number): { step: number; message: string } | null => {
    if (targetStep >= 2) {
      const msg = validateAccount();
      if (msg) return { step: 1, message: msg };
    }
    if (targetStep >= 3) {
      const msg = validateDetails();
      if (msg) return { step: 2, message: msg };
    }
    if (targetStep >= 4) {
      const msg = validateAcademic();
      if (msg) return { step: 3, message: msg };
    }
    if (targetStep >= 5) {
      const msg = validateParent();
      if (msg) return { step: 4, message: msg };
    }
    return null;
  };

  const goTo = (next: number) => {
    if (next > step) {
      const blocked = validateUpTo(next);
      if (blocked) {
        setError(blocked.message);
        toast.error(blocked.message);
        setStep(blocked.step);
        return;
      }
    }
    setError(null);
    setStep(Math.min(Math.max(next, 1), TOTAL_STEPS));
  };

  const continueLabels: Record<number, string> = {
    1: 'Next: Details',
    2: 'Next: Academic',
    3: 'Next: Guardian',
    4: 'Next: Overview',
  };

  const guardianSelectOptions = guardianSearchResults.map((guardian) => ({
    value: guardian.id,
    label: `${guardian.full_name || 'Unnamed'}${guardian.email ? ` · ${guardian.email}` : ''}${guardian.phone ? ` · ${guardian.phone}` : ''}`,
  }));

  const submitLabel =
    guardianMode === 'none'
      ? 'Create student'
      : guardianMode === 'existing'
        ? 'Create student & link guardian'
        : guardianMode === 'new_no_portal'
          ? 'Create student & guardian record'
          : 'Create student & guardian portal';

  const buildPayload = (forceCreateGuardian: boolean) => ({
    tenant_id: tenantId || null,
    student_full_name: studentFullName.trim(),
    student_email: studentEmail.trim(),
    student_phone: studentPhone.trim(),
    student_password: studentPassword,
    student_address: studentAddress.trim(),
    city: city.trim() || null,
    gender: gender || null,
    date_of_birth: dateOfBirth || null,
    enrollment_date: enrollmentDate || null,
    father_name: fatherName.trim() || null,
    tazkira_number: tazkiraNumber.trim() || null,
    program_id: programId || null,
    class_id: classId || null,
    duration_months: durationMonths ? Number(durationMonths) : null,
    student_level: studentLevel.trim() || null,
    total_fees: feesNum,
    discount_percentage: discountNum,
    notes: notes.trim() || null,
    guardian_mode: guardianMode,
    parent_id: guardianMode === 'existing' ? existingParentId : null,
    parent_full_name: guardianMode === 'none' || guardianMode === 'existing' ? null : parentFullName.trim(),
    parent_email: guardianMode === 'none' || guardianMode === 'existing' ? null : parentEmail.trim(),
    parent_phone: guardianMode === 'none' || guardianMode === 'existing' ? null : parentPhone.trim(),
    parent_password: guardianMode === 'new' ? parentPassword : null,
    parent_address: guardianMode === 'none' || guardianMode === 'existing' ? null : parentAddress.trim() || null,
    relationship: guardianMode === 'none' ? null : relationship,
    force_create_guardian: forceCreateGuardian,
  });

  const createStudent = async (forceCreateGuardian: boolean) => {
    const res = await fetch('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(buildPayload(forceCreateGuardian)),
    });
    const data = await res.json();
    if (res.status === 409 && data?.code === 'DUPLICATE_GUARDIAN') {
      setDuplicateMatches(Array.isArray(data.matches) ? data.matches : []);
      throw new Error(data.error || 'Possible duplicate guardian found');
    }
    if (!res.ok) throw new Error(data.error || 'Failed to create student');
    const target = data.student?.id ? `/students/${data.student.id}` : '/students';
    const code = data.student?.student_code ? ` (${data.student.student_code})` : '';
    toast.success(`Created ${data.student?.full_name || 'student'}${code}`);
    router.push(target);
    router.refresh();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < TOTAL_STEPS) {
      goTo(step + 1);
      return;
    }

    const blocked = validateUpTo(TOTAL_STEPS);
    if (blocked) {
      setError(blocked.message);
      toast.error(blocked.message);
      setStep(blocked.step);
      return;
    }

    setSubmitting(true);
    setError(null);
    setDuplicateMatches([]);
    try {
      await createStudent(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Create failed';
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PermissionGate module="students" action="create">
    <div className="min-w-0 space-y-5 animate-fade-up">
      <PageHeader
        title="Create student"
        description="Register a student in five steps. Guardian linking is optional and can be finished later."
        moreMenu={false}
      />

      <SectionPanel bodyClassName="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="m-0 text-sm font-semibold text-foreground">{current.title}</p>
            <p className="m-0 mt-0.5 text-xs text-muted-foreground">
              {Math.round(progress)}% complete · {current.hint}
            </p>
          </div>
          <StatusChip
            label={step === TOTAL_STEPS ? 'Review' : `Step ${step} of ${TOTAL_STEPS}`}
            tone={step === TOTAL_STEPS ? 'green' : 'blue'}
          />
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-[#88b6ff] transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <nav aria-label="Registration steps">
          <ol className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3 lg:grid-cols-5">
            {STEPS.map((s) => {
              const Icon = s.icon;
              const active = step === s.id;
              const done = step > s.id;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => goTo(s.id)}
                    aria-current={active ? 'step' : undefined}
                    className={cn(
                      'flex h-full w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-start transition',
                      active
                        ? 'border-[#88b6ff]/70 bg-[#88b6ff]/15 text-foreground shadow-sm'
                        : done
                          ? 'border-emerald-500/25 bg-emerald-500/10 text-foreground'
                          : 'border-border bg-card text-muted-foreground hover:border-[#88b6ff]/40 hover:text-foreground'
                    )}
                  >
                    <span
                      className={cn(
                        'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold',
                        active
                          ? 'bg-[#88b6ff] text-[#142033]'
                          : done
                            ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                            : 'bg-muted text-muted-foreground'
                      )}
                    >
                      {done ? <Check size={14} strokeWidth={3} /> : s.id}
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5 text-xs font-semibold">
                        <Icon size={12} className={active ? 'text-[#5b86c7]' : undefined} />
                        {s.title}
                      </span>
                      <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
                        {s.hint}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </SectionPanel>

      <form
        onSubmit={handleSubmit}
        className="min-w-0 space-y-4"
        autoComplete="off"
        data-lpignore="true"
        data-1p-ignore="true"
      >
        {error ? <ErrorBanner message={error} /> : null}
        {tenantLoadError ? <ErrorBanner message={tenantLoadError} /> : null}

        <div
          className={cn(
            'transition-all duration-300 ease-out',
            entered ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
          )}
        >
          <SectionPanel
            title={current.title}
            description={current.blurb}
            headerRight={
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#88b6ff]/35 bg-[#88b6ff]/12 text-[#142033] dark:text-[#88b6ff]">
                <CurrentIcon size={18} />
              </span>
            }
          >
            {step === 1 ? (
              <StepForm>
                {canChooseTenant ? (
                  <Dropdown
                    label="Business / branch"
                    value={selectedBusinessId}
                    onChange={(value) => {
                      setBusinessId(value);
                      setTenantId(value);
                    }}
                    options={businessOptions}
                    loading={tenantLoading}
                    placeholder={
                      tenantLoading
                        ? 'Loading businesses…'
                        : businessOptions.length
                          ? 'Search and select a business'
                          : 'No businesses found'
                    }
                    required
                    hint={
                      tenantLoadError
                        ? tenantLoadError
                        : 'Select a business, then optionally choose one of its branches.'
                    }
                    className={showBranchPicker ? undefined : 'sm:col-span-2'}
                  />
                ) : null}
                {showBranchPicker ? (
                  <Dropdown
                    label="Branch"
                    value={selectedBranchId}
                    onChange={(value) => {
                      setTenantId(value || selectedBusinessId);
                    }}
                    options={branchOptions}
                    loading={tenantLoading}
                    placeholder={
                      tenantLoading
                        ? 'Loading branches…'
                        : selectedBusinessId
                          ? 'Select a branch'
                          : 'Select a business first'
                    }
                    clearable
                    className={canChooseTenant ? undefined : 'sm:col-span-2'}
                  />
                ) : null}
                <InputField
                  label="Full name"
                  name="student_full_name"
                  required
                  value={studentFullName}
                  onChange={(e) => setStudentFullName(e.target.value)}
                  placeholder="Student full name"
                  autoComplete="off"
                  containerClassName="sm:col-span-2"
                />
                <InputField
                  label="Email"
                  name="student_email"
                  type="email"
                  required
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  placeholder="student@institute.com"
                  autoComplete="off"
                />
                <InputField
                  label="Phone"
                  name="student_phone"
                  required
                  value={studentPhone}
                  onChange={(e) => setStudentPhone(e.target.value)}
                  placeholder="+93…"
                  autoComplete="off"
                />
                <PasswordField
                  label="Password"
                  name="student_password"
                  required
                  value={studentPassword}
                  onChange={(e) => setStudentPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  autoComplete="new-password"
                />
                <PasswordField
                  label="Confirm password"
                  name="student_password_confirm"
                  required
                  value={studentPasswordConfirm}
                  onChange={(e) => setStudentPasswordConfirm(e.target.value)}
                  placeholder="Repeat password"
                  autoComplete="new-password"
                />
              </StepForm>
            ) : null}

            {step === 2 ? (
              <StepForm>
                <Dropdown
                  label="Gender"
                  value={gender}
                  onChange={setGender}
                  options={GENDER_OPTIONS}
                  placeholder="Select gender"
                  required
                />
                <InputField
                  label="Date of birth"
                  name="date_of_birth"
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  autoComplete="off"
                />
                <InputField
                  label="Father name"
                  name="father_name"
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  placeholder="Father's name"
                  autoComplete="off"
                />
                <InputField
                  label="Tazkira number"
                  name="tazkira_number"
                  value={tazkiraNumber}
                  onChange={(e) => setTazkiraNumber(e.target.value)}
                  placeholder="National ID"
                  autoComplete="off"
                />
                <InputField
                  label="Enrollment date"
                  name="enrollment_date"
                  type="date"
                  value={enrollmentDate}
                  onChange={(e) => setEnrollmentDate(e.target.value)}
                  autoComplete="off"
                />
                <InputField
                  label="City"
                  name="city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  autoComplete="off"
                />
                <div className="sm:col-span-2">
                  <TextAreaField
                    label="Address"
                    name="student_address"
                    value={studentAddress}
                    onChange={(e) => setStudentAddress(e.target.value)}
                    placeholder="Home address"
                    rows={3}
                    autoComplete="off"
                  />
                </div>
              </StepForm>
            ) : null}

            {step === 3 ? (
              <StepForm>
                <Dropdown
                  label="Program"
                  value={programId}
                  onChange={setProgramId}
                  options={visibleProgramOptions}
                  loading={optionsLoading}
                  placeholder={
                    visibleProgramOptions.length
                      ? 'Select program'
                      : 'No programs — add in Portable → Program'
                  }
                  required
                  hint="Managed in Portable → Program"
                />
                <Dropdown
                  label="Class"
                  value={classId}
                  onChange={setClassId}
                  options={visibleClassOptions}
                  loading={optionsLoading}
                  placeholder={
                    visibleClassOptions.length ? 'Select class' : 'No classes — add in Portable → Class'
                  }
                  clearable
                  hint="Managed in Portable → Class"
                />
                <Dropdown
                  label="Duration"
                  value={durationMonths}
                  onChange={setDurationMonths}
                  options={durationOptions}
                  loading={optionsLoading}
                  placeholder={
                    durationOptions.length
                      ? 'Select duration'
                      : 'No durations — add in Portable → Duration'
                  }
                  required
                  hint="Managed in Portable → Duration"
                />
                <Dropdown
                  label="Student level"
                  value={studentLevel}
                  onChange={setStudentLevel}
                  options={levelOptions}
                  loading={optionsLoading}
                  placeholder={
                    levelOptions.length
                      ? 'Select level'
                      : 'No levels — add in Portable → Student Level'
                  }
                  clearable
                  hint="Managed in Portable → Student Level"
                />
                <InputField
                  label="Total fees"
                  name="total_fees"
                  type="number"
                  value={totalFees}
                  onChange={(e) => setTotalFees(e.target.value)}
                  placeholder="Enter total fees"
                  autoComplete="off"
                />
                <InputField
                  label="Discount %"
                  name="discount_percentage"
                  type="number"
                  value={discountPercentage}
                  onChange={(e) => setDiscountPercentage(e.target.value)}
                  placeholder="Enter discount %"
                  autoComplete="off"
                />
                <div className="sm:col-span-2 flex items-center justify-between gap-3 rounded-2xl border border-[#88b6ff]/35 bg-[#88b6ff]/10 px-4 py-4">
                  <div>
                    <p className="m-0 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                      Net amount
                    </p>
                    <p className="m-0 mt-0.5 text-xs text-muted-foreground">Total fees after discount</p>
                  </div>
                  <p className="m-0 text-[28px] font-bold tracking-tight text-foreground">
                    ${netAmount.toFixed(2)}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <TextAreaField
                    label="Notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Optional notes"
                    rows={3}
                  />
                </div>
              </StepForm>
            ) : null}

            {step === 4 ? (
              <div className="space-y-4">
                <p className="m-0 rounded-xl border border-[#88b6ff]/30 bg-[#88b6ff]/10 px-4 py-3 text-sm leading-relaxed text-foreground">
                  Guardians are optional. Skip this step, create a record, open a portal account, or
                  link an existing guardian.
                </p>
                <SegmentedControl
                  value={guardianMode}
                  onChange={(value) => {
                    setGuardianMode(value as GuardianMode);
                    setError(null);
                    if (value !== 'existing') {
                      setExistingParentId('');
                      setGuardianSearch('');
                      setGuardianSearchResults([]);
                    }
                  }}
                  options={GUARDIAN_MODE_OPTIONS}
                  className="w-full"
                />

                {guardianMode === 'none' ? (
                  <div className="rounded-xl border border-dashed border-border bg-muted/40 px-4 py-6 text-sm leading-relaxed text-muted-foreground">
                    Student will be created without a linked guardian. You can add guardians later
                    from the student details page.
                  </div>
                ) : null}

                {guardianMode === 'existing' ? (
                  <StepForm>
                    <div className="sm:col-span-2">
                      <SearchBar
                        value={guardianSearch}
                        onChange={setGuardianSearch}
                        placeholder="Search guardians by name, email, or phone…"
                      />
                    </div>
                    <Dropdown
                      label="Select guardian"
                      value={existingParentId}
                      onChange={setExistingParentId}
                      options={guardianSelectOptions}
                      loading={guardianSearchLoading}
                      placeholder={
                        guardianSearchLoading
                          ? 'Searching guardians…'
                          : guardianSelectOptions.length
                            ? 'Choose a guardian'
                            : 'No guardians found'
                      }
                      required
                      className="sm:col-span-2"
                    />
                    <Dropdown
                      label="Relationship"
                      value={relationship}
                      onChange={setRelationship}
                      options={RELATIONSHIP_OPTIONS}
                      placeholder="Select relationship"
                      required
                    />
                    <div className="rounded-xl border border-border bg-muted/30 px-4 py-3 text-xs text-muted-foreground">
                      Set relationship before linking. Primary status can be changed later.
                    </div>
                  </StepForm>
                ) : null}

                {guardianMode === 'new' || guardianMode === 'new_no_portal' ? (
                  <StepForm>
                    <InputField
                      label="Full name"
                      name="guardian_full_name"
                      required
                      value={parentFullName}
                      onChange={(e) => setParentFullName(e.target.value)}
                      placeholder="Guardian full name"
                      autoComplete="off"
                      containerClassName="sm:col-span-2"
                    />
                    <InputField
                      label="Email"
                      name="guardian_email"
                      type="email"
                      required={guardianMode === 'new'}
                      value={parentEmail}
                      onChange={(e) => setParentEmail(e.target.value)}
                      placeholder="guardian@email.com"
                      autoComplete="off"
                    />
                    <InputField
                      label="Phone"
                      name="guardian_phone"
                      required={guardianMode === 'new'}
                      value={parentPhone}
                      onChange={(e) => setParentPhone(e.target.value)}
                      placeholder="+93…"
                      autoComplete="off"
                      hint={
                        guardianMode === 'new_no_portal'
                          ? 'Recommended for follow-up contact.'
                          : undefined
                      }
                    />
                    {guardianMode === 'new' ? (
                      <>
                        <PasswordField
                          label="Password"
                          name="guardian_password"
                          required
                          value={parentPassword}
                          onChange={(e) => setParentPassword(e.target.value)}
                          placeholder="Min. 6 characters"
                          autoComplete="new-password"
                        />
                        <PasswordField
                          label="Confirm password"
                          name="guardian_password_confirm"
                          required
                          value={parentPasswordConfirm}
                          onChange={(e) => setParentPasswordConfirm(e.target.value)}
                          placeholder="Repeat password"
                          autoComplete="new-password"
                        />
                      </>
                    ) : null}
                    <Dropdown
                      label="Relationship"
                      value={relationship}
                      onChange={setRelationship}
                      options={RELATIONSHIP_OPTIONS}
                      placeholder="Select relationship"
                      required
                    />
                    <div className="sm:col-span-2">
                      <TextAreaField
                        label="Address"
                        value={parentAddress}
                        onChange={(e) => setParentAddress(e.target.value)}
                        placeholder="Guardian address"
                        rows={3}
                      />
                    </div>
                  </StepForm>
                ) : null}
              </div>
            ) : null}

            {step === 5 ? (
              <div className="space-y-4">
                <p className="m-0 rounded-xl border border-[#88b6ff]/30 bg-[#88b6ff]/10 px-4 py-3 text-sm text-foreground">
                  Review every phase, then confirm create. Nothing is saved until you submit.
                </p>
                <OverviewBlock phase="01" title="Student account" onEdit={() => goTo(1)}>
                  {canChooseTenant ? (
                    <OverviewRow
                      label="Business / branch"
                      value={labelOf(businessOptions, selectedBusinessId)}
                    />
                  ) : null}
                  {showBranchPicker ? (
                    <OverviewRow
                      label="Branch"
                      value={
                        selectedBranchId
                          ? labelOf(branchOptions, selectedBranchId)
                          : 'Main business'
                      }
                    />
                  ) : null}
                  <OverviewRow label="Full name" value={studentFullName} />
                  <OverviewRow label="Email" value={studentEmail} />
                  <OverviewRow label="Phone" value={studentPhone} />
                  <OverviewRow label="Password" value={maskSecret(studentPassword)} />
                </OverviewBlock>
                <OverviewBlock phase="02" title="Personal details" onEdit={() => goTo(2)}>
                  <OverviewRow label="Gender" value={labelOf(GENDER_OPTIONS, gender)} />
                  <OverviewRow label="Date of birth" value={dateOfBirth} />
                  <OverviewRow label="Father name" value={fatherName} />
                  <OverviewRow label="Tazkira" value={tazkiraNumber} />
                  <OverviewRow label="Enrollment" value={enrollmentDate} />
                  <OverviewRow label="City" value={city} />
                  <OverviewRow label="Address" value={studentAddress} />
                </OverviewBlock>
                <OverviewBlock phase="03" title="Academic & fees" onEdit={() => goTo(3)}>
                  <OverviewRow label="Program" value={labelOf(programOptions, programId)} />
                  <OverviewRow label="Class" value={labelOf(classOptions, classId)} />
                  <OverviewRow label="Duration" value={labelOf(durationOptions, durationMonths)} />
                  <OverviewRow label="Level" value={labelOf(levelOptions, studentLevel)} />
                  <OverviewRow label="Total fees" value={`$${feesNum.toFixed(2)}`} />
                  <OverviewRow label="Discount" value={`${discountNum}%`} />
                  <OverviewRow label="Net amount" value={`$${netAmount.toFixed(2)}`} />
                  <OverviewRow label="Notes" value={notes} />
                </OverviewBlock>
                <OverviewBlock phase="04" title="Guardian" onEdit={() => goTo(4)}>
                  <OverviewRow label="Mode" value={GUARDIAN_MODE_LABELS[guardianMode]} />
                  {guardianMode === 'none' ? (
                    <OverviewRow label="Guardian" value="Not linked at creation" />
                  ) : null}
                  {guardianMode === 'existing' ? (
                    <>
                      <OverviewRow
                        label="Selected guardian"
                        value={labelOf(guardianSelectOptions, existingParentId)}
                      />
                      <OverviewRow
                        label="Relationship"
                        value={labelOf(RELATIONSHIP_OPTIONS, relationship)}
                      />
                    </>
                  ) : null}
                  {(guardianMode === 'new' || guardianMode === 'new_no_portal') && (
                    <>
                      <OverviewRow label="Full name" value={parentFullName} />
                      <OverviewRow label="Email" value={parentEmail} />
                      <OverviewRow label="Phone" value={parentPhone} />
                      <OverviewRow
                        label="Relationship"
                        value={labelOf(RELATIONSHIP_OPTIONS, relationship)}
                      />
                      <OverviewRow label="Address" value={parentAddress} />
                      {guardianMode === 'new' ? (
                        <OverviewRow label="Password" value={maskSecret(parentPassword)} />
                      ) : null}
                    </>
                  )}
                </OverviewBlock>
              </div>
            ) : null}
          </SectionPanel>
        </div>

        <SectionPanel
          className="sticky bottom-3 z-10"
          bodyClassName="flex flex-wrap items-center justify-between gap-3"
        >
          {step > 1 ? (
            <PortButton
              type="button"
              variant="secondary"
              onClick={() => setStep((s) => s - 1)}
            >
              <ArrowLeft size={16} />
              Previous step
            </PortButton>
          ) : (
            <p className="m-0 text-xs text-muted-foreground">
              Complete each step, then review before creating the student.
            </p>
          )}

          {step < TOTAL_STEPS ? (
            <PortButton type="submit" variant="primary" className="ms-auto min-w-[160px]">
              {continueLabels[step]}
              <ArrowRight size={16} />
            </PortButton>
          ) : (
            <PortButton
              type="submit"
              variant="primary"
              disabled={submitting}
              className="ms-auto min-w-[200px]"
            >
              {submitting ? 'Creating…' : submitLabel}
            </PortButton>
          )}
        </SectionPanel>
      </form>

      <FormDialog
        open={duplicateMatches.length > 0}
        title="Possible duplicate guardian"
        onClose={() => {
          if (submitting) return;
          setDuplicateMatches([]);
        }}
        footer={
          <FormDialogFooter
            onCancel={() => setDuplicateMatches([])}
            submitLabel="Create anyway"
            submitting={submitting}
            formId="force-create-guardian-form"
          />
        }
      >
        <form
          id="force-create-guardian-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setSubmitting(true);
            setError(null);
            try {
              await createStudent(true);
              setDuplicateMatches([]);
            } catch (err) {
              const message = err instanceof Error ? err.message : 'Create failed';
              setError(message);
              toast.error(message);
            } finally {
              setSubmitting(false);
            }
          }}
          className="space-y-3"
        >
          <p className="text-sm text-muted-foreground">
            We found guardians with similar details. Review matches and confirm if you still want
            to create a new guardian record.
          </p>
          <div className="space-y-2">
            {duplicateMatches.map((item) => (
              <div key={item.id} className="rounded-xl border border-border px-3 py-2 text-sm">
                <div className="font-semibold text-foreground">
                  {item.full_name || 'Unnamed guardian'}
                </div>
                <div className="text-xs text-muted-foreground">
                  {item.email || 'No email'} · {item.phone || 'No phone'}
                </div>
              </div>
            ))}
          </div>
        </form>
      </FormDialog>
    </div>
    </PermissionGate>
  );
}
