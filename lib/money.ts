/** Exact decimal helpers for monetary values stored as NUMERIC(24,8). */
export const DECIMAL_8_PATTERN = /^\d{1,16}(?:\.\d{1,8})?$/;
const SCALE = 100_000_000n;

export function normalizeDecimal8(value: unknown): string | null {
  if (typeof value !== 'string' && typeof value !== 'number' && typeof value !== 'bigint') return null;
  let raw = String(value).trim();
  if (/e/i.test(raw)) {
    const [coefficient, exponentText] = raw.toLowerCase().split('e');
    const exponent = Number(exponentText);
    if (!Number.isInteger(exponent) || Math.abs(exponent) > 32) return null;
    const [integerPart, fractionalPart = ''] = coefficient.split('.');
    const digits = `${integerPart}${fractionalPart}`;
    const decimalPosition = integerPart.length + exponent;
    raw = decimalPosition <= 0
      ? `0.${'0'.repeat(-decimalPosition)}${digits}`
      : decimalPosition >= digits.length
        ? `${digits}${'0'.repeat(decimalPosition - digits.length)}`
        : `${digits.slice(0, decimalPosition)}.${digits.slice(decimalPosition)}`;
  }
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

export function subtractDecimal8(left: string, right: string): string {
  return scaledToDecimal8(decimal8ToScaled(left) - decimal8ToScaled(right));
}

export function compareDecimal8(left: string, right: string): number {
  const a = decimal8ToScaled(left);
  const b = decimal8ToScaled(right);
  return a < b ? -1 : a > b ? 1 : 0;
}

export function isPositiveDecimal8(value: string): boolean {
  return compareDecimal8(value, '0') > 0;
}

/** Exact user-facing currency formatting without converting large decimals to JS Number. */
export function formatCurrencyAmount(value: unknown, currency = 'AFN'): string {
  const code = currency.toUpperCase();
  const digits = code === 'AFN' ? 0 : code === 'USD' ? 2 : 2;
  const raw = String(value ?? '0').trim();
  const match = /^(-?)(\d{1,16})(?:\.(\d{1,8}))?$/.exec(raw);
  if (!match) {
    const fallback = Number(value ?? 0);
    return Number.isFinite(fallback)
      ? `${code} ${fallback.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`
      : `${code} —`;
  }
  const negative = match[1] === '-';
  const whole = match[2];
  const fraction = match[3] ?? '';
  const scaled = BigInt(whole) * 100_000_000n + BigInt(fraction.padEnd(8, '0') || '0');
  const rounded = digits === 0
    ? (scaled + 50_000_000n) / 100_000_000n
    : (scaled + 500_000n) / 1_000_000n;
  const displayWhole = (digits === 0 ? rounded : rounded / 100n).toString();
  const displayFraction = digits === 0 ? '' : (rounded % 100n).toString().padStart(2, '0');
  const grouped = displayWhole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const sign = negative && rounded !== 0n ? '-' : '';
  const amount = `${sign}${grouped}${digits ? `.${displayFraction}` : ''}`;
  if (code === 'USD') return `${sign}$${grouped}${digits ? `.${displayFraction}` : ''}`;
  if (code === 'AFN') return `${amount} AFN`;
  return `${code} ${amount}`;
}
