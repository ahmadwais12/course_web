'use client';

import React, { useState } from 'react';
import { Dropdown, FieldLabel, FormDialog, InputField, PortButton, SectionPanel } from '@/components/ports';
import PeopleIdCard from '@/components/id-cards/PeopleIdCard';
import {
  ID_CARD_FONT_OPTIONS,
  ID_CARD_LANDSCAPE_LAYOUTS,
  ID_CARD_LAYOUT_CATALOG,
  ID_CARD_PORTRAIT_LAYOUTS,
  ID_CARD_PRESET_OPTIONS,
  ID_CARD_WEIGHT_OPTIONS,
  applyCardLayout,
  applyColorPreset,
  cardPreviewScale,
  cardSizeLabel,
} from '@/lib/id-card/defaults';
import {
  ID_CARD_FIELD_LABELS,
  type IdCardFieldKey,
  type IdCardFontId,
  type IdCardLayout,
  type IdCardPerson,
  type IdCardPreset,
  type IdCardTemplate,
} from '@/lib/id-card/types';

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
  const [layoutOpen, setLayoutOpen] = useState(false);
  const patch = (partial: Partial<IdCardTemplate>) => onChange({ ...template, ...partial });
  const currentLayout = ID_CARD_LAYOUT_CATALOG.find((item) => item.id === template.layout);

  const toggleField = (side: 'frontFields' | 'backFields', key: IdCardFieldKey) => {
    const current = template[side];
    const next = current.includes(key) ? current.filter((item) => item !== key) : [...current, key];
    patch({ [side]: next });
  };

  return (
    <div className="space-y-4">
      <div className="grid items-start gap-4 xl:grid-cols-[380px_auto]">
        <SectionPanel title="Card design" description="Pick colors and a layout. Fields and QR stay live on every card.">
          <div className="space-y-3">
            <Dropdown
              label="Colors"
              value={template.preset}
              options={ID_CARD_PRESET_OPTIONS}
              onChange={(value) => onChange(applyColorPreset(template, value as IdCardPreset))}
              disabled={!canEdit}
            />
            <div className="space-y-1.5">
              <FieldLabel>Layout</FieldLabel>
              <PortButton className="w-full justify-between" onClick={() => setLayoutOpen(true)}>
                {currentLayout
                  ? `${currentLayout.orientation === 'portrait' ? 'Portrait' : 'Landscape'} · ${currentLayout.label}`
                  : 'Choose layout'}
              </PortButton>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <ColorField label="Primary" value={template.primary} disabled={!canEdit} onChange={(primary) => patch({ primary })} />
              <ColorField label="Navy" value={template.navy} disabled={!canEdit} onChange={(navy) => patch({ navy })} />
              <ColorField label="Background" value={template.background} disabled={!canEdit} onChange={(background) => patch({ background })} />
              <ColorField label="Accent" value={template.accent} disabled={!canEdit} onChange={(accent) => patch({ accent })} />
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
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={template.showIcons} disabled={!canEdit} onChange={(e) => patch({ showIcons: e.target.checked })} />
              Show field icons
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

        <SectionPanel
          title="Live preview"
          description={`${cardSizeLabel(template)} · front and back`}
          className="h-fit w-fit max-w-full"
          bodyClassName="p-3"
        >
          {person ? (
            <div className="flex w-fit max-w-full flex-wrap items-start gap-3">
              <PreviewBlock label="FRONT">
                <PeopleIdCard person={person} template={template} side="front" scale={cardPreviewScale(template, 'live')} />
              </PreviewBlock>
              <PreviewBlock label="BACK">
                <PeopleIdCard person={person} template={template} side="back" scale={cardPreviewScale(template, 'live')} />
              </PreviewBlock>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Select a person from the directory to preview the design.</p>
          )}
        </SectionPanel>
      </div>

      <SectionPanel title="Text & icons" description="Change text colors, font, sizes, icon color, and icon size. Values are in millimeters.">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <Dropdown
              label="Font"
              value={template.fontFamily}
              options={ID_CARD_FONT_OPTIONS}
              onChange={(value) => patch({ fontFamily: value as IdCardFontId })}
              disabled={!canEdit}
            />
            <div className="grid grid-cols-2 gap-2">
              <Dropdown
                label="Name weight"
                value={String(template.nameFontWeight)}
                options={ID_CARD_WEIGHT_OPTIONS}
                onChange={(value) => patch({ nameFontWeight: Number(value) })}
                disabled={!canEdit}
              />
              <Dropdown
                label="Body weight"
                value={String(template.bodyFontWeight)}
                options={ID_CARD_WEIGHT_OPTIONS}
                onChange={(value) => patch({ bodyFontWeight: Number(value) })}
                disabled={!canEdit}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <ColorField label="Body text" value={template.text} disabled={!canEdit} onChange={(text) => patch({ text })} />
              <ColorField label="Name text" value={template.nameColor} disabled={!canEdit} onChange={(nameColor) => patch({ nameColor })} />
              <ColorField label="Header text" value={template.headerColor} disabled={!canEdit} onChange={(headerColor) => patch({ headerColor })} />
              <ColorField label="Label text" value={template.labelColor} disabled={!canEdit} onChange={(labelColor) => patch({ labelColor })} />
              <ColorField label="Category text" value={template.categoryColor} disabled={!canEdit} onChange={(categoryColor) => patch({ categoryColor })} />
              <ColorField label="Icon color" value={template.iconColor} disabled={!canEdit} onChange={(iconColor) => patch({ iconColor })} />
              <ColorField label="Status text" value={template.statusTextColor} disabled={!canEdit} onChange={(statusTextColor) => patch({ statusTextColor })} />
              <ColorField label="Footer text" value={template.footerTextColor} disabled={!canEdit} onChange={(footerTextColor) => patch({ footerTextColor })} />
              <ColorField label="Photo border" value={template.photoBorderColor} disabled={!canEdit} onChange={(photoBorderColor) => patch({ photoBorderColor })} />
              <ColorField label="QR dark" value={template.qrForeground} disabled={!canEdit} onChange={(qrForeground) => patch({ qrForeground })} />
              <ColorField label="QR light" value={template.qrBackground} disabled={!canEdit} onChange={(qrBackground) => patch({ qrBackground })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 content-start">
            <SizeField label="Name size" value={template.nameFontMm} min={1.8} max={5.2} disabled={!canEdit} onChange={(nameFontMm) => patch({ nameFontMm })} />
            <SizeField label="Body size" value={template.bodyFontMm} min={1.4} max={4.2} disabled={!canEdit} onChange={(bodyFontMm) => patch({ bodyFontMm })} />
            <SizeField label="Header size" value={template.headerFontMm} min={1.8} max={5} disabled={!canEdit} onChange={(headerFontMm) => patch({ headerFontMm })} />
            <SizeField label="Meta size" value={template.metaFontMm} min={1.2} max={3.4} disabled={!canEdit} onChange={(metaFontMm) => patch({ metaFontMm })} />
            <SizeField label="Label size" value={template.labelFontMm} min={1.2} max={3.4} disabled={!canEdit} onChange={(labelFontMm) => patch({ labelFontMm })} />
            <SizeField label="Category size" value={template.categoryFontMm} min={1.4} max={3.8} disabled={!canEdit} onChange={(categoryFontMm) => patch({ categoryFontMm })} />
            <SizeField label="Status size" value={template.statusFontMm} min={1.4} max={3.4} disabled={!canEdit} onChange={(statusFontMm) => patch({ statusFontMm })} />
            <SizeField label="Icon size" value={template.iconSizeMm} min={1.8} max={5.5} disabled={!canEdit} onChange={(iconSizeMm) => patch({ iconSizeMm })} />
          </div>
        </div>
      </SectionPanel>

      <FormDialog
        open={layoutOpen}
        title="Choose layout"
        onClose={() => setLayoutOpen(false)}
        maxWidth="2xl"
        className="max-w-6xl"
        footer={
          <PortButton variant="ghost" type="button" onClick={() => setLayoutOpen(false)}>
            Close
          </PortButton>
        }
      >
        {person ? (
          <div className="space-y-5">
            <LayoutGallery
              title="Landscape layouts"
              items={ID_CARD_LANDSCAPE_LAYOUTS}
              person={person}
              template={template}
              canEdit={canEdit}
              onSelect={(layout) => {
                onChange(applyCardLayout(template, layout));
                setLayoutOpen(false);
              }}
            />
            <LayoutGallery
              title="Portrait layouts"
              items={ID_CARD_PORTRAIT_LAYOUTS}
              person={person}
              template={template}
              canEdit={canEdit}
              onSelect={(layout) => {
                onChange(applyCardLayout(template, layout));
                setLayoutOpen(false);
              }}
            />
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Select a person from the directory to preview the landscape and portrait layouts.</p>
        )}
      </FormDialog>
    </div>
  );
}

