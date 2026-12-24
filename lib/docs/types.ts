import type { Language } from '@/lib/i18n';

export type LText = Record<Language, string>;

export type DocSection = {
  id: string;
  title: LText;
  body: LText;
  parts?: LText;
};

export type PageGuide = {
  href: string;
  section: LText;
  title: LText;
  why: LText;
  how: LText;
  related: string[];
  who?: LText;
  parts?: LText;
  watch?: LText;
  kind?: string;
  cards?: string[];
  columns?: string[];
  fields?: string[];
  headings?: string[];
  detail?: LText;
  setup?: LText;
};

export function t(en: string, dr: string, ps: string): LText {
  return { en, dr, ps };
}
