'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { KeyRound, Pencil, Star, Unlink, UserPlus, Users } from 'lucide-react';
import {
  PageSkeleton,  DataTable,
  Dropdown,
  EmptyState,
  ErrorBanner,
  FormDialog,
  FormDialogFooter,
  InputField,
  PageHeader,
  PasswordField,
  PortButton,
  RowActions,
  SearchBar,
  SectionPanel,
  StatusChip,
  statusToneFromValue,
} from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import { RELATIONSHIP_TYPES, relationshipLabel } from '@/lib/guardian';

type StudentProfile = {
  id: string;
  student_code: string | null;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  status: string | null;
  enrollment_date: string | null;
  gender: string | null;
  date_of_birth: string | null;
  city: string | null;
  address: string | null;
  student_level: string | null;
  program_id: string | null;
  class_id: string | null;
};

type GuardianLink = {
  link_id: string;
  parent_id: string;
  relationship: string;
  relationship_label: string;
  is_primary: boolean;
  relationship_status: string;
  parent: {
    id: string;
    full_name: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    has_portal: boolean;
  } | null;
};

type EnrollmentRow = {
  id: string;
  status: string | null;
  enrollment_date: string | null;
  class_id: string | null;
  program_id: string | null;
  level: string | null;
  ended_at: string | null;
};

type PagePayload = {
  student: StudentProfile;
  guardians: GuardianLink[];
  enrollments: EnrollmentRow[];
};

type GuardianSearchResult = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  has_portal?: boolean;
};

type AddGuardianMode = 'new' | 'new_no_portal';

const YES_NO_OPTIONS = [
  { value: 'true', label: 'Yes' },
  { value: 'false', label: 'No' },
];