function LayoutGallery({
  title,
  items,
  person,
  template,
  canEdit,
  onSelect,
}: {
  title: string;
  items: { id: IdCardLayout; label: string; orientation: 'landscape' | 'portrait' }[];
  person: IdCardPerson;
  template: IdCardTemplate;
  canEdit: boolean;
  onSelect: (layout: IdCardLayout) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</p>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {items.map((item) => {
          const active = template.layout === item.id;
          const preview = applyCardLayout(template, item.id);
          return (
            <button
              key={item.id}
              type="button"
              disabled={!canEdit}
              onClick={() => onSelect(item.id)}
              className={`rounded-xl border p-2 text-left transition ${
                active
                  ? 'border-[color:var(--brand)] bg-muted'
                  : 'border-border bg-card hover:bg-muted/60'
              }`}
            >
              <div className={`flex items-center justify-center overflow-hidden rounded-lg bg-muted/40 p-1 ${item.orientation === 'portrait' ? 'min-h-[156px]' : 'min-h-[104px]'}`}>
                <PeopleIdCard person={person} template={preview} side="front" scale={cardPreviewScale(preview, 'picker')} />
              </div>
              <span className="mt-2 block truncate text-xs font-semibold">{item.label}</span>
            </button>
          );
        })}
      </div>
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

function SizeField({
  label,
  value,
  min,
  max,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <InputField
      label={`${label} (mm)`}
      type="number"
      min={min}
      max={max}
      step={0.1}
      value={String(value)}
      disabled={disabled}
      onChange={(e) => {
        const next = Number(e.target.value);
        if (Number.isFinite(next) && next > 0) onChange(next);
      }}
    />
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
