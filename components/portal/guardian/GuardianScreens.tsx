'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  Award,
  BadgeCheck,
  CalendarCheck,
  CreditCard,
  FileText,
  Mail,
  Megaphone,
  Phone,
  Users,
  Wallet,
} from 'lucide-react';
import {
  DataTable,
  EmptyState,
  PageHeader,
  PortButton,
  SectionPanel,
  SegmentedControl,
  StatCard,
  StatusChip,
  statusToneFromValue,
  type DataColumn,
} from '@/components/ports';
import { usePortalData } from '@/components/portal/PortalDataContext';
import {
  InfoRow,
  PortalError,
  PortalLoading,
  ProgressBar,
  formatDate,
  formatMoney,
  formatMonth,
  formatShortDate,
  initials,
} from '@/components/portal/PortalUi';
import type {
  PortalAttendanceDay,
  PortalGrade,
  PortalGuardianChild,
  PortalGuardianData,
  PortalInvoice,
  PortalPayment,
} from '@/lib/portal-types';

export function GuardianGate({
  children,
}: {
  children: (data: PortalGuardianData) => React.ReactNode;
}) {
  const { data, loading, error, refresh } = usePortalData('guardian');

  if (loading) return <PortalLoading />;
  if (error) return <PortalError message={error} onRetry={refresh} />;
  if (!data) return <PortalError message="No portal response was returned." onRetry={refresh} />;

  if (!data.guardian) {
    return (
      <div className="space-y-4 animate-fade-up">
        <PageHeader
          title="Guardian Portal"
          description="Your guardian profile is not linked yet."
        />
        <EmptyState message="No guardian record is linked to this account. Contact the school office to connect your children to this login." />
      </div>
    );
  }

  if (!data.children.length) {
    return (
      <div className="space-y-4 animate-fade-up">
        <PageHeader
          title="Guardian Portal"
          description="No students linked to your guardian account yet."
        />
        <EmptyState message="Your guardian profile exists, but no children are linked to it. Ask the school office to link your children." />
      </div>
    );
  }

  return <>{children(data)}</>;
}

function ChildAvatar({ child, size = 'md' }: { child: PortalGuardianChild; size?: 'sm' | 'md' }) {
  const className =
    size === 'sm'
      ? 'h-9 w-9 rounded-xl text-xs'
      : 'h-12 w-12 rounded-2xl text-sm';
  if (child.photoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={child.photoUrl}
        alt={child.fullName}
        className={`${className} object-cover ring-2 ring-border`}
      />
    );
  }
  return (
    <span
      className={`${className} flex shrink-0 items-center justify-center bg-muted font-bold text-foreground ring-2 ring-border`}
    >
      {initials(child.fullName)}
    </span>
  );
}

function childLabel(child: PortalGuardianChild) {
  return child.className ? `${child.className}` : child.studentLevel || 'No class';
}

function ChildSwitcher({
  data,
  value,
  onChange,
}: {
  data: PortalGuardianData;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <SegmentedControl
      value={value}
      onChange={onChange}
      options={[
        { value: 'all', label: `All children (${data.children.length})` },
        ...data.children.map((child) => ({ value: child.id, label: child.fullName })),
      ]}
    />
  );
}

function visibleChildren(data: PortalGuardianData, selected: string) {
  return selected === 'all'
    ? data.children
    : data.children.filter((child) => child.id === selected);
}

