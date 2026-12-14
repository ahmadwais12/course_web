'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import SectionHeader from '@/components/landing/SectionHeader';

export type FaqItem = { question: string; answer: string };

export default function Faq({
  items,
  eyebrow = 'FAQ',
  title = 'Questions, answered',
  description,
}: {
  items: FaqItem[];
  eyebrow?: string;
  title?: string;
  description?: string;
}) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div>
      <SectionHeader eyebrow={eyebrow} title={title} description={description} align="center" />
      <div className="mx-auto mt-8 max-w-2xl divide-y divide-[var(--mkt-line)] border-y border-[var(--mkt-line)]">
        {items.map((item, index) => {
          const isOpen = index === open;
          return (
            <div key={item.question}>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : index)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 py-4 text-start transition-colors hover:text-[var(--mkt-accent-deep)]"
              >
                <span className="text-sm font-semibold sm:text-[15px]">{item.question}</span>
                <ChevronDown
                  size={16}
                  className={`shrink-0 text-[var(--mkt-ink-faint)] transition-transform duration-300 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <div
                className={`grid transition-all duration-300 ease-out ${
                  isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <p className="pb-4 text-sm leading-[1.55] text-[var(--mkt-ink-muted)]">
                    {item.answer}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