export default function StudentDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id ?? '');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [payload, setPayload] = useState<PagePayload | null>(null);

  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [unlinkDialogOpen, setUnlinkDialogOpen] = useState(false);
  const [duplicateDialogOpen, setDuplicateDialogOpen] = useState(false);

  const [selectedGuardian, setSelectedGuardian] = useState<GuardianLink | null>(null);
  const [duplicateMatches, setDuplicateMatches] = useState<GuardianSearchResult[]>([]);

  const [guardianQuery, setGuardianQuery] = useState('');
  const [guardianLoading, setGuardianLoading] = useState(false);
  const [guardianResults, setGuardianResults] = useState<GuardianSearchResult[]>([]);
  const [existingParentId, setExistingParentId] = useState('');
  const [existingRelationship, setExistingRelationship] = useState('guardian');
  const [existingIsPrimary, setExistingIsPrimary] = useState('false');

  const [addMode, setAddMode] = useState<AddGuardianMode>('new');
  const [addFullName, setAddFullName] = useState('');
  const [addEmail, setAddEmail] = useState('');
  const [addPhone, setAddPhone] = useState('');
  const [addAddress, setAddAddress] = useState('');
  const [addPassword, setAddPassword] = useState('');
  const [addRelationship, setAddRelationship] = useState('guardian');
  const [addIsPrimary, setAddIsPrimary] = useState('false');

  const [editRelationship, setEditRelationship] = useState('guardian');
  const [editIsPrimary, setEditIsPrimary] = useState('false');

  const loadStudent = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/students/${id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load student');
      setPayload(data);
      setError(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load student';
      setError(message);
      toast.error(message);
      setPayload(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadStudent();
  }, [loadStudent]);

  useEffect(() => {
    const shouldSearch = (linkDialogOpen || addDialogOpen) && guardianQuery.trim();
    if (!shouldSearch) {
      setGuardianResults([]);
      setGuardianLoading(false);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setGuardianLoading(true);
      try {
        const res = await fetch(`/api/guardians?q=${encodeURIComponent(guardianQuery.trim())}`, {
          signal: controller.signal,
        });
        const data = await res.json().catch(() => []);
        if (!res.ok) throw new Error(data.error || 'Failed to search guardians');
        if (!controller.signal.aborted) {
          setGuardianResults(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setGuardianResults([]);
          toast.error(err instanceof Error ? err.message : 'Failed to search guardians');
        }
      } finally {
        if (!controller.signal.aborted) setGuardianLoading(false);
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [guardianQuery, linkDialogOpen, addDialogOpen]);

  const guardianOptions = guardianResults.map((guardian) => ({
    value: guardian.id,
    label: `${guardian.full_name || 'Unnamed'}${guardian.email ? ` · ${guardian.email}` : ''}${guardian.phone ? ` · ${guardian.phone}` : ''}`,
  }));

  const student = payload?.student ?? null;
  const guardians = payload?.guardians ?? [];
  const enrollments = payload?.enrollments ?? [];

  const resetLinkForm = () => {
    setGuardianQuery('');
    setExistingParentId('');
    setExistingRelationship('guardian');
    setExistingIsPrimary('false');
    setGuardianResults([]);
  };

  const resetAddForm = () => {
    setAddMode('new');
    setAddFullName('');
    setAddEmail('');
    setAddPhone('');
    setAddAddress('');
    setAddPassword('');
    setAddRelationship('guardian');
    setAddIsPrimary('false');
    setDuplicateMatches([]);
    setDuplicateDialogOpen(false);
  };

  const handleLinkExisting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!existingParentId) {
      toast.error('Select a guardian to link');
      return;
    }
    if (!existingRelationship) {
      toast.error('Relationship is required');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/students/${id}/guardians`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'existing',
          parent_id: existingParentId,
          relationship: existingRelationship,
          is_primary: existingIsPrimary === 'true',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to link guardian');
      toast.success('Guardian linked');
      setLinkDialogOpen(false);
      resetLinkForm();
      await loadStudent();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to link guardian');
    } finally {
      setSubmitting(false);
    }
  };

  const addPayload = useMemo(
    () => ({
      mode: addMode,
      full_name: addFullName.trim(),
      email: addEmail.trim() || null,
      phone: addPhone.trim() || null,
      address: addAddress.trim() || null,
      password: addMode === 'new' ? addPassword : null,
      relationship: addRelationship,
      is_primary: addIsPrimary === 'true',
      create_portal: addMode === 'new',
    }),
    [
      addAddress,
      addEmail,
      addFullName,
      addIsPrimary,
      addMode,
      addPassword,
      addPhone,
      addRelationship,
    ]
  );

  const createGuardian = async (forceCreate: boolean) => {
    const res = await fetch(`/api/students/${id}/guardians`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...addPayload, force_create: forceCreate }),
    });
    const data = await res.json();
    if (res.status === 409 && data?.code === 'DUPLICATE_GUARDIAN') {
      setDuplicateMatches(Array.isArray(data.matches) ? data.matches : []);
      setDuplicateDialogOpen(true);
      throw new Error(data.error || 'Possible duplicate guardian found');
    }
    if (!res.ok) throw new Error(data.error || 'Failed to add guardian');
    toast.success('Guardian linked to student');
    setAddDialogOpen(false);
    resetAddForm();
    await loadStudent();
  };

  const handleAddGuardian = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addFullName.trim()) {
      toast.error('Guardian name is required');
      return;
    }
    if (addMode === 'new' && !addEmail.trim()) {
      toast.error('Email is required for guardian portal access');
      return;
    }
    if (addMode === 'new' && addPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setSubmitting(true);
    try {
      await createGuardian(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to add guardian');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetPrimary = async (guardian: GuardianLink) => {
    if (guardian.is_primary) return;
    try {
      const res = await fetch(`/api/students/${id}/guardians`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ parent_id: guardian.parent_id, is_primary: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to set primary guardian');
      toast.success('Primary guardian updated');
      await loadStudent();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to set primary guardian');
    }
  };

  const handleGuardianPortal = async (guardian: GuardianLink) => {
    const parentId = guardian.parent_id;
    if (!parentId) return;
    if (guardian.parent?.has_portal) {
      const password = window.prompt('Enter a new portal password (min 6 characters)');
      if (!password) return;
      if (password.length < 6) {
        toast.error('Password must be at least 6 characters');
        return;
      }
      try {
        const res = await fetch(`/api/guardians/${parentId}/portal`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'reset_password', password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to reset password');
        toast.success('Guardian password updated');
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to reset password');
      }
      return;
    }

    const email =
      window.prompt('Guardian email for portal login', guardian.parent?.email || '') || '';
    if (!email.includes('@')) {
      toast.error('A valid email is required');
      return;
    }
    const password = window.prompt('Create a portal password (min 6 characters)');
    if (!password || password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    try {
      const res = await fetch(`/api/guardians/${parentId}/portal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'enable', email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to enable portal');
      toast.success('Guardian portal enabled');
      await loadStudent();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to enable portal');
    }
  };

  const handleViewChildren = async (guardian: GuardianLink) => {
    const parentId = guardian.parent_id;
    if (!parentId) return;
    try {
      const res = await fetch(`/api/guardians/${parentId}/portal`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load children');
      const children = Array.isArray(data.children) ? data.children : [];
      if (!children.length) {
        toast.success('This guardian has no other linked students.');
        return;
      }
      const names = children
        .map((child: { full_name?: string | null; student_code?: string | null }) =>
          `${child.full_name || 'Student'}${child.student_code ? ` (${child.student_code})` : ''}`
        )
        .join('\n');
      window.alert(`Children linked to this guardian:\n\n${names}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load children');
    }
  };

  const openEditDialog = (guardian: GuardianLink) => {
    setSelectedGuardian(guardian);
    setEditRelationship(guardian.relationship || 'guardian');
    setEditIsPrimary(guardian.is_primary ? 'true' : 'false');
    setEditDialogOpen(true);
  };

  const handleEditLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGuardian) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/students/${id}/guardians`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          link_id: selectedGuardian.link_id,
          relationship: editRelationship,
          is_primary: editIsPrimary === 'true',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update guardian link');
      toast.success('Guardian link updated');
      setEditDialogOpen(false);
      setSelectedGuardian(null);
      await loadStudent();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update guardian link');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnlink = async () => {
    if (!selectedGuardian) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/students/${id}/guardians`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ parent_id: selectedGuardian.parent_id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to unlink guardian');
      toast.success('Guardian unlinked');
      setUnlinkDialogOpen(false);
      setSelectedGuardian(null);
      await loadStudent();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to unlink guardian');
    } finally {
      setSubmitting(false);
    }
  };

  const guardianColumns = [
    {
      key: 'name',
      header: 'Guardian',
      render: (row: GuardianLink) => row.parent?.full_name || '—',
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (row: GuardianLink) => row.parent?.phone || '—',
    },
    {
      key: 'email',
      header: 'Email',
      render: (row: GuardianLink) => row.parent?.email || '—',
    },
    {
      key: 'relationship',
      header: 'Relationship',
      render: (row: GuardianLink) => row.relationship_label || relationshipLabel(row.relationship),
    },
    {
      key: 'primary',
      header: 'Primary',
      render: (row: GuardianLink) => (row.is_primary ? 'Yes' : 'No'),
    },
    {
      key: 'portal',
      header: 'Portal',
      render: (row: GuardianLink) => (row.parent?.has_portal ? 'Yes' : 'No'),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: GuardianLink) => (
        <RowActions
          items={[
            {
              key: 'set-primary',
              label: row.is_primary ? 'Primary guardian' : 'Set primary',
              icon: <Star size={16} />,
              onClick: () => handleSetPrimary(row),
              disabled: row.is_primary,
            },
            {
              key: 'edit-link',
              label: 'Edit link',
              icon: <Pencil size={16} />,
              onClick: () => openEditDialog(row),
            },
            {
              key: 'enable-portal',
              label: row.parent?.has_portal ? 'Reset password' : 'Enable portal',
              icon: row.parent?.has_portal ? <KeyRound size={16} /> : <UserPlus size={16} />,
              onClick: () => void handleGuardianPortal(row),
            },
            {
              key: 'view-children',
              label: 'View all children',
              icon: <Users size={16} />,
              onClick: () => void handleViewChildren(row),
            },
            {
              key: 'unlink',
              label: 'Unlink guardian',
              icon: <Unlink size={16} />,
              onClick: () => {
                setSelectedGuardian(row);
                setUnlinkDialogOpen(true);
              },
              danger: true,
            },
          ]}
        />
      ),
    },
  ];

  const enrollmentColumns = [
    {
      key: 'status',
      header: 'Status',
      render: (row: EnrollmentRow) => (
        <StatusChip label={row.status || '—'} tone={statusToneFromValue(row.status || '')} />
      ),
    },
    { key: 'enrollment_date', header: 'Enrolled', render: (row: EnrollmentRow) => row.enrollment_date || '—' },
    { key: 'program_id', header: 'Program', render: (row: EnrollmentRow) => row.program_id || '—' },
    { key: 'class_id', header: 'Class', render: (row: EnrollmentRow) => row.class_id || '—' },
    { key: 'level', header: 'Level', render: (row: EnrollmentRow) => row.level || '—' },
    { key: 'ended_at', header: 'Ended', render: (row: EnrollmentRow) => row.ended_at || '—' },
  ];

  const headerPillTone: 'live' | 'offline' | 'neutral' = loading
    ? 'neutral'
    : String(student?.status || '')
          .toLowerCase()
          .includes('active')
      ? 'live'
      : 'neutral';

  if (loading && !payload) return <PageSkeleton />;
  return (
    <div className="space-y-4 animate-fade-up">
      <PageHeader
        title={student?.full_name || 'Student'}
        description={student?.student_code ? `Student code: ${student.student_code}` : 'Student details'}
        pill={loading ? 'LOADING…' : student?.status || '—'}
        pillTone={headerPillTone}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <PortButton variant="ghost" onClick={() => router.push('/students')}>
              Back to Students
            </PortButton>
            <PortButton
              variant="secondary"
              onClick={() => {
                resetLinkForm();
                setLinkDialogOpen(true);
              }}
            >
              Link Existing Guardian
            </PortButton>
            <PortButton
              variant="primary"
              onClick={() => {
                resetAddForm();
                setAddDialogOpen(true);
              }}
            >
              Add New Guardian
            </PortButton>
          </div>
        }
      />

      {error ? <ErrorBanner message={error} /> : null}

      <SectionPanel title="Profile Basics" description="Core identity and enrollment fields.">
        {student ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <ProfileCell label="Full name" value={student.full_name} />
            <ProfileCell label="Student code" value={student.student_code} />
            <ProfileCell label="Status" value={student.status} />
            <ProfileCell label="Email" value={student.email} />
            <ProfileCell label="Phone" value={student.phone} />
            <ProfileCell label="Gender" value={student.gender} />
            <ProfileCell label="Date of birth" value={student.date_of_birth} />
            <ProfileCell label="Enrollment date" value={student.enrollment_date} />
            <ProfileCell label="Level" value={student.student_level} />
            <ProfileCell label="Program" value={student.program_id} />
            <ProfileCell label="Class" value={student.class_id} />
            <ProfileCell label="City" value={student.city} />
            <ProfileCell label="Address" value={student.address} className="sm:col-span-2 lg:col-span-3" />
          </div>
        ) : (
          <EmptyState message="Student profile is not available." />
        )}
      </SectionPanel>

      <SectionPanel title="Guardians" description="Linked guardians and access mode.">
        {guardians.length ? (
          <DataTable
            columns={guardianColumns}
            rows={guardians}
            rowKey={(row) => row.link_id}
            loading={loading}
            emptyMessage="No guardians linked yet."
          />
        ) : (
          <EmptyState message="No guardians linked yet." />
        )}
      </SectionPanel>

      <SectionPanel title="Enrollment History" description="Recent enrollment records for this student.">
        {enrollments.length ? (
          <DataTable
            columns={enrollmentColumns}
            rows={enrollments}
            rowKey={(row) => row.id}
            loading={loading}
            emptyMessage="No enrollment history available."
          />
        ) : (
          <EmptyState message="No enrollment history available." />
        )}
      </SectionPanel>

      <FormDialog
        open={linkDialogOpen}
        title="Link Existing Guardian"
        onClose={() => setLinkDialogOpen(false)}
        footer={
          <FormDialogFooter
            onCancel={() => setLinkDialogOpen(false)}
            submitLabel="Link Guardian"
            submitting={submitting}
            formId="link-existing-guardian-form"
          />
        }
      >
        <form id="link-existing-guardian-form" onSubmit={handleLinkExisting} className="space-y-4">
          <SearchBar
            value={guardianQuery}
            onChange={setGuardianQuery}
            placeholder="Search by guardian name, email, or phone…"
          />
          <Dropdown
            label="Guardian"
            value={existingParentId}
            onChange={setExistingParentId}
            options={guardianOptions}
            placeholder={guardianLoading ? 'Searching guardians…' : 'Select guardian'}
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Dropdown
              label="Relationship"
              value={existingRelationship}
              onChange={setExistingRelationship}
              options={[...RELATIONSHIP_TYPES]}
              required
            />
            <Dropdown
              label="Set as primary"
              value={existingIsPrimary}
              onChange={setExistingIsPrimary}
              options={YES_NO_OPTIONS}
            />
          </div>
        </form>
      </FormDialog>

      <FormDialog
        open={addDialogOpen}
        title="Add New Guardian"
        onClose={() => setAddDialogOpen(false)}
        footer={
          <FormDialogFooter
            onCancel={() => setAddDialogOpen(false)}
            submitLabel={addMode === 'new' ? 'Create Guardian Portal' : 'Create Guardian Record'}
            submitting={submitting}
            formId="add-guardian-form"
          />
        }
      >
        <form id="add-guardian-form" onSubmit={handleAddGuardian} className="space-y-4">
          <Dropdown
            label="Mode"
            value={addMode}
            onChange={(value) => setAddMode(value as AddGuardianMode)}
            options={[
              { value: 'new', label: 'New guardian with portal' },
              { value: 'new_no_portal', label: 'New guardian record without portal' },
            ]}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField
              label="Full name"
              value={addFullName}
              onChange={(e) => setAddFullName(e.target.value)}
              required
              containerClassName="sm:col-span-2"
            />
            <InputField
              label="Email"
              type="email"
              value={addEmail}
              onChange={(e) => setAddEmail(e.target.value)}
              required={addMode === 'new'}
            />
            <InputField
              label="Phone"
              value={addPhone}
              onChange={(e) => setAddPhone(e.target.value)}
              hint={addMode === 'new_no_portal' ? 'Recommended for communication.' : undefined}
            />
            {addMode === 'new' ? (
              <PasswordField
                label="Portal password"
                value={addPassword}
                onChange={(e) => setAddPassword(e.target.value)}
                required
              />
            ) : null}
            <Dropdown
              label="Relationship"
              value={addRelationship}
              onChange={setAddRelationship}
              options={[...RELATIONSHIP_TYPES]}
            />
            <Dropdown
              label="Set as primary"
              value={addIsPrimary}
              onChange={setAddIsPrimary}
              options={YES_NO_OPTIONS}
            />
            <InputField
              label="Address"
              value={addAddress}
              onChange={(e) => setAddAddress(e.target.value)}
              containerClassName="sm:col-span-2"
            />
          </div>
        </form>
      </FormDialog>

      <FormDialog
        open={editDialogOpen}
        title="Edit Guardian Link"
        onClose={() => setEditDialogOpen(false)}
        footer={
          <FormDialogFooter
            onCancel={() => setEditDialogOpen(false)}
            submitLabel="Save Changes"
            submitting={submitting}
            formId="edit-guardian-link-form"
          />
        }
      >
        <form id="edit-guardian-link-form" onSubmit={handleEditLink} className="space-y-4">
          <div className="rounded-xl border border-border bg-muted/30 px-3 py-2 text-sm">
            {selectedGuardian?.parent?.full_name || 'Guardian'}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Dropdown
              label="Relationship"
              value={editRelationship}
              onChange={setEditRelationship}
              options={[...RELATIONSHIP_TYPES]}
            />
            <Dropdown
              label="Set as primary"
              value={editIsPrimary}
              onChange={setEditIsPrimary}
              options={YES_NO_OPTIONS}
            />
          </div>
        </form>
      </FormDialog>

      <FormDialog
        open={unlinkDialogOpen}
        title="Unlink Guardian"
        onClose={() => setUnlinkDialogOpen(false)}
        footer={
          <>
            <PortButton variant="ghost" type="button" onClick={() => setUnlinkDialogOpen(false)}>
              Cancel
            </PortButton>
            <PortButton variant="danger" type="button" onClick={handleUnlink} disabled={submitting}>
              {submitting ? 'Working…' : 'Unlink'}
            </PortButton>
          </>
        }
      >
        <p className="text-sm text-foreground">
          Remove <span className="font-semibold">{selectedGuardian?.parent?.full_name || 'guardian'}</span> from
          this student?
        </p>
      </FormDialog>

      <FormDialog
        open={duplicateDialogOpen}
        title="Possible duplicate guardian"
        onClose={() => setDuplicateDialogOpen(false)}
        footer={
          <FormDialogFooter
            onCancel={() => setDuplicateDialogOpen(false)}
            submitLabel="Create Anyway"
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
            try {
              await createGuardian(true);
              setDuplicateDialogOpen(false);
              setDuplicateMatches([]);
            } catch (err) {
              toast.error(err instanceof Error ? err.message : 'Failed to create guardian');
            } finally {
              setSubmitting(false);
            }
          }}
          className="space-y-3"
        >
          <p className="text-sm text-muted-foreground">
            Similar guardians were found. Confirm to create and link a new guardian anyway.
          </p>
          <div className="space-y-2">
            {duplicateMatches.map((item) => (
              <div key={item.id} className="rounded-xl border border-border px-3 py-2 text-sm">
                <div className="font-semibold">{item.full_name || 'Unnamed guardian'}</div>
                <div className="text-xs text-muted-foreground">
                  {item.email || 'No email'} · {item.phone || 'No phone'}
                </div>
              </div>
            ))}
          </div>
        </form>
      </FormDialog>

    </div>
  );
}

function ProfileCell({
  label,
  value,
  className,
}: {
  label: string;
  value: string | null | undefined;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium text-foreground">{value || '—'}</p>
    </div>
  );
}
