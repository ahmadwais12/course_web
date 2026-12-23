'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, CreditCard, Palette, Printer, RefreshCw, ScanLine } from 'lucide-react';
import {
  ErrorBanner,
  FormDialog,
  ImageThumbs,
  ListPageShell,
  PageMoreMenu,
  PageSkeleton,
  PortButton,
  RowActions,
  StatusChip,
  statusToneFromValue,
} from '@/components/ports';
import IdCardDesigner from '@/components/id-cards/IdCardDesigner';
import PeopleIdCard, { qrImageUrl } from '@/components/id-cards/PeopleIdCard';
import { toast } from '@/components/ui/Toast';
import { useListQuery } from '@/hooks/useListQuery';
import { useModulePermissions } from '@/hooks/useModulePermissions';
import { DEFAULT_ID_CARD_TEMPLATE, cardPreviewScale, clampTemplate } from '@/lib/id-card/defaults';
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
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [tab, setTab] = useState('directory');
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [designKey, setDesignKey] = useState<string | null>(null);
  const [printPreview, setPrintPreview] = useState<{
    people: IdCardPerson[];
    sides: 'front' | 'back' | 'both';
  } | null>(null);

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
      setSelectedKeys((current) => current.filter((key) => rows.some((row) => row.key === key)));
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
      if (category && category !== 'all' && row.category !== category) return false;
      if (status && status !== 'all' && row.status !== status) return false;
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

  const selectedPeople = useMemo(
    () => people.filter((row) => selectedKeys.includes(row.key)),
    [people, selectedKeys]
  );
  const selected =
    people.find((row) => row.key === designKey) ?? selectedPeople[0] ?? people[0] ?? null;
  const pageKeys = list.rows.map((row) => row.key);
  const allPageSelected = pageKeys.length > 0 && pageKeys.every((key) => selectedKeys.includes(key));

  const toggleKey = (key: string) => {
    setSelectedKeys((current) => (current.includes(key) ? current.filter((item) => item !== key) : [...current, key]));
  };

  const togglePage = () => {
    setSelectedKeys((current) => {
      if (allPageSelected) return current.filter((key) => !pageKeys.includes(key));
      return [...new Set([...current, ...pageKeys])];
    });
  };

  const openPrintPreview = (rows: IdCardPerson[], sides: 'front' | 'back' | 'both' = 'both') => {
    if (!rows.length) {
      toast.error('Select at least one person to print.');
      return;
    }
    setPrintPreview({ people: rows, sides });
  };

  const printPreviewRows = () => {
    if (!printPreview) return;
    try {
      printPeopleIdCards(buildPeopleIdCardsHtml(printPreview.people, template, printPreview.sides));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not open print preview');
    }
  };

  const previewScale = cardPreviewScale(template, 'live');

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

  if (loading) return <PageSkeleton />;

  return (
    <div className="space-y-4">
      {error ? <ErrorBanner message={error} /> : null}

      {tab === 'design' ? (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <PortButton variant="secondary" onClick={() => setTab('directory')}>
              All users
            </PortButton>
            <PortButton variant="primary" onClick={() => setTab('design')}>
              Card design
            </PortButton>
            <PortButton onClick={() => openPrintPreview(selectedPeople, 'front')} disabled={!selectedPeople.length}>
              Print front
            </PortButton>
            <PortButton onClick={() => openPrintPreview(selectedPeople, 'back')} disabled={!selectedPeople.length}>
              Print back
            </PortButton>
            <PortButton variant="primary" onClick={() => openPrintPreview(selectedPeople, 'both')} disabled={!selectedPeople.length}>
              Print selected ({selectedPeople.length})
            </PortButton>
            <div className="ms-auto">
              <PageMoreMenu />
            </div>
          </div>
          <IdCardDesigner
            person={selected}
            template={template}
            canEdit={canEdit}
            saving={saving}
            onChange={setTemplate}
            onSave={() => void saveTemplate()}
            onReset={() => setTemplate({ ...DEFAULT_ID_CARD_TEMPLATE })}
          />
        </>
      ) : (
        <>
          <ListPageShell
            title="ID Cards"
            description="Tick people to print, or use the Actions icons on a row to preview that card's front and back before printing."
            search={list.search}
            onSearchChange={list.setSearch}
            searchPlaceholder="Search name, ID, role, or campus…"
            searchClassName="w-full max-w-[240px] flex-none sm:w-[240px]"
            filterActions={
              <>
                <PortButton variant="primary" onClick={() => setTab('directory')}>
                  All users
                </PortButton>
                <PortButton variant="secondary" onClick={() => setTab('design')}>
                  Card design
                </PortButton>
                <PortButton onClick={() => openPrintPreview(selectedPeople, 'front')} disabled={!selectedPeople.length}>
                  Print front
                </PortButton>
                <PortButton onClick={() => openPrintPreview(selectedPeople, 'back')} disabled={!selectedPeople.length}>
                  Print back
                </PortButton>
                <PortButton variant="primary" onClick={() => openPrintPreview(selectedPeople, 'both')} disabled={!selectedPeople.length}>
                  Print selected ({selectedPeople.length})
                </PortButton>
              </>
            }
            filterEndActions={
              <RowActions
                maxInline={0}
                items={[
                  {
                    key: 'print-front',
                    label: 'Print front',
                    icon: <Printer size={16} />,
                    disabled: !selectedPeople.length,
                    onClick: () => openPrintPreview(selectedPeople, 'front'),
                  },
                  {
                    key: 'print-back',
                    label: 'Print back',
                    icon: <ScanLine size={16} />,
                    disabled: !selectedPeople.length,
                    onClick: () => openPrintPreview(selectedPeople, 'back'),
                  },
                  {
                    key: 'print-both',
                    label: 'Print selected',
                    icon: <CreditCard size={16} />,
                    disabled: !selectedPeople.length,
                    onClick: () => openPrintPreview(selectedPeople, 'both'),
                  },
                  {
                    key: 'design',
                    label: 'Card design',
                    icon: <Palette size={16} />,
                    onClick: () => setTab('design'),
                  },
                  {
                    key: 'refresh',
                    label: 'Refresh',
                    icon: <RefreshCw size={16} />,
                    onClick: () => void load(),
                  },
                ]}
              />
            }
            filters={[
              {
                key: 'category',
                label: 'Category',
                value: category,
                onChange: (value) => setCategory(value === 'all' ? '' : value),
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
                onChange: (value) => setStatus(value === 'all' ? '' : value),
                options: [
                  { value: 'all', label: 'All statuses' },
                  { value: 'active', label: 'Active' },
                  { value: 'inactive', label: 'Inactive' },
                ],
              },
            ]}
            onResetFilters={() => {
              setCategory('');
              setStatus('');
            }}
            columns={[
              {
                key: 'select',
                header: (
                  <button
                    type="button"
                    onClick={togglePage}
                    className={`inline-flex h-4 w-4 items-center justify-center rounded-[4px] border transition ${
                      allPageSelected
                        ? 'border-[#88b6ff] bg-[#88b6ff] text-[#142033]'
                        : 'border-[#94a3b8] bg-card hover:border-[#88b6ff]'
                    }`}
                    aria-label="Select all people on this page"
                    aria-pressed={allPageSelected}
                  >
                    {allPageSelected ? <Check size={11} strokeWidth={3} /> : null}
                  </button>
                ),
                align: 'center',
                className: 'w-10 px-2',
                render: (row) => {
                  const checked = selectedKeys.includes(row.key);
                  return (
                    <button
                      type="button"
                      onClick={() => toggleKey(row.key)}
                      className={`inline-flex h-4 w-4 items-center justify-center rounded-[4px] border transition ${
                        checked
                          ? 'border-[#88b6ff] bg-[#88b6ff] text-[#142033]'
                          : 'border-[#94a3b8] bg-card hover:border-[#88b6ff]'
                      }`}
                      aria-pressed={checked}
                      aria-label={`Select ${row.fullName}`}
                    >
                      {checked ? <Check size={11} strokeWidth={3} /> : null}
                    </button>
                  );
                },
              },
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
                  <img src={qrImageUrl(row.verifyToken, 140, template.qrForeground, template.qrBackground)} alt="" className="h-10 w-10 rounded border border-border bg-white p-0.5" />
                ),
              },
              {
                key: 'actions',
                header: 'Actions',
                align: 'right',
                render: (row) => (
                  <RowActions
                    items={[
                      {
                        key: 'print-front',
                        label: 'Print front',
                        icon: <Printer size={16} />,
                        onClick: () => openPrintPreview([row], 'front'),
                      },
                      {
                        key: 'print-back',
                        label: 'Print back',
                        icon: <ScanLine size={16} />,
                        onClick: () => openPrintPreview([row], 'back'),
                      },
                      {
                        key: 'print-both',
                        label: 'Print both sides',
                        icon: <CreditCard size={16} />,
                        onClick: () => openPrintPreview([row], 'both'),
                      },
                      {
                        key: 'design',
                        label: 'Card design',
                        icon: <Palette size={16} />,
                        onClick: () => {
                          setDesignKey(row.key);
                          setTab('design');
                        },
                      },
                    ]}
                  />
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
        </>
      )}

      <FormDialog
        open={Boolean(printPreview)}
        title="Print front and back"
        onClose={() => setPrintPreview(null)}
        maxWidth="2xl"
        className="max-w-6xl"
        footer={
          <>
            <PortButton variant="ghost" type="button" onClick={() => setPrintPreview(null)}>
              Cancel
            </PortButton>
            <PortButton variant="primary" type="button" onClick={printPreviewRows} disabled={!printPreview?.people.length}>
              Print
            </PortButton>
          </>
        }
      >
        {printPreview?.people.length ? (
          <div className="space-y-5">
            {printPreview.people.map((person) => (
              <div key={person.key} className="space-y-3">
                <p className="text-sm font-semibold text-foreground">{person.fullName}</p>
                <div className="flex flex-wrap items-start gap-4">
                  <div className="space-y-2">
                    <span className="inline-flex rounded-full bg-[#102B50] px-3 py-1 text-xs font-bold tracking-wide text-white">
                      Front
                    </span>
                    <PeopleIdCard person={person} template={template} side="front" scale={previewScale} />
                  </div>
                  <div className="space-y-2">
                    <span className="inline-flex rounded-full bg-[#102B50] px-3 py-1 text-xs font-bold tracking-wide text-white">
                      Back
                    </span>
                    <PeopleIdCard person={person} template={template} side="back" scale={previewScale} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Select a person to preview the front and back of the ID card.</p>
        )}
      </FormDialog>
    </div>
  );
}
