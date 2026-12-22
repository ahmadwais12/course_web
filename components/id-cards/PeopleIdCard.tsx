'use client';

import React from 'react';
import {
  Briefcase,
  Building2,
  CalendarDays,
  Check,
  CreditCard,
  GraduationCap,
  IdCard,
  Mail,
  MapPin,
  Phone,
  UserRound,
} from 'lucide-react';
import type { IdCardFieldKey, IdCardPerson, IdCardTemplate } from '@/lib/id-card/types';

type Props = {
  person: IdCardPerson;
  template: IdCardTemplate;
  side: 'front' | 'back';
  scale?: number;
};

export function qrImageUrl(token: string, width = 280) {
  return `/api/id-cards/qr?token=${encodeURIComponent(token)}&width=${width}`;
}

export default function PeopleIdCard({ person, template, side, scale = 1 }: Props) {
  const width = template.widthMm;
  const height = template.heightMm;
  return (
    <div style={{ width: `${width * scale}mm`, height: `${height * scale}mm` }}>
      <article
        className="people-id-card relative overflow-hidden"
        style={{
          width: `${width}mm`,
          height: `${height}mm`,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          borderRadius: '3.2mm',
          background: template.background,
          color: template.text,
          boxShadow: '0 10px 28px rgba(16, 43, 80, 0.16)',
          fontFamily: 'Inter, "Noto Naskh Arabic", "Segoe UI", sans-serif',
        }}
      >
        {side === 'front' ? <Front person={person} template={template} /> : <Back person={person} template={template} />}
      </article>
    </div>
  );
}

