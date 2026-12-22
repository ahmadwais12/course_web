import { createHmac, timingSafeEqual } from 'crypto';
import { ID_CARD_SOURCE_TABLES, type IdCardSourceTable } from '@/lib/id-card/types';

const TABLES = new Set<string>(ID_CARD_SOURCE_TABLES);

function secret() {
  return (
    process.env.ID_CARD_VERIFY_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SERVICE_ROLE ||
    'pouyan-id-card-dev'
  );
}

function sign(payload: string) {
  return createHmac('sha256', secret()).update(payload).digest('base64url').slice(0, 24);
}

/** Stable verification token for one person record. QR codes encode this, never private fields. */
export function signIdCardToken(sourceTable: IdCardSourceTable, sourceId: string) {
  const payload = Buffer.from(`${sourceTable}:${sourceId}`, 'utf8').toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function parseIdCardToken(token: string): { sourceTable: IdCardSourceTable; sourceId: string } | null {
  const raw = String(token || '').trim();
  const dot = raw.lastIndexOf('.');
  if (dot <= 0) return null;
  const payload = raw.slice(0, dot);
  const sig = raw.slice(dot + 1);
  const expected = sign(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const decoded = Buffer.from(payload, 'base64url').toString('utf8');
    const split = decoded.indexOf(':');
    if (split <= 0) return null;
    const sourceTable = decoded.slice(0, split);
    const sourceId = decoded.slice(split + 1);
    if (!TABLES.has(sourceTable) || !/^[0-9a-f-]{36}$/i.test(sourceId)) return null;
    return { sourceTable: sourceTable as IdCardSourceTable, sourceId };
  } catch {
    return null;
  }
}

export function verifyPath(token: string) {
  return `/verify/${encodeURIComponent(token)}`;
}
