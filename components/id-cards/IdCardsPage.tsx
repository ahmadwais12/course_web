'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ErrorBanner,
  ImageThumbs,
  ListPageShell,
  PortButton,
  SegmentedControl,
  StatCard,
  StatusChip,
  statusToneFromValue,
} from '@/components/ports';
import IdCardDesigner from '@/components/id-cards/IdCardDesigner';
import PeopleIdCard, { qrImageUrl } from '@/components/id-cards/PeopleIdCard';
import { toast } from '@/components/ui/Toast';
import { useListQuery } from '@/hooks/useListQuery';
import { useModulePermissions } from '@/hooks/useModulePermissions';
import { DEFAULT_ID_CARD_TEMPLATE, clampTemplate } from '@/lib/id-card/defaults';
import { buildPeopleIdCardsHtml, printPeopleIdCards } from '@/lib/id-card/print';
import type { IdCardPerson, IdCardTemplate } from '@/lib/id-card/types';

type PersonRow = IdCardPerson & Record<string, unknown>;

export default function IdCardsPage() {
  const { canEdit } = useModulePermissions('id_cards');
  const [people, setPeople] = useState<PersonRow[]>([]);
  const [template, setTemplate] = useState<IdCardTemplate>(DEFAULT_ID_CARD_TEMPLATE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [tab, setTab] = useState('directory');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/id-cards', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load ID cards');
      const rows = ((data.people ?? []) as IdCardPerson[]).map((row) => ({ ...row }));
      setPeople(rows);
      const nextTemplate = clampTemplate(data.template);
      setTemplate(nextTemplate);
      setSelectedKey((current) => current ?? rows[0]?.key ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load ID cards');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filterFn = useCallback(
    (row: PersonRow) => {
      if (category !== 'all' && row.category !== category) return false;
      if (status !== 'all' && row.status !== status) return false;
      return true;
    },
    [category, status]
  );

  const list = useListQuery<PersonRow>({
    items: people,
    searchKeys: ['fullName', 'cardNumber', 'roleTitle', 'department', 'categoryLabel', 'campus'],
    filterFn,
    filterKey: `${category}|${status}`,
  });

  const selected = people.find((row) => row.key === selectedKey) ?? people[0] ?? null;

  const counts = useMemo(() => {
    return {
      all: people.length,
      student: people.filter((row) => row.category === 'student').length,
      teacher: people.filter((row) => row.category === 'teacher').length,
      employee: people.filter((row) => row.category === 'employee').length,
      guardian: people.filter((row) => row.category === 'guardian').length,
      user: people.filter((row) => row.category === 'user').length,
    };
  }, [people]);

  const printRows = (rows: IdCardPerson[], sides: 'front' | 'back' | 'both' = 'both') => {
    try {
      printPeopleIdCards(buildPeopleIdCardsHtml(rows, template, sides));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not open print preview');
    }
  };

  const saveTemplate = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/id-cards/template', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ template }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save design');
      const next = clampTemplate(data.template);
      setTemplate(next);
      toast.success('ID card design saved');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save design');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {error ? <ErrorBanner message={error} /> : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="All people" value={counts.all} hint="Students, staff, and users" />
        <StatCard label="Students" value={counts.student} accent="green" />
        <StatCard label="Employees" value={counts.employee + counts.teacher} accent="gold" hint={`${counts.teacher} teachers`} />
        <StatCard label="QR cards" value={counts.all} accent="purple" hint="Every person has a verify code" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          value={tab}
          onChange={setTab}
          options={[
            { value: 'directory', label: 'All users' },
            { value: 'design', label: 'Card design' },
          ]}
        />
        <div className="flex flex-wrap gap-2">
          <PortButton onClick={() => printRows(list.filtered ?? people, 'both')} disabled={!people.length}>
            Print filtered cards
          </PortButton>
          {selected ? (
            <PortButton variant="primary" onClick={() => printRows([selected], 'both')}>
              Print selected
            </PortButton>
          ) : null}
        </div>
      </div>

      {tab === 'design' ? (
        <IdCardDesigner
          person={selected}
          template={template}
          canEdit={canEdit}
          saving={saving}
          onChange={setTemplate}
          onSave={() => void saveTemplate()}
          onReset={() => setTemplate({ ...DEFAULT_ID_CARD_TEMPLATE })}
        />
      ) : (
        <>
          <ListPageShell
            title="ID Cards"
            description="One directory for every student, teacher, employee, guardian, and system user. Each card has a unique QR verification code."
            search={list.search}
            onSearchChange={list.setSearch}
            searchPlaceholder="Search name, ID, role, or campus…"
            filters={[
              {
                key: 'category',
                label: 'Category',
                value: category,
                onChange: setCategory,
                options: [
                  { value: 'all', label: 'All people' },
                  { value: 'student', label: 'Students' },
                  { value: 'teacher', label: 'Teachers' },
                  { value: 'employee', label: 'Employees' },
                  { value: 'guardian', label: 'Guardians' },
                  { value: 'user', label: 'Other users' },
                ],
              },
              {
                key: 'status',
                label: 'Status',
                value: status,
                onChange: setStatus,
                options: [
                  { value: 'all', label: 'All statuses' },
                  { value: 'active', label: 'Active' },
                  { value: 'inactive', label: 'Inactive' },
                ],
              },
            ]}
            onResetFilters={() => {
              setCategory('all');
              setStatus('all');
            }}
            columns={[
              {
                key: 'photo',
                header: 'Photo',
                render: (row) => <ImageThumbs images={row.photoUrl ? [row.photoUrl] : []} alt={row.fullName} />,
              },
              { key: 'fullName', header: 'Name' },
              { key: 'categoryLabel', header: 'Card type' },
              { key: 'cardNumber', header: 'ID number' },
              { key: 'roleTitle', header: 'Role' },
              { key: 'department', header: 'Department' },
              {
                key: 'status',
                header: 'Status',
                render: (row) => <StatusChip label={row.status} tone={statusToneFromValue(row.status)} />,
              },
              {
                key: 'qr',
                header: 'QR',
                render: (row) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={qrImageUrl(row.verifyToken, 140)} alt="" className="h-10 w-10 rounded border border-border bg-white p-0.5" />
                ),
              },
              {
                key: 'actions',
                header: 'Card',
                render: (row) => (
                  <PortButton
                    variant={selectedKey === row.key ? 'primary' : 'secondary'}
                    onClick={() => setSelectedKey(row.key)}
                  >
                    Preview
                  </PortButton>
                ),
              },
            ]}
            rows={list.rows}
            rowKey={(row) => row.key}
            loading={loading}
            emptyMessage="No people found for ID cards."
            page={list.page}
            perPage={list.perPage}
            total={list.total}
            onPageChange={list.setPage}
            onPerPageChange={list.setPerPage}
          />

          {selected ? (
            <section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold">{selected.fullName}</h2>
                  <p className="text-sm text-muted-foreground">
                    {selected.categoryLabel} · {selected.cardNumber} · scan the QR to open the public verification page
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <PortButton onClick={() => printRows([selected], 'front')}>Print front</PortButton>
                  <PortButton onClick={() => printRows([selected], 'back')}>Print back</PortButton>
                  <PortButton variant="primary" onClick={() => printRows([selected], 'both')}>
                    Print both sides
                  </PortButton>
                </div>
              </div>
              <div className="flex flex-wrap items-start gap-8">
                <div className="space-y-2">
                  <span className="inline-flex rounded-full bg-[#102B50] px-3 py-1 text-xs font-bold tracking-wide text-white">FRONT</span>
                  <PeopleIdCard person={selected} template={template} side="front" scale={1.7} />
                </div>
                <div className="space-y-2">
                  <span className="inline-flex rounded-full bg-[#102B50] px-3 py-1 text-xs font-bold tracking-wide text-white">BACK</span>
                  <PeopleIdCard person={selected} template={template} side="back" scale={1.7} />
                </div>
              </div>
              <p className="mt-4 text-center text-xs text-muted-foreground">CR80 • 85.60 × 53.98 mm • FRONT / BACK</p>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
