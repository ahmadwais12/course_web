'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FormDialog,
  FormDialogFooter,
  InputField,
  ListPageShell,
  PortButton,
  StatusChip,
  TextAreaField,
  statusToneFromValue,
} from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import { useListQuery } from '@/hooks/useListQuery';

type Lead = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  program: string | null;
  status: string;
  source: string | null;
  notes: string | null;
  followUpDate: string | null;
  assignedName: string | null;
  createdAt: string | null;
};

const STATUS_OPTIONS = [
  { value: 'New', label: 'New' },
  { value: 'Contacted', label: 'Contacted' },
  { value: 'Visited', label: 'Visited' },
  { value: 'Admitted', label: 'Admitted' },
  { value: 'Lost', label: 'Lost' },
];

export default function AdmissionLeadsPage() {
  const [items, setItems] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [program, setProgram] = useState('');
  const [source, setSource] = useState('Walk-in');
  const [followUpDate, setFollowUpDate] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admissions/leads', { cache: 'no-store' });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || 'Unable to load admission leads.');
      setItems(Array.isArray(body.rows) ? body.rows : []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to load admission leads.');
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const list = useListQuery({
    items: items as (Lead & Record<string, unknown>)[],
    searchKeys: ['name', 'email', 'phone', 'program', 'source'],
    filterKey: status,
    filterFn: (lead) => !status || lead.status === status,
  });

  const resetForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setProgram('');
    setSource('Walk-in');
    setFollowUpDate('');
    setNotes('');
  };

  const createLead = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) {
      toast.error('Applicant name is required.');
      return;
    }
    setSaving(true);
    try {
      const response = await fetch('/api/admissions/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim() || null,
          phone: phone.trim() || null,
          program: program.trim() || null,
          source,
          followUpDate: followUpDate || null,
          notes: notes.trim() || null,
          status: 'New',
        }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || 'Unable to create lead.');
      toast.success('Admission lead created.');
      setDialogOpen(false);
      resetForm();
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to create lead.');
    } finally {
      setSaving(false);
    }
  };

  const markContacted = async (lead: Lead) => {
    try {
      const response = await fetch('/api/admissions/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: lead.id, status: 'Contacted' }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || 'Unable to update lead.');
      toast.success('Lead marked as contacted.');
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to update lead.');
    }
  };

  const statusFilterOptions = useMemo(() => STATUS_OPTIONS, []);

  return (
    <>
      <ListPageShell
        title="Admission Leads"
        description="Track prospective students from first enquiry through follow-up and admission."
        primaryAction={{ label: 'Add lead', onClick: () => setDialogOpen(true) }}
        search={list.search}
        onSearchChange={list.setSearch}
        searchPlaceholder="Search applicant, contact, program, or source…"
        onResetFilters={() => {
          list.reset();
          setStatus('');
        }}
        filters={[
          {
            key: 'status',
            label: 'Lead status',
            value: status,
            options: statusFilterOptions,
            onChange: setStatus,
          },
        ]}
        loading={loading}
        columns={[
          {
            key: 'name',
            header: 'Applicant',
            render: (lead) => (
              <div className="min-w-[9rem]">
                <div className="font-semibold">{lead.name}</div>
                <div className="text-xs text-muted-foreground">{lead.createdAt?.slice(0, 10) || '—'}</div>
              </div>
            ),
          },
          { key: 'program', header: 'Interested program' },
          {
            key: 'contact',
            header: 'Contact',
            render: (lead) => (
              <div className="max-w-[14rem] whitespace-normal">
                <div>{lead.phone || '—'}</div>
                <div className="break-all text-xs text-muted-foreground">{lead.email || ''}</div>
              </div>
            ),
          },
          { key: 'source', header: 'Source' },
          { key: 'followUpDate', header: 'Follow-up' },
          {
            key: 'status',
            header: 'Status',
            render: (lead) => (
              <StatusChip label={lead.status} tone={statusToneFromValue(lead.status)} />
            ),
          },
          {
            key: 'actions',
            header: 'Actions',
            render: (lead) =>
              lead.status === 'New' ? (
                <PortButton variant="ghost" className="h-8 px-2 text-xs" onClick={() => void markContacted(lead)}>
                  Mark contacted
                </PortButton>
              ) : (
                <span className="text-xs text-muted-foreground">—</span>
              ),
          },
        ]}
        rows={list.rows as Lead[]}
        rowKey={(lead) => lead.id}
        page={list.page}
        perPage={list.perPage}
        total={list.total}
        onPageChange={list.setPage}
        onPerPageChange={list.setPerPage}
        emptyMessage="No admission leads yet. Add the first enquiry to begin tracking admissions."
      />

      <FormDialog
        open={dialogOpen}
        title="Add admission lead"
        onClose={() => {
          if (!saving) setDialogOpen(false);
        }}
        maxWidth="xl"
        footer={
          <FormDialogFooter
            onCancel={() => setDialogOpen(false)}
            submitLabel="Create lead"
            submitting={saving}
            formId="admission-lead-form"
          />
        }
      >
        <form id="admission-lead-form" onSubmit={createLead} className="grid gap-4 sm:grid-cols-2">
          <InputField label="Applicant name" name="name" value={name} onChange={(event) => setName(event.target.value)} required />
          <InputField label="Phone number" name="phone" value={phone} onChange={(event) => setPhone(event.target.value)} />
          <InputField label="Email address" name="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          <InputField label="Interested program" name="program" value={program} onChange={(event) => setProgram(event.target.value)} placeholder="e.g. IELTS, English, Computer" />
          <InputField label="Enquiry source" name="source" value={source} onChange={(event) => setSource(event.target.value)} placeholder="Walk-in, phone, website…" />
          <InputField label="Follow-up date" name="followUpDate" type="date" value={followUpDate} onChange={(event) => setFollowUpDate(event.target.value)} />
          <div className="sm:col-span-2">
            <TextAreaField label="Notes" name="notes" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Enquiry details, requested schedule, or follow-up notes…" />
          </div>
        </form>
      </FormDialog>
    </>
  );
}