export function GuardianDashboardScreen() {
  const router = useRouter();

  return (
    <GuardianGate>
      {(data) => (
        <div className="space-y-4 animate-fade-up">
          <PageHeader
            title={data.guardian?.fullName || data.profile.name || 'Guardian'}
            description={`${data.children.length} linked ${data.children.length === 1 ? 'child' : 'children'}${data.guardian?.phone ? ` · ${data.guardian.phone}` : ''}${data.guardian?.email ? ` · ${data.guardian.email}` : ''}`}
            actions={
              <PortButton variant="primary" onClick={() => router.push('/guardian/profile')}>
                <Users size={15} /> My profile
              </PortButton>
            }
          />

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard
              label="Children"
              value={data.children.length}
              hint="Linked students"
              accent="purple"
            />
            <StatCard
              label="Average attendance"
              value={`${data.summary.averageAttendance}%`}
              hint="Across all children"
              accent="green"
            />
            <StatCard
              label="Outstanding fees"
              value={formatMoney(data.summary.outstanding, data.baseCurrencyCode)}
              hint={
                data.summary.overdue > 0
                  ? `${formatMoney(data.summary.overdue, data.baseCurrencyCode)} overdue`
                  : 'No overdue invoices'
              }
              accent="gold"
            />
            <StatCard
              label="Average grade"
              value={data.summary.averageGrade || '—'}
              hint="Latest recorded average"
              accent="blue"
            />
          </div>

          <div className="grid gap-4 xl:grid-cols-3">
            {data.children.map((child) => (
              <SectionPanel
                key={child.id}
                title={child.fullName}
                description={`${childLabel(child)} · ${child.studentCode}`}
                headerRight={
                  <Link
                    href="/guardian/results"
                    className="text-xs font-semibold text-[color:var(--brand)] hover:underline"
                  >
                    Results
                  </Link>
                }
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <ChildAvatar child={child} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {child.relationship || (child.isPrimary ? 'Primary guardian' : 'Guardian')}
                      </p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {child.programName || 'Program not set'}
                      </p>
                    </div>
                    <StatusChip
                      label={child.status || 'active'}
                      tone={statusToneFromValue(child.status || 'active')}
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>Attendance</span>
                      <span className="font-semibold text-foreground">
                        {child.attendance.summary.percentage}%
                      </span>
                    </div>
                    <ProgressBar value={child.attendance.summary.percentage} tone="bg-[color:var(--brand)]" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-muted/60 p-2.5">
                      <p className="text-[10px] font-semibold uppercase text-muted-foreground">
                        Average grade
                      </p>
                      <p className="text-sm font-bold text-foreground">
                        {child.averageGrade || '—'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-muted/60 p-2.5">
                      <p className="text-[10px] font-semibold uppercase text-muted-foreground">
                        Outstanding
                      </p>
                      <p className="text-sm font-bold text-foreground">
                        {formatMoney(child.outstandingBalance, data.baseCurrencyCode || 'AFN')}
                      </p>
                    </div>
                  </div>
                </div>
              </SectionPanel>
            ))}
          </div>

          <SectionPanel
            title="School announcements"
            description="Published for guardians"
            headerRight={
              <Link
                href="/guardian/announcements"
                className="text-xs font-semibold text-[color:var(--brand)] hover:underline"
              >
                All announcements
              </Link>
            }
          >
            {data.announcements.length ? (
              <ul className="divide-y divide-border">
                {data.announcements.slice(0, 5).map((item) => (
                  <li key={item.id} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                      <Megaphone size={16} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{item.title}</p>
                      <p className="line-clamp-2 text-[11px] text-muted-foreground">
                        {item.content || 'No details'}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-muted-foreground">
                      {formatShortDate(item.publishDate)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState message="No announcements published yet." />
            )}
          </SectionPanel>
        </div>
      )}
    </GuardianGate>
  );
}

export function GuardianChildrenScreen() {
  return (
    <GuardianGate>
      {(data) => {
        const columns: DataColumn<PortalGuardianChild>[] = [
          {
            key: 'child',
            header: 'Child',
            render: (row) => (
              <div className="flex items-center gap-3">
                <ChildAvatar child={row} size="sm" />
                <div className="min-w-0">
                  <p className="truncate font-semibold">{row.fullName}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {row.studentCode} · {row.relationship || 'Guardian'}
                  </p>
                </div>
              </div>
            ),
          },
          {
            key: 'class',
            header: 'Class / program',
            render: (row) => (
              <div>
                <p className="font-medium">{childLabel(row)}</p>
                <p className="text-[11px] text-muted-foreground">
                  {row.programName || '—'}
                </p>
              </div>
            ),
          },
          {
            key: 'status',
            header: 'Status',
            render: (row) => (
              <StatusChip
                label={row.status || 'active'}
                tone={statusToneFromValue(row.status || 'active')}
              />
            ),
          },
          {
            key: 'attendance',
            header: 'Attendance',
            align: 'right',
            render: (row) => (
              <span className="font-semibold">{row.attendance.summary.percentage}%</span>
            ),
          },
          {
            key: 'grade',
            header: 'Avg grade',
            align: 'right',
            render: (row) => <span className="font-semibold">{row.averageGrade || '—'}</span>,
          },
          {
            key: 'outstanding',
            header: 'Outstanding',
            align: 'right',
            render: (row) => (
              <span
                className={
                  row.outstandingBalance > 0 ? 'font-semibold text-[color:var(--brand)]' : 'font-semibold'
                }
              >
                {formatMoney(row.outstandingBalance, data.baseCurrencyCode)}
              </span>
            ),
          },
          {
            key: 'enrolled',
            header: 'Enrolled',
            render: (row) => (
              <span className="text-xs text-muted-foreground">{formatDate(row.enrollmentDate)}</span>
            ),
          },
        ];

        return (
          <div className="space-y-4 animate-fade-up">
            <PageHeader
              title="My Children"
              description="Students linked to your guardian account"
              actions={
                <Link
                  href="/guardian/finance"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#88b6ff] px-4 py-2 text-sm font-semibold text-[#142033]"
                >
                  Fees overview <ArrowUpRight size={15} />
                </Link>
              }
            />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard label="Children" value={data.children.length} accent="purple" />
              <StatCard
                label="Average attendance"
                value={`${data.summary.averageAttendance}%`}
                accent="green"
              />
              <StatCard
                label="Outstanding fees"
                value={formatMoney(data.summary.outstanding, data.baseCurrencyCode)}
                accent="gold"
              />
              <StatCard
                label="Average grade"
                value={data.summary.averageGrade || '—'}
                accent="blue"
              />
            </div>
            <SectionPanel title="Linked students" description="All children on this account">
              <DataTable
                columns={columns}
                rows={data.children}
                rowKey={(row) => row.id}
                emptyMessage="No children linked yet."
              />
            </SectionPanel>
          </div>
        );
      }}
    </GuardianGate>
  );
}

export function GuardianAttendanceScreen() {
  const [selected, setSelected] = useState('all');

  return (
    <GuardianGate>
      {(data) => {
        const children = visibleChildren(data, selected);
        return (
          <div className="space-y-4 animate-fade-up">
            <PageHeader
              title="Attendance"
              description="Daily and monthly attendance for your children"
            />
            <ChildSwitcher data={data} value={selected} onChange={setSelected} />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {children.map((child) => (
                <StatCard
                  key={child.id}
                  label={child.fullName}
                  value={
                    childCanAcademic(child)
                      ? `${child.attendance.summary.percentage}%`
                      : '—'
                  }
                  hint={
                    childCanAcademic(child)
                      ? `${child.attendance.summary.present + child.attendance.summary.late} of ${child.attendance.summary.total} days`
                      : 'No academic access'
                  }
                  accent={
                    !childCanAcademic(child)
                      ? 'purple'
                      : child.attendance.summary.percentage >= 75
                        ? 'green'
                        : 'gold'
                  }
                />
              ))}
            </div>
            {children.map((child) => {
              if (!childCanAcademic(child)) {
                return (
                  <SectionPanel
                    key={child.id}
                    title={`${child.fullName} · attendance`}
                    description={childLabel(child)}
                  >
                    <EmptyState message="You do not have permission to view academic records for this student." />
                  </SectionPanel>
                );
              }
              const summary = child.attendance.summary;
              const columns: DataColumn<PortalAttendanceDay>[] = [
                {
                  key: 'date',
                  header: 'Date',
                  render: (row) => <span className="font-medium">{formatDate(row.date)}</span>,
                },
                {
                  key: 'status',
                  header: 'Status',
                  render: (row) => (
                    <StatusChip
                      label={row.status || 'unknown'}
                      tone={statusToneFromValue(row.status || 'unknown')}
                    />
                  ),
                },
                {
                  key: 'in',
                  header: 'Check in',
                  render: (row) => row.checkInTime || '—',
                },
                {
                  key: 'out',
                  header: 'Check out',
                  render: (row) => row.checkOutTime || '—',
                },
                {
                  key: 'late',
                  header: 'Late',
                  align: 'right',
                  render: (row) => (row.lateMinutes ? `${row.lateMinutes} min` : '—'),
                },
              ];
              return (
                <div key={child.id} className="grid gap-4 xl:grid-cols-3">
                  <SectionPanel
                    title={`${child.fullName} · summary`}
                    description={childLabel(child)}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Attendance rate</span>
                        <span className="font-semibold">{summary.percentage}%</span>
                      </div>
                      <ProgressBar
                        value={summary.percentage}
                        tone={summary.percentage >= 75 ? 'bg-[color:var(--brand)]' : 'bg-muted-foreground'}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          ['Present', summary.present],
                          ['Absent', summary.absent],
                          ['Late', summary.late],
                          ['Excused', summary.excused],
                        ].map(([label, value]) => (
                          <div key={label} className="rounded-xl bg-muted/60 p-2.5">
                            <p className="text-[10px] font-semibold uppercase text-muted-foreground">
                              {label}
                            </p>
                            <p className="text-sm font-bold">{value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </SectionPanel>
                  <SectionPanel
                    title="Monthly attendance"
                    description="Last six months"
                    className="xl:col-span-2"
                  >
                    {child.attendance.monthly.length ? (
                      <div className="space-y-2.5">
                        {child.attendance.monthly.map((month) => {
                          const pct = month.total ? Math.round((month.present / month.total) * 100) : 0;
                          return (
                            <div key={month.month}>
                              <div className="mb-1 flex items-center justify-between text-[11px]">
                                <span className="font-medium">{formatMonth(month.month)}</span>
                                <span className="text-muted-foreground">
                                  {month.present}/{month.total} present · {pct}%
                                </span>
                              </div>
                              <ProgressBar value={pct} tone="bg-[color:var(--brand)]" />
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <EmptyState message="No attendance recorded yet." />
                    )}
                  </SectionPanel>
                  <div className="xl:col-span-3">
                    <SectionPanel title="Recent attendance" description="Latest 60 records">
                      <DataTable
                        columns={columns}
                        rows={child.attendance.recent}
                        rowKey={(row) => row.id}
                        emptyMessage="No attendance records yet."
                      />
                    </SectionPanel>
                  </div>
                </div>
              );
            })}
          </div>
        );
      }}
    </GuardianGate>
  );
}

function childCanAcademic(child: PortalGuardianChild) {
  return child.permissions?.canViewAcademicRecords !== false;
}

function childCanFinancial(child: PortalGuardianChild) {
  return child.permissions?.canViewFinancialRecords !== false;
}

export function GuardianResultsScreen() {
  const [selected, setSelected] = useState('all');

  return (
    <GuardianGate>
      {(data) => {
        const children = visibleChildren(data, selected);
        const columns: DataColumn<PortalGrade>[] = [
          {
            key: 'subject',
            header: 'Subject',
            render: (row) => (
              <div>
                <p className="font-semibold">{row.subject || 'Subject'}</p>
                <p className="text-[11px] text-muted-foreground">{row.examName || 'Assessment'}</p>
              </div>
            ),
          },
          {
            key: 'score',
            header: 'Score',
            align: 'right',
            render: (row) =>
              row.score == null ? '—' : `${row.score}${row.maxScore != null ? ` / ${row.maxScore}` : ''}`,
          },
          {
            key: 'percentage',
            header: '%',
            align: 'right',
            render: (row) => (row.percentage == null ? '—' : `${Math.round(row.percentage)}%`),
          },
          {
            key: 'grade',
            header: 'Grade',
            align: 'center',
            render: (row) => (row.grade ? <StatusChip label={row.grade} tone="blue" /> : '—'),
          },
          {
            key: 'status',
            header: 'Status',
            render: (row) => (
              <StatusChip
                label={row.status || 'graded'}
                tone={statusToneFromValue(row.status || 'graded')}
              />
            ),
          },
          {
            key: 'gradedAt',
            header: 'Graded',
            render: (row) => (
              <span className="text-xs text-muted-foreground">{formatDate(row.gradedAt)}</span>
            ),
          },
        ];

        return (
          <div className="space-y-4 animate-fade-up">
            <PageHeader
              title="Results"
              description="Recorded assessment results for your children"
              actions={
                <Link
                  href="/guardian/children"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#88b6ff] px-4 py-2 text-sm font-semibold text-[#142033]"
                >
                  Children <ArrowUpRight size={15} />
                </Link>
              }
            />
            <ChildSwitcher data={data} value={selected} onChange={setSelected} />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {children.map((child) => (
                <StatCard
                  key={child.id}
                  label={child.fullName}
                  value={child.averageGrade || '—'}
                  hint={`${child.results.length} recorded results`}
                  accent="blue"
                />
              ))}
            </div>
            {children.map((child) => (
              <SectionPanel
                key={child.id}
                title={`${child.fullName} · results`}
                description={`${childLabel(child)} · average ${child.averageGrade || '—'}`}
              >
                {!childCanAcademic(child) ? (
                  <EmptyState message="You do not have permission to view academic records for this student." />
                ) : (
                  <DataTable
                    columns={columns}
                    rows={child.results}
                    rowKey={(row) => row.id}
                    emptyMessage="No results recorded yet."
                  />
                )}
              </SectionPanel>
            ))}
          </div>
        );
      }}
    </GuardianGate>
  );
}

export function GuardianFinanceScreen() {
  const [selected, setSelected] = useState('all');

  return (
    <GuardianGate>
      {(data) => {
        const baseCurrencyCode = data.baseCurrencyCode || 'AFN';
        const children = visibleChildren(data, selected);
        const invoiceColumns: DataColumn<PortalInvoice>[] = [
          {
            key: 'invoice',
            header: 'Invoice',
            render: (row) => (
              <div>
                <p className="font-semibold">{row.invoiceNumber}</p>
                <p className="text-[11px] text-muted-foreground">{row.description || 'Fee invoice'}</p>
              </div>
            ),
          },
          {
            key: 'issued',
            header: 'Issued',
            render: (row) => (
              <span className="text-xs text-muted-foreground">{formatDate(row.issueDate)}</span>
            ),
          },
          {
            key: 'due',
            header: 'Due',
            render: (row) => (
              <span className="text-xs text-muted-foreground">{formatDate(row.dueDate)}</span>
            ),
          },
          {
            key: 'total',
            header: 'Total',
            align: 'right',
            render: (row) => formatMoney(row.totalAmount, row.currencyCode),
          },
          {
            key: 'paid',
            header: 'Paid',
            align: 'right',
            render: (row) => formatMoney(row.paidAmount, row.currencyCode),
          },
          {
            key: 'outstanding',
            header: 'Outstanding',
            align: 'right',
            render: (row) => (
              <span
                className={
                  row.outstandingAmount > 0
                    ? 'font-semibold text-[color:var(--brand)]'
                    : 'font-semibold'
                }
              >
                {formatMoney(row.outstandingAmount, row.currencyCode)}
              </span>
            ),
          },
          {
            key: 'status',
            header: 'Status',
            render: (row) => (
              <StatusChip
                label={row.status || 'pending'}
                tone={statusToneFromValue(row.status || 'pending')}
              />
            ),
          },
        ];
        const paymentColumns: DataColumn<PortalPayment>[] = [
          {
            key: 'payment',
            header: 'Payment',
            render: (row) => (
              <div>
                <p className="font-semibold">{row.paymentNumber}</p>
                <p className="text-[11px] text-muted-foreground">
                  {row.paymentMethod || '—'}
                  {row.referenceNumber ? ` · ${row.referenceNumber}` : ''}
                </p>
              </div>
            ),
          },
          {
            key: 'date',
            header: 'Date',
            render: (row) => (
              <span className="text-xs text-muted-foreground">{formatDate(row.paymentDate)}</span>
            ),
          },
          {
            key: 'amount',
            header: 'Amount',
            align: 'right',
            render: (row) => formatMoney(row.amount, row.currencyCode),
          },
          {
            key: 'status',
            header: 'Status',
            render: (row) => (
              <StatusChip
                label={row.status || 'completed'}
                tone={statusToneFromValue(row.status || 'completed')}
              />
            ),
          },
          {
            key: 'receipt',
            header: 'Receipt',
            align: 'right',
            render: (row) =>
              row.receiptUrl ? (
                <a
                  href={row.receiptUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-[color:var(--brand)] hover:underline"
                >
                  View
                </a>
              ) : (
                '—'
              ),
          },
        ];

        return (
          <div className="space-y-4 animate-fade-up">
            <PageHeader
              title="Fees & Invoices"
              description="Billing, payments, and balances for your children"
            />
            <ChildSwitcher data={data} value={selected} onChange={setSelected} />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard
                label="Total outstanding"
                value={formatMoney(
                  children
                    .filter(childCanFinancial)
                    .reduce((sum, child) => sum + Math.max(0, child.outstandingBalance), 0),
                  baseCurrencyCode
                )}
                accent="gold"
              />
              <StatCard
                label="Overdue"
                value={formatMoney(
                  children
                    .filter(childCanFinancial)
                    .reduce((sum, child) => sum + child.finance.totals.overdue, 0),
                  baseCurrencyCode
                )}
                accent="purple"
              />
              <StatCard
                label="Paid to date"
                value={formatMoney(
                  children
                    .filter(childCanFinancial)
                    .reduce((sum, child) => sum + child.finance.totals.paid, 0),
                  baseCurrencyCode
                )}
                accent="green"
              />
              <StatCard
                label="Invoices"
                value={children
                  .filter(childCanFinancial)
                  .reduce((sum, child) => sum + child.finance.invoices.length, 0)}
                accent="blue"
              />
            </div>
            {children.map((child) => (
              <div key={child.id} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <ChildAvatar child={child} size="sm" />
                    <div>
                      <p className="font-semibold">{child.fullName}</p>
                      <p className="text-[11px] text-muted-foreground">{childLabel(child)}</p>
                    </div>
                  </div>
                  {childCanFinancial(child) ? (
                    <div className="flex items-center gap-2 text-xs">
                      <Wallet size={14} className="text-muted-foreground" />
                      <span className="text-muted-foreground">Outstanding</span>
                      <span className="font-semibold">
                        {formatMoney(child.outstandingBalance, data.baseCurrencyCode)}
                      </span>
                    </div>
                  ) : null}
                </div>
                {!childCanFinancial(child) ? (
                  <EmptyState message="You do not have permission to view financial records for this student." />
                ) : (
                  <>
                    <SectionPanel
                      title="Invoices"
                      description={`${child.finance.invoices.length} invoices`}
                    >
                      <DataTable
                        columns={invoiceColumns}
                        rows={child.finance.invoices}
                        rowKey={(row) => row.id}
                        emptyMessage="No invoices issued yet."
                      />
                    </SectionPanel>
                    <SectionPanel
                      title="Payments"
                      description={`${child.finance.payments.length} payments`}
                    >
                      <DataTable
                        columns={paymentColumns}
                        rows={child.finance.payments}
                        rowKey={(row) => row.id}
                        emptyMessage="No payments recorded yet."
                      />
                    </SectionPanel>
                  </>
                )}
              </div>
            ))}
          </div>
        );
      }}
    </GuardianGate>
  );
}

export function GuardianAnnouncementsScreen() {
  return (
    <GuardianGate>
      {(data) => (
        <div className="space-y-4 animate-fade-up">
          <PageHeader
            title="Announcements"
            description="School updates published for guardians"
          />
          {data.announcements.length ? (
            <div className="space-y-3">
              {data.announcements.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-border bg-card p-4 shadow-card"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="m-0 text-base font-semibold">{item.title}</h2>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {formatDate(item.publishDate)}
                        {item.audience ? ` · ${item.audience}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.priority && (
                        <StatusChip
                          label={item.priority}
                          tone={statusToneFromValue(item.priority)}
                        />
                      )}
                      {item.type && <StatusChip label={item.type} tone="blue" />}
                    </div>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">
                    {item.content || 'No details provided.'}
                  </p>
                  {item.attachmentUrl && (
                    <a
                      href={item.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[color:var(--brand)] hover:underline"
                    >
                      <FileText size={14} /> {item.attachmentName || 'Attachment'}
                    </a>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <EmptyState message="No announcements published for guardians yet." />
          )}
        </div>
      )}
    </GuardianGate>
  );
}

export function GuardianProfileScreen() {
  return (
    <GuardianGate>
      {(data) => (
        <div className="space-y-4 animate-fade-up">
          <PageHeader title="My Profile" description="Guardian account and contact details" />
          <div className="grid gap-4 xl:grid-cols-3">
            <SectionPanel title="Guardian details" className="xl:col-span-1">
              <div className="space-y-1">
                <InfoRow label="Full name" value={data.guardian?.fullName || data.profile.name} />
                <InfoRow label="Email" value={data.guardian?.email || data.profile.email} />
                <InfoRow label="Phone" value={data.guardian?.phone || data.profile.phone} />
                <InfoRow label="Occupation" value={data.guardian?.occupation} />
                <InfoRow label="Address" value={data.guardian?.address} />
                <InfoRow
                  label="Account role"
                  value={
                    <span className="inline-flex items-center gap-1.5">
                      <BadgeCheck size={14} /> {data.profile.role || 'guardian'}
                    </span>
                  }
                />
              </div>
            </SectionPanel>
            <SectionPanel
              title="Linked children"
              description={`${data.children.length} students`}
              className="xl:col-span-2"
            >
              <ul className="divide-y divide-border">
                {data.children.map((child) => (
                  <li key={child.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <ChildAvatar child={child} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{child.fullName}</p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {child.studentCode} · {childLabel(child)}
                        {child.relationship ? ` · ${child.relationship}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        href="/guardian/results"
                        className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-semibold"
                      >
                        <Award size={13} /> Results
                      </Link>
                      <Link
                        href="/guardian/attendance"
                        className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-semibold"
                      >
                        <CalendarCheck size={13} /> Attendance
                      </Link>
                      <Link
                        href="/guardian/finance"
                        className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-semibold"
                      >
                        <CreditCard size={13} /> Fees
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            </SectionPanel>
          </div>
          <SectionPanel title="Account summary" description="Quick balances across all children">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard label="Children" value={data.children.length} accent="purple" />
              <StatCard
                label="Outstanding"
                value={formatMoney(data.summary.outstanding, data.baseCurrencyCode)}
                accent="gold"
              />
              <StatCard
                label="Average attendance"
                value={`${data.summary.averageAttendance}%`}
                accent="green"
              />
              <StatCard label="Average grade" value={data.summary.averageGrade || '—'} accent="blue" />
            </div>
          </SectionPanel>
        </div>
      )}
    </GuardianGate>
  );
}
