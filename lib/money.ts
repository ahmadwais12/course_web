/** Exact decimal helpers for monetary values stored as NUMERIC(24,8). */
export const DECIMAL_8_PATTERN = /^\d{1,16}(?:\.\d{1,8})?$/;
const SCALE = 100_000_000n;

export function normalizeDecimal8(value: unknown): string | null {
  if (typeof value !== 'string' && typeof value !== 'number' && typeof value !== 'bigint') return null;
  const raw = String(value).trim();
  if (!DECIMAL_8_PATTERN.test(raw)) return null;
  const [whole, fraction = ''] = raw.split('.');
  const normalizedWhole = whole.replace(/^0+(?=\d)/, '');
  const normalizedFraction = fraction.replace(/0+$/, '');
  return normalizedFraction ? `${normalizedWhole}.${normalizedFraction}` : normalizedWhole;
}

export function decimal8ToScaled(value: string): bigint {
  const normalized = normalizeDecimal8(value);
  if (!normalized) throw new Error('Invalid decimal value (maximum 8 decimal places).');
  const [whole, fraction = ''] = normalized.split('.');
  return BigInt(whole) * SCALE + BigInt(fraction.padEnd(8, '0') || '0');
}

export function scaledToDecimal8(value: bigint): string {
  const negative = value < 0n;
  const absolute = negative ? -value : value;
  const whole = (absolute / SCALE).toString();
  const fraction = (absolute % SCALE).toString().padStart(8, '0').replace(/0+$/, '');
  return `${negative ? '-' : ''}${whole}${fraction ? `.${fraction}` : ''}`;
}

export function multiplyDecimal8(left: string, right: string): string {
  const product = decimal8ToScaled(left) * decimal8ToScaled(right);
  const rounded = (product + SCALE / 2n) / SCALE;
  return scaledToDecimal8(rounded);
}

export function addDecimal8(values: string[]): string {
  return scaledToDecimal8(values.reduce((sum, value) => sum + decimal8ToScaled(value), 0n));
}

export function compareDecimal8(left: string, right: string): number {
  const a = decimal8ToScaled(left);
  const b = decimal8ToScaled(right);
  return a < b ? -1 : a > b ? 1 : 0;
}

export function isPositiveDecimal8(value: string): boolean {
  return compareDecimal8(value, '0') > 0;
}