function Front({ person, template }: { person: IdCardPerson; template: IdCardTemplate }) {
  const dark = template.preset === 'premium-dark';
  const rows = frontRows(person, template);
  return (
    <>
      <div
        className="absolute right-0 top-0 h-[18mm] w-[42mm]"
        style={{
          background: `linear-gradient(135deg, ${template.primary} 0%, ${template.navy} 100%)`,
          borderBottomLeftRadius: '18mm',
        }}
      />
      <div
        className="absolute bottom-0 left-0 h-[9mm] w-[38mm]"
        style={{
          background: `linear-gradient(90deg, ${template.navy} 0%, ${template.primary} 100%)`,
          borderTopRightRadius: '12mm',
        }}
      />

      <header className="relative z-[1] flex items-start justify-between px-[3.6mm] pt-[3.2mm]">
        <div className="flex min-w-0 items-center gap-[2mm]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={person.organization.logoUrl}
            alt=""
            className="h-[9.5mm] w-[9.5mm] rounded-[1.4mm] object-contain"
            style={{ background: dark ? 'rgba(255,255,255,0.08)' : '#fff' }}
          />
          <div className="min-w-0">
            <p className="truncate text-[3.3mm] font-extrabold leading-none" style={{ color: template.preset === 'premium-dark' ? template.text : template.navy }}>
              {person.organization.name}
            </p>
            <p className="mt-[0.6mm] truncate text-[2.1mm] font-medium opacity-70">Education System</p>
          </div>
        </div>
        <p className="relative z-[1] pr-[1mm] pt-[1.4mm] text-[2.5mm] font-extrabold tracking-[0.12em] text-white">
          {person.categoryLabel}
        </p>
      </header>

      <div className="relative z-[1] mt-[2.4mm] grid grid-cols-[24mm_1fr_18mm] gap-[2.2mm] px-[3.6mm]">
        {template.showPhoto ? (
          <div
            className="overflow-hidden rounded-[2mm]"
            style={{
              width: '22.5mm',
              height: '28.5mm',
              border: `0.55mm solid ${template.primary}`,
              background: dark ? '#1f2937' : '#e8eef8',
            }}
          >
            {person.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={person.photoUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[6mm] font-bold" style={{ color: template.primary }}>
                {initials(person.fullName)}
              </div>
            )}
          </div>
        ) : (
          <div />
        )}

        <div className="min-w-0 pt-[0.4mm]">
          {rows.map((row) => (
            <div key={row.key} className="mb-[1.15mm] flex items-start gap-[1.3mm]">
              <row.icon className="mt-[0.2mm] h-[3.1mm] w-[3.1mm] shrink-0" style={{ color: template.primary }} />
              <p
                className={`min-w-0 truncate leading-tight ${row.key === 'fullName' ? 'text-[3.15mm] font-extrabold' : 'text-[2.45mm] font-semibold'}`}
              >
                {row.value}
              </p>
            </div>
          ))}
          {template.showStatus ? (
            <span
              className="mt-[0.6mm] inline-flex items-center gap-[1mm] rounded-full px-[2.2mm] py-[0.7mm] text-[2.2mm] font-extrabold uppercase tracking-wide text-white"
              style={{ background: person.status === 'active' ? template.accent : '#b45309' }}
            >
              <Check className="h-[2.6mm] w-[2.6mm]" />
              {person.status}
            </span>
          ) : null}
        </div>

        {template.showQr ? (
          <div className="flex flex-col items-center justify-end pb-[1mm]">
            <div className="rounded-[1.4mm] bg-white p-[0.8mm]" style={{ border: `0.3mm solid ${template.primary}33` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrImageUrl(person.verifyToken, 220)} alt="QR" className="h-[14.5mm] w-[14.5mm]" />
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}

function Back({ person, template }: { person: IdCardPerson; template: IdCardTemplate }) {
  const dark = template.preset === 'premium-dark';
  const rows = backRows(person, template);
  return (
    <>
      <div
        className="absolute right-0 top-0 h-[16mm] w-[46mm]"
        style={{
          background: `linear-gradient(135deg, ${template.primary} 0%, ${template.navy} 100%)`,
          borderBottomLeftRadius: '16mm',
        }}
      />
      <header className="relative z-[1] flex items-start justify-between px-[3.6mm] pt-[3mm]">
        <div className="flex min-w-0 items-center gap-[2mm]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={person.organization.logoUrl} alt="" className="h-[8.5mm] w-[8.5mm] object-contain" />
          <div className="min-w-0">
            <p className="truncate text-[3.1mm] font-extrabold leading-none" style={{ color: dark ? template.text : template.navy }}>
              {person.organization.name}
            </p>
            <p className="mt-[0.5mm] truncate text-[2mm] opacity-70">Education System</p>
          </div>
        </div>
        <p className="pt-[1.6mm] text-[2.1mm] font-semibold tracking-wide text-white">{person.organization.tagline}</p>
      </header>

      <div className="relative z-[1] mt-[1.8mm] grid grid-cols-[1fr_22mm] gap-[2mm] px-[3.6mm]">
        <dl className="min-w-0 space-y-[0.55mm]">
          {rows.slice(0, 7).map((row) => (
            <div key={row.key} className="grid grid-cols-[3.2mm_24mm_2mm_1fr] items-center gap-[0.5mm] text-[2mm] leading-tight">
              <row.icon className="h-[2.8mm] w-[2.8mm]" style={{ color: template.primary }} />
              <dt className="truncate font-semibold opacity-80">{row.label}</dt>
              <span className="opacity-50">:</span>
              <dd className="truncate font-semibold">{row.value}</dd>
            </div>
          ))}
        </dl>
        {template.showQr ? (
          <div className="flex flex-col items-center">
            <div className="rounded-[1.4mm] bg-white p-[0.8mm]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrImageUrl(person.verifyToken, 240)} alt="QR" className="h-[15mm] w-[15mm]" />
            </div>
            <span
              className="mt-[1.2mm] rounded-full px-[2.4mm] py-[0.6mm] text-[2mm] font-bold text-white"
              style={{ background: template.primary }}
            >
              Verify Card
            </span>
          </div>
        ) : null}
      </div>

      <div className="absolute bottom-[6.4mm] left-[3.6mm] right-[3.6mm] z-[1] grid grid-cols-3 items-end gap-[2mm] text-[1.8mm]">
        <div>
          <div className="mb-[0.6mm] h-[4.5mm] border-b border-current/30 font-serif italic opacity-70">Authorized</div>
          <p className="font-semibold">Authorized Officer</p>
        </div>
        <div className="text-center">
          <p className="font-semibold">Issue Date</p>
          <p>{person.issueDate}</p>
        </div>
        <div className="text-right">
          <p className="font-semibold">Expiry Date</p>
          <p>{person.expiryDate}</p>
        </div>
      </div>

      <footer
        className="absolute bottom-0 left-0 right-0 flex h-[5.6mm] items-center justify-center text-[1.9mm] font-medium text-white"
        style={{ background: template.navy }}
      >
        If found, please return to the issuing organization.
      </footer>
    </>
  );
}

function frontRows(person: IdCardPerson, template: IdCardTemplate) {
  return template.frontFields
    .map((key) => ({ key, value: fieldValue(person, key), icon: iconFor(key) }))
    .filter((row) => row.value);
}

function backRows(person: IdCardPerson, template: IdCardTemplate) {
  return template.backFields
    .map((key) => ({
      key,
      label: backLabel(person, key),
      value: fieldValue(person, key) || '—',
      icon: iconFor(key),
    }))
    .filter((row) => row.key !== 'issueDate' && row.key !== 'expiryDate');
}

function fieldValue(person: IdCardPerson, key: IdCardFieldKey) {
  if (key === 'organization') return person.organization.name;
  if (key === 'phone') return person.organization.phone || person.phone || '';
  if (key === 'email') return person.organization.email || person.email || '';
  if (key === 'address') return person.organization.address || person.address || '';
  const value = person[key as keyof IdCardPerson];
  return typeof value === 'string' ? value : '';
}

function backLabel(person: IdCardPerson, key: IdCardFieldKey) {
  if (key === 'joinDate') return person.category === 'student' ? 'Enrollment Date' : 'Joining Date';
  if (key === 'employmentType') return person.category === 'student' ? 'Enrollment Type' : 'Employment Type';
  if (key === 'department') return person.category === 'student' ? 'Program' : 'Department';
  const labels: Record<IdCardFieldKey, string> = {
    fullName: 'Name',
    roleTitle: 'Role',
    cardNumber: 'ID Number',
    department: 'Department',
    campus: 'Campus',
    className: 'Class',
    academicYear: 'Academic Year',
    fatherName: 'Father Name',
    phone: 'Phone',
    email: 'Email',
    address: 'Address',
    emergencyContact: 'Emergency Contact',
    joinDate: 'Joining Date',
    employmentType: 'Employment Type',
    issueDate: 'Issue Date',
    expiryDate: 'Expiry Date',
    organization: 'Organization',
    status: 'Status',
  };
  return labels[key];
}

function iconFor(key: IdCardFieldKey) {
  if (key === 'fullName' || key === 'fatherName') return UserRound;
  if (key === 'roleTitle') return Briefcase;
  if (key === 'cardNumber') return IdCard;
  if (key === 'department' || key === 'className') return GraduationCap;
  if (key === 'campus' || key === 'address') return MapPin;
  if (key === 'phone' || key === 'emergencyContact') return Phone;
  if (key === 'email') return Mail;
  if (key === 'organization') return Building2;
  if (key === 'joinDate' || key === 'issueDate' || key === 'expiryDate' || key === 'academicYear') return CalendarDays;
  return CreditCard;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}
