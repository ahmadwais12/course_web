'use client';

import React from 'react';
import { BookOpen, ClipboardList, FileText, RotateCcw, Wallet } from 'lucide-react';
import { EmptyState, PageHeader, SectionPanel } from '@/components/ports';

const plannedWorkflows = [
  {
    title: 'Book catalogue',
    description: 'Titles, authors, ISBN, subjects, publishers, and searchable catalogue records.',
    icon: BookOpen,
  },
  {
    title: 'Copies and accession',
    description: 'Copy-level barcodes, accession numbers, condition, branch, and shelf location.',
    icon: ClipboardList,
  },
  {
    title: 'Issue and return',
    description: 'Member borrowing, due dates, renewals, reservations, and circulation history.',
    icon: RotateCcw,
  },
  {
    title: 'Fines and reports',
    description: 'Overdue/lost-book charges, collection records, and circulation reports.',
    icon: Wallet,
  },
];

export default function BooksPage() {
  return (
    <div className="min-w-0 space-y-4">
      <PageHeader
        title="Library & Books"
        description="Library catalogue and circulation management for institute branches."
        pill="INTEGRATION REQUIRED"
        pillTone="neutral"
      />

      <SectionPanel>
        <EmptyState
          title="Live library data is not connected"
          description="The previous screen displayed hard-coded sample books. Those records have been removed so they cannot be mistaken for real institute inventory. A tenant-scoped library API and database workflow are required before this page can manage books."
        />
      </SectionPanel>

      <SectionPanel
        title="Library workflows to implement"
        description="These are the functional areas required for a complete institute library module."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {plannedWorkflows.map((workflow) => {
            const Icon = workflow.icon;
            return (
              <article
                key={workflow.title}
                className="flex min-w-0 gap-3 rounded-xl border border-border bg-background p-4"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                  <Icon size={19} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-foreground">{workflow.title}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{workflow.description}</p>
                </div>
              </article>
            );
          })}
        </div>
      </SectionPanel>

      <p className="flex items-start gap-2 text-xs text-muted-foreground">
        <FileText size={14} className="mt-0.5 shrink-0" />
        Do not enter real circulation or fine data here until tenant isolation, branch scope, and transactional stock/copy movements are implemented.
      </p>
    </div>
  );
}
