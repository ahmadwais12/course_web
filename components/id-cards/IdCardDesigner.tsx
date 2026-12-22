'use client';

import React from 'react';
import { Dropdown, InputField, PortButton, SectionPanel } from '@/components/ports';
import PeopleIdCard from '@/components/id-cards/PeopleIdCard';
import { PRESET_TEMPLATES } from '@/lib/id-card/defaults';
import { ID_CARD_FIELD_LABELS, type IdCardFieldKey, type IdCardPerson, type IdCardPreset, type IdCardTemplate } from '@/lib/id-card/types';

const PRESET_OPTIONS = [
  { value: 'professional-blue', label: 'Professional Blue' },
  { value: 'minimal-white', label: 'Minimal White' },
  { value: 'premium-dark', label: 'Premium Dark' },
];

const FIELD_OPTIONS = (Object.keys(ID_CARD_FIELD_LABELS) as IdCardFieldKey[]).map((key) => ({
  value: key,
  label: ID_CARD_FIELD_LABELS[key],
}));

type Props = {
  person: IdCardPerson | null;
  template: IdCardTemplate;
  canEdit: boolean;
  saving: boolean;
  onChange: (next: IdCardTemplate) => void;
  onSave: () => void;
  onReset: () => void;
};

export default function IdCardDesigner({ person, template, canEdit, saving, onChange, onSave, onReset }: Props) {
  const patch = (partial: Partial<IdCardTemplate>) => onChange({ ...template, ...partial });

  const toggleField = (side: 'frontFields' | 'backFields', key: IdCardFieldKey) => {
    const current = template[side];
    const next = current.includes(key) ? current.filter((item) => item !== key) : [...current, key];
    patch({ [side]: next });
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[320px_1fr]">
      <SectionPanel title="Card design" description="Colors, fields, and QR stay live on every card.">
        <div className="space-y-3">
          <Dropdown
            label="Template"
            value={template.preset}
            options={PRESET_OPTIONS}
            onChange={(value) => onChange({ ...PRESET_TEMPLATES[value as IdCardPreset] })}
            disabled={!canEdit}
          />
          <div className="grid grid-cols-2 gap-2">
            <ColorField label="Primary" value={template.primary} disabled={!canEdit} onChange={(primary) => patch({ primary })} />
            <ColorField label="Navy" value={template.navy} disabled={!canEdit} onChange={(navy) => patch({ navy })} />
            <ColorField label="Background" value={template.background} disabled={!canEdit} onChange={(background) => patch({ background })} />
            <ColorField label="Text" value={template.text} disabled={!canEdit} onChange={(text) => patch({ text })} />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={template.showPhoto} disabled={!canEdit} onChange={(e) => patch({ showPhoto: e.target.checked })} />
            Show photograph
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={template.showQr} disabled={!canEdit} onChange={(e) => patch({ showQr: e.target.checked })} />
            Show QR code
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={template.showStatus} disabled={!canEdit} onChange={(e) => patch({ showStatus: e.target.checked })} />
            Show status badge
          </label>
          <FieldChecklist title="Front fields" selected={template.frontFields} disabled={!canEdit} onToggle={(key) => toggleField('frontFields', key)} />
          <FieldChecklist title="Back fields" selected={template.backFields} disabled={!canEdit} onToggle={(key) => toggleField('backFields', key)} />
          {canEdit ? (
            <div className="flex gap-2 pt-1">
              <PortButton variant="primary" onClick={onSave} disabled={saving}>
                {saving ? 'Saving…' : 'Save design'}
              </PortButton>
              <PortButton onClick={onReset}>Restore default</PortButton>
            </div>
          ) : null}
        </div>
      </SectionPanel>

      <SectionPanel title="Live preview" description="CR80 · 85.60 × 53.98 mm · front and back">
        {person ? (
          <div className="flex flex-wrap items-start gap-6">
            <PreviewBlock label="FRONT">
              <PeopleIdCard person={person} template={template} side="front" scale={1.55} />
            </PreviewBlock>
            <PreviewBlock label="BACK">
              <PeopleIdCard person={person} template={template} side="back" scale={1.55} />
            </PreviewBlock>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Select a person from the directory to preview the design.</p>
        )}
      </SectionPanel>
    </div>
  );
}

function PreviewBlock({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <span className="inline-flex rounded-full bg-[#102B50] px-3 py-1 text-xs font-bold tracking-wide text-white">{label}</span>
      {children}
    </div>
  );
}

function ColorField({
  label,
  value,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-xs font-semibold text-muted-foreground">
      {label}
      <span className="mt-1 flex items-center gap-2">
        <input type="color" value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} className="h-9 w-10 rounded border border-border bg-card" />
        <InputField value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} />
      </span>
    </label>
  );
}

function FieldChecklist({
  title,
  selected,
  disabled,
  onToggle,
}: {
  title: string;
  selected: IdCardFieldKey[];
  disabled?: boolean;
  onToggle: (key: IdCardFieldKey) => void;
}) {
  return (
    <div>
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</p>
      <div className="grid max-h-40 grid-cols-1 gap-1 overflow-auto rounded-md border border-border p-2">
        {FIELD_OPTIONS.map((field) => (
          <label key={field.value} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={selected.includes(field.value as IdCardFieldKey)}
              disabled={disabled}
              onChange={() => onToggle(field.value as IdCardFieldKey)}
            />
            {field.label}
          </label>
        ))}
      </div>
    </div>
  );
}
