import React from 'react';
import { BadgeCheck, ShieldAlert } from 'lucide-react';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { loadIdCardPerson, toPublicCardView } from '@/lib/id-card/load-people';
import { parseIdCardToken } from '@/lib/id-card/tokens';
import type { IdCardPublicView } from '@/lib/id-card/types';

type Props = {
  params: Promise<{ token: string }>;
};

export default async function VerifyIdCardPage({ params }: Props) {
  const { token: raw } = await params;
  const token = decodeURIComponent(raw || '');
  const result = await verifyToken(token);

  return (
    <main className="min-h-screen bg-[#F3F7FC] px-4 py-10 text-[#172B4D]">
      <div className="mx-auto w-full max-w-md rounded-3xl border border-[#d7e3f4] bg-white p-6 shadow-lg">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#1769D2]">ID Card Verification</p>
        <h1 className="mt-2 text-2xl font-extrabold text-[#102B50]">Pouyan Education</h1>

        {result.valid ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700">
              <BadgeCheck className="h-4 w-4" />
              Valid card
            </div>
            <PersonBlock result={result} />
            <dl className="space-y-2 text-sm">
              <Row label="Organization" value={result.organization} />
              <Row label="Status" value={result.status} />
              <Row label="Issue date" value={result.issueDate} />
              <Row label="Expiry date" value={result.expiryDate} />
            </dl>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-sm font-semibold text-amber-800">
              <ShieldAlert className="h-4 w-4" />
              Card not valid
            </div>
            <p className="text-sm text-slate-600">{result.reason || 'This card could not be verified.'}</p>
            {result.fullName ? (
              <>
                <PersonBlock result={result} />
                <dl className="space-y-2 text-sm">
                  <Row label="Card number" value={result.cardNumber} />
                  <Row label="Status" value={result.status} />
                  <Row label="Expiry date" value={result.expiryDate} />
                </dl>
              </>
            ) : null}
          </div>
        )}
      </div>
    </main>
  );
}

async function verifyToken(token: string): Promise<IdCardPublicView> {
  const parsed = parseIdCardToken(token);
  if (!parsed) {
    return emptyView('This QR code is not a valid ID card.');
  }
  try {
    const person = await loadIdCardPerson(createSupabaseAdminClient(), parsed.sourceTable, parsed.sourceId);
    if (!person) return emptyView('No matching card was found.');
    return toPublicCardView(person);
  } catch {
    return emptyView('Verification is temporarily unavailable.');
  }
}

function emptyView(reason: string): IdCardPublicView {
  return {
    valid: false,
    reason,
    fullName: '',
    cardNumber: '',
    categoryLabel: '',
    organization: '',
    photoUrl: null,
    status: '',
    expiryDate: '',
    issueDate: '',
  };
}

function PersonBlock({ result }: { result: IdCardPublicView }) {
  return (
    <div className="flex items-center gap-4">
      {result.photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={result.photoUrl} alt="" className="h-20 w-16 rounded-xl object-cover" />
      ) : (
        <div className="flex h-20 w-16 items-center justify-center rounded-xl bg-[#e8eef8] text-lg font-bold text-[#1769D2]">
          {(result.fullName || '?').slice(0, 1)}
        </div>
      )}
      <div>
        <p className="text-lg font-bold">{result.fullName}</p>
        <p className="text-sm text-slate-500">{result.categoryLabel}</p>
        <p className="text-sm font-semibold">{result.cardNumber}</p>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 py-1.5">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-semibold capitalize">{value || '—'}</dd>
    </div>
  );
}
