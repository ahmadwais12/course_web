import type { CSSProperties } from 'react';

/** Marketing visual system — light studio, teal signal, cool paper (not dark/glacier, purple, or cream). */
export const MARKETING = {
  ink: '#152028',
  inkMuted: 'rgba(21, 32, 40, 0.62)',
  inkFaint: 'rgba(21, 32, 40, 0.42)',
  paper: '#f4f6f8',
  paperRaised: '#ffffff',
  wash: '#e7f2ef',
  accent: '#0e7c6b',
  accentSoft: '#d4ebe6',
  accentDeep: '#0a5c4f',
  line: 'rgba(21, 32, 40, 0.1)',
  lineStrong: 'rgba(21, 32, 40, 0.16)',
} as const;

export const marketingCssVars = {
  '--mkt-ink': MARKETING.ink,
  '--mkt-ink-muted': MARKETING.inkMuted,
  '--mkt-ink-faint': MARKETING.inkFaint,
  '--mkt-paper': MARKETING.paper,
  '--mkt-raised': MARKETING.paperRaised,
  '--mkt-wash': MARKETING.wash,
  '--mkt-accent': MARKETING.accent,
  '--mkt-accent-soft': MARKETING.accentSoft,
  '--mkt-accent-deep': MARKETING.accentDeep,
  '--mkt-line': MARKETING.line,
  '--mkt-line-strong': MARKETING.lineStrong,
} as CSSProperties;
