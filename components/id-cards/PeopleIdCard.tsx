'use client';

import React from 'react';
import {
  Briefcase,
  Building2,
  CalendarDays,
  Check,
  CreditCard,
  GraduationCap,
  IdCard,
  Mail,
  MapPin,
  Phone,
  UserRound,
} from 'lucide-react';
import { cardFontStack, cardStyleVars, isDarkTemplate, isPortraitLayout } from '@/lib/id-card/defaults';
import type { IdCardFieldKey, IdCardLayout, IdCardPerson, IdCardTemplate } from '@/lib/id-card/types';

type Props = {
  person: IdCardPerson;
  template: IdCardTemplate;
  side: 'front' | 'back';
  scale?: number;
};

type FrontRow = { key: IdCardFieldKey; value: string; icon: typeof UserRound };
type BackRow = { key: IdCardFieldKey; label: string; value: string; icon: typeof UserRound };

export function qrImageUrl(token: string, width = 280, foreground?: string, background?: string) {
  const params = new URLSearchParams({ token, width: String(width) });
  if (foreground) params.set('fg', foreground);
  if (background) params.set('bg', background);
  return `/api/id-cards/qr?${params.toString()}`;
}

export default function PeopleIdCard({ person, template, side, scale = 1 }: Props) {
  const width = template.widthMm;
  const height = template.heightMm;
  const layout = template.layout || 'classic';
  return (
    <div style={{ width: `${width * scale}mm`, height: `${height * scale}mm` }}>
      <article
        className="people-id-card relative overflow-hidden"
        style={{
          width: `${width}mm`,
          height: `${height}mm`,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          borderRadius: layout === 'frame' || layout === 'p-frame' ? '2.4mm' : layout === 'pillar' ? '2mm' : '3.2mm',
          background: template.background,
          color: template.text,
          boxShadow: '0 10px 28px rgba(16, 43, 80, 0.16)',
          fontFamily: cardFontStack(template),
          ...cardStyleVars(template),
        } as React.CSSProperties}
      >
        {side === 'front' ? <Front person={person} template={template} layout={layout} /> : <Back person={person} template={template} layout={layout} />}
      </article>
    </div>
  );
}

function Front({ person, template, layout }: { person: IdCardPerson; template: IdCardTemplate; layout: IdCardLayout }) {
  if (isPortraitLayout(layout)) return <PortraitFront person={person} template={template} layout={layout} />;
  if (layout === 'banner') return <BannerFront person={person} template={template} />;
  if (layout === 'split') return <SplitFront person={person} template={template} />;
  if (layout === 'centered') return <CenteredFront person={person} template={template} />;
  if (layout === 'stripe') return <StripeFront person={person} template={template} />;
  if (layout === 'footer') return <FooterFront person={person} template={template} />;
  if (layout === 'diagonal') return <DiagonalFront person={person} template={template} />;
  if (layout === 'compact') return <CompactFront person={person} template={template} />;
  if (layout === 'badge') return <BadgeFront person={person} template={template} />;
  if (layout === 'frame') return <FrameFront person={person} template={template} />;
  return <ClassicFront person={person} template={template} />;
}

function Back({ person, template, layout }: { person: IdCardPerson; template: IdCardTemplate; layout: IdCardLayout }) {
  if (isPortraitLayout(layout)) return <PortraitBack person={person} template={template} layout={layout} />;
  if (layout === 'banner') return <BannerBack person={person} template={template} />;
  if (layout === 'split') return <SplitBack person={person} template={template} />;
  if (layout === 'centered') return <CenteredBack person={person} template={template} />;
  if (layout === 'stripe') return <StripeBack person={person} template={template} />;
  if (layout === 'footer') return <FooterBack person={person} template={template} />;
  if (layout === 'diagonal') return <DiagonalBack person={person} template={template} />;
  if (layout === 'compact') return <CompactBack person={person} template={template} />;
  if (layout === 'badge') return <BadgeBack person={person} template={template} />;
  if (layout === 'frame') return <FrameBack person={person} template={template} />;
  return <ClassicBack person={person} template={template} />;
}

function PortraitFront({ person, template, layout }: CardProps & { layout: IdCardLayout }) {
  const dark = isDarkTemplate(template);
  const rows = frontRows(person, template);
  const photoW = layout === 'pillar' ? '26mm' : '28mm';
  const photoH = layout === 'pillar' ? '30mm' : layout === 'tall' ? '32mm' : '28mm';

  if (layout === 'p-banner') {
    return (
      <div className="flex h-full flex-col">
        <div className="px-[3.2mm] py-[2.4mm]" style={{ background: template.navy, color: template.footerTextColor }}>
          <PortraitBrand person={person} template={template} light />
          <p className="mt-[1mm] text-center font-extrabold tracking-[0.14em]" style={{ fontSize: 'var(--id-category-size)' }}>{person.categoryLabel}</p>
        </div>
        <div className="flex flex-1 flex-col items-center px-[3.2mm] pt-[2.2mm]">
          <Photo person={person} template={template} width={photoW} height={photoH} />
          <div className="mt-[1.8mm] w-full">
            <FieldStack rows={rows} template={template} person={person} largeName />
          </div>
          <div className="mt-auto mb-[2.4mm]">
            <QrBlock person={person} template={template} size="13mm" />
          </div>
        </div>
      </div>
    );
  }

  if (layout === 'p-split') {
    return (
      <div className="grid h-full grid-cols-[11mm_1fr]">
        <div className="flex items-center justify-center" style={{ background: template.navy }}>
          <p className="font-extrabold tracking-[0.18em]" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', color: template.footerTextColor, fontSize: 'var(--id-category-size)' }}>
            {person.categoryLabel}
          </p>
        </div>
        <div className="flex flex-col items-center px-[2.6mm] py-[2.6mm]">
          <PortraitBrand person={person} template={template} />
          <div className="mt-[1.8mm]">
            <Photo person={person} template={template} width="26mm" height="28mm" />
          </div>
          <div className="mt-[1.8mm] w-full">
            <FieldStack rows={rows} template={template} person={person} />
          </div>
          <div className="mt-auto">
            <QrBlock person={person} template={template} size="12mm" />
          </div>
        </div>
      </div>
    );
  }

  if (layout === 'p-centered') {
    return (
      <div className="flex h-full flex-col items-center px-[3.4mm] pt-[2.6mm] text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={person.organization.logoUrl} alt="" className="h-[7mm] w-[7mm] object-contain" />
        <p className="mt-[1mm] truncate font-extrabold" style={{ fontSize: 'var(--id-header-size)', color: dark ? template.text : 'var(--id-header-color)' }}>{person.organization.name}</p>
        <p className="font-bold tracking-[0.14em]" style={{ fontSize: 'var(--id-category-size)', color: 'var(--id-category-color)' }}>{person.categoryLabel}</p>
        <div className="mt-[1.8mm]">
          <Photo person={person} template={template} width="24mm" height="24mm" round />
        </div>
        <div className="mt-[1.6mm] w-full">
          {rows.map((row) => (
            <p key={row.key} className="truncate" style={{ fontSize: row.key === 'fullName' ? 'var(--id-name-size)' : 'var(--id-body-size)', fontWeight: row.key === 'fullName' ? 'var(--id-name-weight)' : 'var(--id-body-weight)', color: row.key === 'fullName' ? 'var(--id-name-color)' : 'var(--id-text)' }}>
              {row.value}
            </p>
          ))}
        </div>
        <div className="mt-auto mb-[2.4mm] flex flex-col items-center gap-[1.2mm]">
          <StatusPill person={person} template={template} />
          <QrBlock person={person} template={template} size="13mm" />
        </div>
      </div>
    );
  }

  if (layout === 'p-badge') {
    return (
      <div className="flex h-full flex-col">
        <div className="h-[18mm] px-[3.2mm] pt-[2.4mm]" style={{ background: template.navy, color: template.footerTextColor }}>
          <PortraitBrand person={person} template={template} light />
        </div>
        <div className="-mt-[10mm] flex flex-1 flex-col items-center px-[3.2mm]">
          <Photo person={person} template={template} width="22mm" height="22mm" round />
          <p className="mt-[1.6mm] font-extrabold tracking-[0.12em]" style={{ fontSize: 'var(--id-category-size)', color: 'var(--id-category-color)' }}>{person.categoryLabel}</p>
          <div className="mt-[1.6mm] w-full text-center">
            {rows.map((row) => (
              <p key={row.key} className="truncate" style={{ fontSize: row.key === 'fullName' ? 'var(--id-name-size)' : 'var(--id-body-size)', fontWeight: row.key === 'fullName' ? 'var(--id-name-weight)' : 'var(--id-body-weight)', color: row.key === 'fullName' ? 'var(--id-name-color)' : 'var(--id-text)' }}>
                {row.value}
              </p>
            ))}
          </div>
          <div className="mt-auto mb-[2.4mm] flex items-center gap-[2.4mm]">
            <StatusPill person={person} template={template} />
            <QrBlock person={person} template={template} size="12mm" />
          </div>
        </div>
      </div>
    );
  }

  if (layout === 'p-footer') {
    return (
      <div className="flex h-full flex-col px-[3.2mm] pb-[17mm] pt-[2.6mm]">
        <PortraitBrand person={person} template={template} />
        <p className="mt-[1.2mm] text-center font-extrabold tracking-[0.12em]" style={{ fontSize: 'var(--id-category-size)', color: 'var(--id-category-color)' }}>{person.categoryLabel}</p>
        <div className="mt-[1.8mm] flex justify-center">
          <Photo person={person} template={template} width={photoW} height="26mm" />
        </div>
        <div className="mt-[1.8mm]">
          <FieldStack rows={rows} template={template} person={person} hideStatus />
        </div>
        <div className="absolute bottom-0 left-0 right-0 flex h-[16mm] items-center justify-between px-[3.2mm]" style={{ background: template.navy, color: template.footerTextColor }}>
          <div>
            <p className="opacity-80" style={{ fontSize: 'var(--id-meta-size)' }}>ID Number</p>
            <p className="font-extrabold" style={{ fontSize: 'var(--id-name-size)' }}>{person.cardNumber}</p>
            <StatusPill person={person} template={template} />
          </div>
          <QrBlock person={person} template={template} size="12mm" />
        </div>
      </div>
    );
  }

  if (layout === 'p-frame') {
    return (
      <div className="h-full p-[1.4mm]" style={{ background: template.navy }}>
        <div className="h-full p-[1.1mm]" style={{ background: template.primary }}>
          <div className="flex h-full flex-col" style={{ background: template.background }}>
            <div className="px-[2.6mm] py-[2mm] text-center" style={{ borderBottom: `0.45mm solid ${template.primary}` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={person.organization.logoUrl} alt="" className="mx-auto h-[7mm] w-[7mm] object-contain" />
              <p className="mt-[0.8mm] truncate font-extrabold" style={{ fontSize: 'var(--id-header-size)', color: 'var(--id-header-color)' }}>{person.organization.name}</p>
              <p className="font-bold tracking-[0.16em]" style={{ fontSize: 'var(--id-category-size)', color: 'var(--id-category-color)' }}>{person.categoryLabel}</p>
            </div>
            <div className="flex flex-1 flex-col items-center px-[2.8mm] pt-[1.8mm]">
              <div className="p-[0.7mm]" style={{ border: `0.45mm solid ${template.navy}` }}>
                <Photo person={person} template={template} width="24mm" height="26mm" />
              </div>
              <div className="mt-[2.2mm] w-full text-center">
                {rows.map((row) => (
                  <p
                    key={row.key}
                    className="truncate"
                    style={{
                      fontSize: row.key === 'fullName' ? 'var(--id-name-size)' : 'var(--id-body-size)',
                      fontWeight: row.key === 'fullName' ? 'var(--id-name-weight)' : 'var(--id-body-weight)',
                      color: row.key === 'fullName' ? 'var(--id-name-color)' : 'var(--id-text)',
                    }}
                  >
                    {row.value}
                  </p>
                ))}
              </div>
              <div className="mt-auto mb-[2.4mm] flex items-center gap-[2.4mm]">
                <StatusPill person={person} template={template} />
                <div className="p-[0.6mm]" style={{ border: `0.4mm solid ${template.primary}` }}>
                  <QrBlock person={person} template={template} size="12mm" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (layout === 'p-stripe') {
    return (
      <>
        <div className="absolute bottom-0 left-0 top-0 w-[4.6mm]" style={{ background: template.primary }} />
        <div className="flex h-full flex-col items-center px-[3mm] py-[2.6mm] pl-[6.6mm]">
          <PortraitBrand person={person} template={template} />
          <p className="mt-[1.2mm] font-extrabold tracking-[0.12em]" style={{ fontSize: 'var(--id-category-size)', color: 'var(--id-category-color)' }}>{person.categoryLabel}</p>
          <div className="mt-[1.8mm]">
            <Photo person={person} template={template} width="26mm" height="28mm" />
          </div>
          <div className="mt-[1.8mm] w-full">
            <FieldStack rows={rows} template={template} person={person} />
          </div>
          <div className="mt-auto">
            <QrBlock person={person} template={template} size="12mm" />
          </div>
        </div>
      </>
    );
  }

  if (layout === 'tall') {
    return (
      <div className="flex h-full flex-col">
        <div className="h-[3mm]" style={{ background: template.primary }} />
        <div className="flex flex-1 flex-col items-center px-[3.2mm] pt-[2.6mm]">
          <PortraitBrand person={person} template={template} />
          <p className="mt-[1.2mm] font-extrabold tracking-[0.14em]" style={{ fontSize: 'var(--id-category-size)', color: 'var(--id-category-color)' }}>{person.categoryLabel}</p>
          <div className="mt-[2mm]">
            <Photo person={person} template={template} width="30mm" height="34mm" />
          </div>
          <div className="mt-[2mm] w-full">
            <FieldStack rows={rows} template={template} person={person} largeName />
          </div>
          <div className="mt-auto mb-[2.6mm] flex items-center gap-[2.4mm]">
            <StatusPill person={person} template={template} />
            <QrBlock person={person} template={template} size="13mm" />
          </div>
        </div>
      </div>
    );
  }

  if (layout === 'pillar') {
    return (
      <div className="flex h-full flex-col">
        <div className="px-[2.6mm] py-[2.4mm] text-center" style={{ background: template.navy, color: template.footerTextColor }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={person.organization.logoUrl} alt="" className="mx-auto h-[7mm] w-[7mm] object-contain" />
          <p className="mt-[0.8mm] truncate font-extrabold" style={{ fontSize: 'var(--id-header-size)' }}>{person.organization.name}</p>
          <p className="font-bold tracking-[0.16em]" style={{ fontSize: 'var(--id-category-size)' }}>{person.categoryLabel}</p>
        </div>
        <div className="flex flex-1 flex-col items-center px-[2.6mm] pt-[2.4mm]">
          <Photo person={person} template={template} width="26mm" height="30mm" />
          <div className="mt-[2.4mm] w-full text-center">
            {rows.map((row) => (
              <p key={row.key} className="truncate" style={{ fontSize: row.key === 'fullName' ? 'var(--id-name-size)' : 'var(--id-body-size)', fontWeight: row.key === 'fullName' ? 'var(--id-name-weight)' : 'var(--id-body-weight)', color: row.key === 'fullName' ? 'var(--id-name-color)' : 'var(--id-text)' }}>
                {row.value}
              </p>
            ))}
          </div>
          <div className="mt-auto mb-[2.4mm] flex flex-col items-center gap-[1.2mm]">
            <StatusPill person={person} template={template} />
            <QrBlock person={person} template={template} size="13mm" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="px-[3.2mm] py-[2.4mm]" style={{ background: `linear-gradient(180deg, ${template.navy} 0%, ${template.primary} 100%)`, color: template.footerTextColor }}>
        <PortraitBrand person={person} template={template} light />
      </div>
      <div className="flex flex-1 flex-col items-center px-[3.2mm] pt-[2.2mm]">
        <p className="font-extrabold tracking-[0.14em]" style={{ fontSize: 'var(--id-category-size)', color: 'var(--id-category-color)' }}>{person.categoryLabel}</p>
        <div className="mt-[1.8mm]">
          <Photo person={person} template={template} width={photoW} height={photoH} />
        </div>
        <div className="mt-[1.8mm] w-full">
          <FieldStack rows={rows} template={template} person={person} largeName />
        </div>
        <div className="mt-auto mb-[2.4mm]">
          <QrBlock person={person} template={template} size="13mm" />
        </div>
      </div>
    </div>
  );
}

function PortraitBack({ person, template, layout }: CardProps & { layout: IdCardLayout }) {
  const rows = backRows(person, template);
  const hideBrand = layout === 'p-banner' || layout === 'pillar';
  const stacked = (
    <div className="flex h-full flex-col px-[3mm] py-[2.4mm]">
      {hideBrand ? null : <PortraitBrand person={person} template={template} />}
      <div className="mt-[1.8mm] space-y-[0.8mm]">
        {rows.slice(0, 7).map((row) => (
          <div key={row.key} className="flex items-start gap-[1.2mm]">
            {template.showIcons ? (
              <row.icon className="mt-[0.2mm] shrink-0" style={{ color: 'var(--id-icon-color)', width: 'var(--id-icon-size)', height: 'var(--id-icon-size)' }} />
            ) : null}
            <p className="min-w-0 truncate" style={{ fontSize: 'var(--id-label-size)', color: 'var(--id-text)' }}>
              <span className="font-semibold" style={{ color: 'var(--id-label-color)' }}>{row.label}: </span>
              {row.value}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-[2mm] flex justify-center">
        <QrBlock person={person} template={template} size="13mm" />
      </div>
      {template.showQr ? (
        <p className="mt-[1.4mm] text-center font-bold" style={{ fontSize: 'var(--id-meta-size)', color: 'var(--id-category-color)' }}>Scan to verify this card</p>
      ) : null}
      <div className="mt-auto mb-[6.4mm] grid grid-cols-2 gap-[2mm]" style={{ fontSize: 'var(--id-meta-size)', color: 'var(--id-text)' }}>
        <div>
          <p className="font-semibold">Issue Date</p>
          <p>{person.issueDate}</p>
        </div>
        <div className="text-right">
          <p className="font-semibold">Expiry Date</p>
          <p>{person.expiryDate}</p>
        </div>
      </div>
      {layout === 'p-frame' ? null : <BackFooter template={template} />}
    </div>
  );

  if (layout === 'p-banner' || layout === 'pillar') {
    return (
      <div className="flex h-full flex-col">
        <div className="px-[3mm] py-[2.4mm]" style={{ background: template.navy, color: template.footerTextColor }}>
          <PortraitBrand person={person} template={template} light />
        </div>
        <div className="relative flex-1">{stacked}</div>
      </div>
    );
  }

  if (layout === 'p-split' || layout === 'p-stripe') {
    return (
      <>
        <div className="absolute bottom-0 left-0 top-0 w-[4.6mm]" style={{ background: layout === 'p-split' ? template.navy : template.primary }} />
        <div className="h-full pl-[3mm]">{stacked}</div>
      </>
    );
  }

  if (layout === 'p-frame') {
    return (
      <div className="h-full p-[1.4mm]" style={{ background: template.navy }}>
        <div className="relative h-full p-[1.1mm]" style={{ background: template.primary }}>
          <div className="relative h-full" style={{ background: template.background }}>{stacked}</div>
        </div>
      </div>
    );
  }

  if (layout === 'p-footer' || layout === 'tall') {
    return (
      <div className="flex h-full flex-col">
        {layout === 'tall' ? <div className="h-[3mm]" style={{ background: template.primary }} /> : null}
        <div className="relative flex-1">{stacked}</div>
      </div>
    );
  }

  return stacked;
}

function PortraitBrand({ person, template, light }: CardProps & { light?: boolean }) {
  return (
    <div className="flex items-center gap-[2mm]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={person.organization.logoUrl} alt="" className="h-[7mm] w-[7mm] rounded-[1.2mm] object-contain" style={{ background: light ? 'rgba(255,255,255,0.1)' : '#fff' }} />
      <div className="min-w-0">
        <p className="truncate leading-none" style={{ fontSize: 'var(--id-header-size)', fontWeight: 'var(--id-name-weight)', color: light ? template.footerTextColor : 'var(--id-header-color)' }}>
          {person.organization.name}
        </p>
        <p className="mt-[0.5mm] truncate opacity-70" style={{ fontSize: 'var(--id-meta-size)', color: light ? template.footerTextColor : 'var(--id-label-color)' }}>
          {person.organization.tagline || 'Education System'}
        </p>
      </div>
    </div>
  );
}

function ClassicFront({ person, template }: CardProps) {
  const dark = isDarkTemplate(template);
  const rows = frontRows(person, template);
  return (
    <>
      <div className="absolute right-0 top-0 h-[16mm] w-[40mm]" style={{ background: `linear-gradient(135deg, ${template.primary} 0%, ${template.navy} 100%)`, borderBottomLeftRadius: '16mm' }} />
      <div className="absolute bottom-0 left-0 h-[8mm] w-[36mm]" style={{ background: `linear-gradient(90deg, ${template.navy} 0%, ${template.primary} 100%)`, borderTopRightRadius: '11mm' }} />
      <Brand person={person} template={template} dark={dark} category />
      <div className="relative z-[1] mt-[2mm] grid grid-cols-[22mm_1fr_16mm] gap-[2mm] px-[3.4mm]">
        <Photo person={person} template={template} width="21mm" height="26mm" />
        <FieldStack rows={rows} template={template} person={person} />
        <QrBlock person={person} template={template} size="13.5mm" />
      </div>
    </>
  );
}

function BannerFront({ person, template }: CardProps) {
  const rows = frontRows(person, template);
  return (
    <>
      <div className="relative z-[1] flex h-[11mm] items-center justify-between px-[3.4mm]" style={{ background: template.navy, color: template.footerTextColor }}>
        <Brand person={person} template={template} dark light flush compact />
        <p className="font-extrabold tracking-[0.12em]" style={{ fontSize: 'var(--id-category-size)', color: template.footerTextColor }}>{person.categoryLabel}</p>
      </div>
      <div className="relative z-[1] mt-[1.8mm] grid grid-cols-[21mm_1fr_16mm] gap-[2mm] px-[3.4mm]">
        <Photo person={person} template={template} width="20.5mm" height="25.5mm" />
        <FieldStack rows={rows} template={template} person={person} />
        <QrBlock person={person} template={template} size="13mm" />
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-[2.4mm]" style={{ background: template.primary }} />
    </>
  );
}

function SplitFront({ person, template }: CardProps) {
  const rows = frontRows(person, template);
  return (
    <div className="grid h-full grid-cols-[28mm_1fr]">
      <div className="flex flex-col items-center px-[2.2mm] py-[2.6mm]" style={{ background: template.navy, color: template.footerTextColor }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={person.organization.logoUrl} alt="" className="h-[7mm] w-[7mm] object-contain" />
        <p className="mt-[0.8mm] text-center font-bold leading-tight" style={{ fontSize: 'var(--id-meta-size)', color: template.footerTextColor }}>{person.organization.name}</p>
        <div className="mt-[1.8mm]">
          <Photo person={person} template={template} width="19mm" height="23mm" />
        </div>
        <p className="mt-[1.6mm] font-extrabold tracking-[0.1em]" style={{ fontSize: 'var(--id-category-size)', color: template.footerTextColor }}>{person.categoryLabel}</p>
      </div>
      <div className="relative px-[2.8mm] py-[2.8mm]">
        <FieldStack rows={rows} template={template} person={person} largeName />
        <div className="absolute bottom-[2.6mm] right-[2.6mm]">
          <QrBlock person={person} template={template} size="13mm" />
        </div>
      </div>
    </div>
  );
}

function CenteredFront({ person, template }: CardProps) {
  const dark = isDarkTemplate(template);
  const rows = frontRows(person, template).slice(0, 4);
  return (
    <div className="flex h-full flex-col items-center px-[3.6mm] pt-[1.6mm] text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={person.organization.logoUrl} alt="" className="h-[5.5mm] w-[5.5mm] object-contain" />
      <p className="mt-[0.4mm] truncate font-extrabold" style={{ fontSize: 'var(--id-header-size)', color: dark ? template.text : template.headerColor }}>{person.organization.name}</p>
      <p className="font-bold tracking-[0.14em]" style={{ fontSize: 'var(--id-category-size)', color: 'var(--id-category-color)' }}>{person.categoryLabel}</p>
      <div className="mt-[0.8mm]">
        <Photo person={person} template={template} width="15mm" height="15mm" round />
      </div>
      <div className="mt-[0.8mm] w-full">
        {rows.map((row) => (
          <p
            key={row.key}
            className="truncate"
            style={{
              fontSize: row.key === 'fullName' ? 'var(--id-name-size)' : 'var(--id-body-size)',
              fontWeight: row.key === 'fullName' ? 'var(--id-name-weight)' : 'var(--id-body-weight)',
              color: row.key === 'fullName' ? 'var(--id-name-color)' : 'var(--id-text)',
            }}
          >
            {row.value}
          </p>
        ))}
      </div>
      <div className="mt-auto mb-[1.4mm] flex items-center gap-[2.6mm]">
        <StatusPill person={person} template={template} />
        <QrBlock person={person} template={template} size="9.5mm" />
      </div>
    </div>
  );
}

function StripeFront({ person, template }: CardProps) {
  const dark = isDarkTemplate(template);
  const rows = frontRows(person, template);
  return (
    <>
      <div className="absolute bottom-0 left-0 top-0 w-[4.2mm]" style={{ background: template.primary }} />
      <div className="relative z-[1] pl-[6.2mm] pr-[3mm] pt-[2.4mm]">
        <Brand person={person} template={template} dark={dark} category flush />
        <div className="mt-[1.8mm] grid grid-cols-[1fr_21mm] gap-[2.2mm]">
          <div>
            <FieldStack rows={rows} template={template} person={person} />
            <div className="mt-[1.2mm]">
              <QrBlock person={person} template={template} size="11.5mm" />
            </div>
          </div>
          <Photo person={person} template={template} width="20mm" height="26mm" />
        </div>
      </div>
    </>
  );
}

function FooterFront({ person, template }: CardProps) {
  const dark = isDarkTemplate(template);
  const rows = frontRows(person, template);
  return (
    <>
      <div className="px-[3.4mm] pt-[2.4mm]">
        <Brand person={person} template={template} dark={dark} category flush />
        <div className="mt-[1.8mm] grid grid-cols-[21mm_1fr] gap-[2.2mm]">
          <Photo person={person} template={template} width="20.5mm" height="22mm" />
          <FieldStack rows={rows} template={template} person={person} hideStatus />
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 flex h-[11mm] items-center justify-between px-[3.4mm]" style={{ background: template.navy, color: template.footerTextColor }}>
        <div>
          <p className="opacity-80" style={{ fontSize: 'var(--id-meta-size)', color: template.footerTextColor }}>ID Number</p>
          <p className="font-extrabold" style={{ fontSize: 'var(--id-name-size)', color: template.footerTextColor }}>{person.cardNumber}</p>
        </div>
        <StatusPill person={person} template={template} />
        <QrBlock person={person} template={template} size="9.5mm" />
      </div>
    </>
  );
}

function DiagonalFront({ person, template }: CardProps) {
  const rows = frontRows(person, template);
  return (
    <>
      <div className="absolute inset-0" style={{ background: `linear-gradient(125deg, ${template.navy} 0 46%, transparent 46.2%)` }} />
      <div className="relative z-[1] grid h-full grid-cols-[27mm_1fr] px-[3mm] py-[2.6mm]">
        <div style={{ color: template.footerTextColor }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={person.organization.logoUrl} alt="" className="h-[7mm] w-[7mm] object-contain" />
          <p className="mt-[1mm] font-bold leading-tight" style={{ fontSize: 'var(--id-meta-size)', color: template.footerTextColor }}>{person.organization.name}</p>
          <div className="mt-[1.8mm]">
            <Photo person={person} template={template} width="19mm" height="23mm" />
          </div>
        </div>
        <div className="pl-[1.8mm] pt-[6.5mm]">
          <p className="mb-[1.2mm] font-extrabold tracking-[0.12em]" style={{ fontSize: 'var(--id-category-size)', color: 'var(--id-category-color)' }}>{person.categoryLabel}</p>
          <FieldStack rows={rows} template={template} person={person} />
          <div className="mt-[1.2mm]">
            <QrBlock person={person} template={template} size="11.5mm" />
          </div>
        </div>
      </div>
    </>
  );
}

function CompactFront({ person, template }: CardProps) {
  const dark = isDarkTemplate(template);
  const rows = frontRows(person, template);
  return (
    <>
      <div className="h-[2.2mm]" style={{ background: template.primary }} />
      <div className="px-[3mm] pt-[1.8mm]">
        <Brand person={person} template={template} dark={dark} category flush />
        <div className="mt-[1.6mm] flex items-start gap-[2.2mm]">
          <Photo person={person} template={template} width="17mm" height="21mm" />
          <div className="min-w-0 flex-1">
            <FieldStack rows={rows} template={template} person={person} />
          </div>
          <QrBlock person={person} template={template} size="13mm" />
        </div>
      </div>
    </>
  );
}

function BadgeFront({ person, template }: CardProps) {
  const dark = isDarkTemplate(template);
  const rows = frontRows(person, template);
  return (
    <div className="px-[3.2mm] pt-[2.4mm]">
      <div className="flex items-center justify-between">
        <Brand person={person} template={template} dark={dark} flush compact />
        <QrBlock person={person} template={template} size="10.5mm" />
      </div>
      <div className="mt-[1.6mm] flex items-center gap-[2.6mm]">
        <Photo person={person} template={template} width="18mm" height="18mm" round />
        <div className="min-w-0">
          <p className="font-extrabold tracking-[0.12em]" style={{ fontSize: 'var(--id-category-size)', color: 'var(--id-category-color)' }}>{person.categoryLabel}</p>
          <FieldStack rows={rows.slice(0, 3)} template={template} person={person} largeName />
        </div>
      </div>
      <div className="mt-[1.4mm] grid grid-cols-2 gap-x-[2mm] gap-y-[0.6mm]">
        {rows.slice(3).map((row) => (
          <p key={row.key} className="truncate" style={{ fontSize: 'var(--id-body-size)', fontWeight: 'var(--id-body-weight)', color: 'var(--id-text)' }}>{row.value}</p>
        ))}
      </div>
    </div>
  );
}

function FrameFront({ person, template }: CardProps) {
  const rows = frontRows(person, template);
  return (
    <div className="h-full p-[1.3mm]" style={{ background: template.navy }}>
      <div className="h-full p-[1mm]" style={{ background: template.primary }}>
        <div className="flex h-full flex-col px-[2.4mm] py-[1.8mm]" style={{ background: template.background, color: template.text }}>
          <div className="flex items-center justify-between pb-[1.2mm]" style={{ borderBottom: `0.4mm solid ${template.primary}` }}>
            <div className="flex min-w-0 items-center gap-[1.8mm]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={person.organization.logoUrl} alt="" className="h-[7mm] w-[7mm] object-contain" />
              <div className="min-w-0">
                <p className="truncate leading-none" style={{ fontSize: 'var(--id-header-size)', fontWeight: 'var(--id-name-weight)', color: 'var(--id-header-color)' }}>
                  {person.organization.name}
                </p>
                <p className="mt-[0.4mm] truncate" style={{ fontSize: 'var(--id-meta-size)', color: 'var(--id-label-color)' }}>Education System</p>
              </div>
            </div>
            <p className="font-extrabold tracking-[0.14em]" style={{ fontSize: 'var(--id-category-size)', color: 'var(--id-category-color)' }}>{person.categoryLabel}</p>
          </div>
          <div className="mt-[1.6mm] grid flex-1 grid-cols-[21mm_1fr_15mm] gap-[2mm]">
            <div className="p-[0.6mm]" style={{ border: `0.4mm solid ${template.navy}` }}>
              <Photo person={person} template={template} width="19.5mm" height="24mm" />
            </div>
            <FieldStack rows={rows} template={template} person={person} hideStatus />
            <div className="flex flex-col items-center justify-between">
              <div className="p-[0.5mm]" style={{ border: `0.35mm solid ${template.primary}` }}>
                <QrBlock person={person} template={template} size="12mm" />
              </div>
              <StatusPill person={person} template={template} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ClassicBack({ person, template }: CardProps) {
  const dark = isDarkTemplate(template);
  const rows = backRows(person, template);
  return (
    <>
      <div className="absolute right-0 top-0 h-[16mm] w-[46mm]" style={{ background: `linear-gradient(135deg, ${template.primary} 0%, ${template.navy} 100%)`, borderBottomLeftRadius: '16mm' }} />
      <Brand person={person} template={template} dark={dark} tagline />
      <BackBody person={person} template={template} rows={rows} />
      <BackDates person={person} />
      <BackFooter template={template} />
    </>
  );
}

function BannerBack({ person, template }: CardProps) {
  const rows = backRows(person, template);
  return (
    <>
      <div className="flex h-[10.5mm] items-center justify-between px-[3.4mm]" style={{ background: template.navy, color: template.footerTextColor }}>
        <Brand person={person} template={template} dark light flush compact />
        <p className="font-semibold" style={{ fontSize: 'var(--id-meta-size)', color: template.footerTextColor }}>{person.organization.tagline}</p>
      </div>
      <BackBody person={person} template={template} rows={rows} />
      <BackDates person={person} />
      <BackFooter template={template} />
    </>
  );
}

function SplitBack({ person, template }: CardProps) {
  const rows = backRows(person, template);
  return (
    <div className="grid h-full grid-cols-[26mm_1fr]">
      <div className="flex flex-col items-center px-[2mm] py-[2.6mm]" style={{ background: template.navy, color: template.footerTextColor }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={person.organization.logoUrl} alt="" className="h-[7mm] w-[7mm] object-contain" />
        <p className="mt-[1mm] text-center font-bold" style={{ fontSize: 'var(--id-meta-size)', color: template.footerTextColor }}>{person.organization.name}</p>
        <div className="mt-auto mb-[1.8mm]">
          <QrBlock person={person} template={template} size="13mm" />
        </div>
      </div>
      <div className="relative px-[2.8mm] py-[2.6mm]">
        <BackList rows={rows} template={template} />
        <BackDates person={person} inset />
      </div>
    </div>
  );
}

function CenteredBack({ person, template }: CardProps) {
  const rows = backRows(person, template).slice(0, 6);
  return (
    <div className="flex h-full flex-col items-center px-[4.4mm] pt-[2.4mm] text-center">
      <p className="font-extrabold" style={{ fontSize: 'var(--id-header-size)', color: 'var(--id-header-color)' }}>{person.organization.name}</p>
      <div className="mt-[1.6mm] w-full space-y-[0.55mm] text-left">
        {rows.map((row) => (
          <p key={row.key} className="truncate" style={{ fontSize: 'var(--id-label-size)', color: 'var(--id-text)' }}>
            <span className="font-semibold" style={{ color: 'var(--id-label-color)' }}>{row.label}: </span>
            {row.value}
          </p>
        ))}
      </div>
      <div className="mt-auto mb-[6.4mm]">
        <QrBlock person={person} template={template} size="12.5mm" />
      </div>
      <BackFooter template={template} />
    </div>
  );
}

function StripeBack({ person, template }: CardProps) {
  const dark = isDarkTemplate(template);
  const rows = backRows(person, template);
  return (
    <>
      <div className="absolute bottom-0 left-0 top-0 w-[4.2mm]" style={{ background: template.primary }} />
      <div className="pl-[6mm] pt-[2.6mm]">
        <Brand person={person} template={template} dark={dark} tagline flush />
        <BackBody person={person} template={template} rows={rows} />
        <BackDates person={person} />
        <BackFooter template={template} />
      </div>
    </>
  );
}

function FooterBack({ person, template }: CardProps) {
  const dark = isDarkTemplate(template);
  const rows = backRows(person, template);
  return (
    <>
      <Brand person={person} template={template} dark={dark} tagline />
      <div className="px-[3.4mm] pt-[1.4mm]">
        <BackList rows={rows.slice(0, 6)} template={template} />
      </div>
      <div className="absolute bottom-0 left-0 right-0 flex h-[13mm] items-center justify-between px-[3.4mm]" style={{ background: template.navy, color: template.footerTextColor }}>
        <div style={{ fontSize: 'var(--id-meta-size)', color: template.footerTextColor }}>
          <p>Issue {person.issueDate}</p>
          <p>Expiry {person.expiryDate}</p>
        </div>
        <QrBlock person={person} template={template} size="10mm" />
      </div>
    </>
  );
}

function DiagonalBack({ person, template }: CardProps) {
  const rows = backRows(person, template);
  return (
    <>
      <div className="absolute inset-0" style={{ background: `linear-gradient(125deg, ${template.navy} 0 34%, transparent 34.2%)` }} />
      <div className="relative z-[1] px-[3.2mm] pt-[2.4mm]">
        <p className="font-extrabold" style={{ fontSize: 'var(--id-header-size)', color: template.footerTextColor }}>{person.organization.name}</p>
        <div className="mt-[6.5mm]">
          <BackBody person={person} template={template} rows={rows} />
        </div>
      </div>
      <BackDates person={person} />
      <BackFooter template={template} />
    </>
  );
}

function CompactBack({ person, template }: CardProps) {
  const dark = isDarkTemplate(template);
  const rows = backRows(person, template);
  return (
    <>
      <div className="h-[2.2mm]" style={{ background: template.primary }} />
      <div className="px-[3.4mm] pt-[1.8mm]">
        <Brand person={person} template={template} dark={dark} flush />
      </div>
      <BackBody person={person} template={template} rows={rows} />
      <BackDates person={person} />
      <BackFooter template={template} />
    </>
  );
}

function BadgeBack({ person, template }: CardProps) {
  const rows = backRows(person, template);
  return (
    <div className="px-[3.2mm] pt-[2.4mm]">
      <div className="flex items-center gap-[1.8mm]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={person.organization.logoUrl} alt="" className="h-[7mm] w-[7mm] rounded-full object-contain" />
        <div>
          <p className="font-extrabold" style={{ fontSize: 'var(--id-header-size)', color: 'var(--id-header-color)' }}>{person.organization.name}</p>
          <p className="opacity-70" style={{ fontSize: 'var(--id-meta-size)', color: 'var(--id-label-color)' }}>{person.organization.tagline}</p>
        </div>
      </div>
      <div className="mt-[1.6mm] grid grid-cols-[1fr_17mm] gap-[1.8mm]">
        <BackList rows={rows} template={template} />
        <QrBlock person={person} template={template} size="13mm" />
      </div>
      <BackFooter template={template} />
    </div>
  );
}

function FrameBack({ person, template }: CardProps) {
  const rows = backRows(person, template);
  return (
    <div className="h-full p-[1.3mm]" style={{ background: template.navy }}>
      <div className="h-full p-[1mm]" style={{ background: template.primary }}>
        <div className="relative h-full px-[2.2mm] pt-[1.8mm]" style={{ background: template.background }}>
          <div className="flex items-center justify-between pb-[1.2mm]" style={{ borderBottom: `0.4mm solid ${template.primary}` }}>
            <div className="flex min-w-0 items-center gap-[1.8mm]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={person.organization.logoUrl} alt="" className="h-[7mm] w-[7mm] object-contain" />
              <p className="truncate" style={{ fontSize: 'var(--id-header-size)', fontWeight: 'var(--id-name-weight)', color: 'var(--id-header-color)' }}>
                {person.organization.name}
              </p>
            </div>
            <p className="font-semibold" style={{ fontSize: 'var(--id-meta-size)', color: 'var(--id-category-color)' }}>{person.organization.tagline}</p>
          </div>
          <div className="mt-[1.4mm] grid grid-cols-[1fr_18mm] gap-[1.8mm]">
            <BackList rows={rows} template={template} />
            <div className="flex flex-col items-center">
              <div className="p-[0.5mm]" style={{ border: `0.35mm solid ${template.primary}` }}>
                <QrBlock person={person} template={template} size="13mm" />
              </div>
            </div>
          </div>
          <div className="absolute bottom-[2mm] left-[2.2mm] right-[2.2mm] grid grid-cols-2" style={{ fontSize: 'var(--id-meta-size)', color: 'var(--id-text)' }}>
            <p>Issue {person.issueDate}</p>
            <p className="text-right">Expiry {person.expiryDate}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

type CardProps = { person: IdCardPerson; template: IdCardTemplate };

function Brand({
  person,
  template,
  dark,
  light,
  category,
  tagline,
  flush,
  compact,
}: {
  person: IdCardPerson;
  template: IdCardTemplate;
  dark?: boolean;
  light?: boolean;
  category?: boolean;
  tagline?: boolean;
  flush?: boolean;
  compact?: boolean;
}) {
  return (
    <div className={`relative z-[1] flex items-start justify-between ${flush ? '' : 'px-[3.4mm] pt-[2.6mm]'}`}>
      <div className="flex min-w-0 items-center gap-[1.8mm]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={person.organization.logoUrl} alt="" className={`${compact ? 'h-[6.5mm] w-[6.5mm]' : 'h-[8mm] w-[8mm]'} rounded-[1.4mm] object-contain`} style={{ background: dark || light ? 'rgba(255,255,255,0.08)' : '#fff' }} />
        <div className="min-w-0">
          <p className="truncate leading-none" style={{ fontSize: 'var(--id-header-size)', fontWeight: 'var(--id-name-weight)', color: light ? template.footerTextColor : 'var(--id-header-color)' }}>
            {person.organization.name}
          </p>
          <p className="mt-[0.6mm] truncate font-medium opacity-70" style={{ fontSize: 'var(--id-meta-size)', color: light ? template.footerTextColor : 'var(--id-label-color)' }}>Education System</p>
        </div>
      </div>
      {category ? <p className="relative z-[1] pr-[1mm] pt-[1.2mm] font-extrabold tracking-[0.12em]" style={{ fontSize: 'var(--id-category-size)', color: light ? template.footerTextColor : 'var(--id-category-color)' }}>{person.categoryLabel}</p> : null}
      {tagline ? <p className="pt-[1.4mm] font-semibold tracking-wide" style={{ fontSize: 'var(--id-meta-size)', color: light ? template.footerTextColor : 'var(--id-category-color)' }}>{person.organization.tagline}</p> : null}
    </div>
  );
}

function Photo({
  person,
  template,
  width = '21mm',
  height = '26mm',
  round,
}: {
  person: IdCardPerson;
  template: IdCardTemplate;
  width?: string;
  height?: string;
  round?: boolean;
}) {
  if (!template.showPhoto) return <div />;
  const dark = isDarkTemplate(template);
  return (
    <div
      className={`overflow-hidden ${round ? 'rounded-full' : 'rounded-[2mm]'}`}
      style={{ width, height, border: `0.55mm solid ${template.photoBorderColor}`, background: dark ? '#1f2937' : '#e8eef8' }}
    >
      {person.photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={person.photoUrl} alt="" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center font-bold" style={{ color: template.photoBorderColor, fontSize: 'var(--id-name-size)' }}>
          {initials(person.fullName)}
        </div>
      )}
    </div>
  );
}

function FieldStack({
  rows,
  template,
  person,
  largeName,
  hideStatus,
}: {
  rows: FrontRow[];
  template: IdCardTemplate;
  person: IdCardPerson;
  largeName?: boolean;
  hideStatus?: boolean;
}) {
  return (
    <div className="min-w-0 pt-[0.4mm]">
      {rows.map((row) => (
        <div key={row.key} className="mb-[0.85mm] flex items-start gap-[1.2mm]">
          {template.showIcons ? (
            <row.icon
              className="mt-[0.2mm] shrink-0"
              style={{ color: 'var(--id-icon-color)', width: 'var(--id-icon-size)', height: 'var(--id-icon-size)' }}
            />
          ) : null}
          <p
            className="min-w-0 truncate leading-tight"
            style={{
              fontSize: row.key === 'fullName' ? (largeName ? `calc(var(--id-name-size) + 0.3mm)` : 'var(--id-name-size)') : 'var(--id-body-size)',
              fontWeight: row.key === 'fullName' ? 'var(--id-name-weight)' : 'var(--id-body-weight)',
              color: row.key === 'fullName' ? 'var(--id-name-color)' : 'var(--id-text)',
            }}
          >
            {row.value}
          </p>
        </div>
      ))}
      {hideStatus ? null : <StatusPill person={person} template={template} />}
    </div>
  );
}

function StatusPill({ person, template }: CardProps) {
  if (!template.showStatus) return null;
  return (
    <span
      className="mt-[0.6mm] inline-flex items-center gap-[1mm] rounded-full px-[2.2mm] py-[0.7mm] font-extrabold uppercase tracking-wide"
      style={{ background: person.status === 'active' ? template.accent : '#b45309', color: template.statusTextColor, fontSize: 'var(--id-status-size)' }}
    >
      {template.showIcons ? <Check style={{ width: 'calc(var(--id-icon-size) - 0.5mm)', height: 'calc(var(--id-icon-size) - 0.5mm)' }} /> : null}
      {person.status}
    </span>
  );
}

function QrBlock({ person, template, size = '13.5mm' }: CardProps & { size?: string }) {
  if (!template.showQr) return null;
  return (
    <div className="flex flex-col items-center justify-end">
      <div className="rounded-[1.4mm] p-[0.8mm]" style={{ border: `0.3mm solid ${template.primary}33`, background: template.qrBackground }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qrImageUrl(person.verifyToken, 220, template.qrForeground, template.qrBackground)} alt="QR" style={{ width: size, height: size }} />
      </div>
    </div>
  );
}

function BackBody({ person, template, rows }: CardProps & { rows: BackRow[] }) {
  return (
    <div className="relative z-[1] mt-[1.4mm] grid grid-cols-[1fr_20mm] gap-[1.8mm] px-[3.4mm]">
      <BackList rows={rows} template={template} />
      <div className="flex flex-col items-center">
        <QrBlock person={person} template={template} size="14mm" />
        {template.showQr ? (
          <span className="mt-[1.2mm] rounded-full px-[2.4mm] py-[0.6mm] font-bold" style={{ background: template.primary, color: template.statusTextColor, fontSize: 'var(--id-meta-size)' }}>
            Verify Card
          </span>
        ) : null}
      </div>
    </div>
  );
}

function BackList({ rows, template }: { rows: BackRow[]; template: IdCardTemplate }) {
  return (
    <dl className="min-w-0 space-y-[0.4mm]">
      {rows.slice(0, 7).map((row) => (
        <div
          key={row.key}
          className={`grid items-center gap-[0.5mm] leading-tight ${template.showIcons ? 'grid-cols-[3.2mm_24mm_2mm_1fr]' : 'grid-cols-[24mm_2mm_1fr]'}`}
          style={{ fontSize: 'var(--id-label-size)' }}
        >
          {template.showIcons ? (
            <row.icon style={{ color: 'var(--id-icon-color)', width: 'var(--id-icon-size)', height: 'var(--id-icon-size)' }} />
          ) : null}
          <dt className="truncate font-semibold" style={{ color: 'var(--id-label-color)' }}>{row.label}</dt>
          <span className="opacity-50">:</span>
          <dd className="truncate font-semibold" style={{ color: 'var(--id-text)', fontWeight: 'var(--id-body-weight)' }}>{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function BackDates({ person, inset }: { person: IdCardPerson; inset?: boolean }) {
  return (
    <div className={`absolute ${inset ? 'bottom-[2.6mm] left-[2.8mm] right-[2.8mm]' : 'bottom-[6.2mm] left-[3.4mm] right-[3.4mm]'} z-[1] grid grid-cols-3 items-end gap-[1.8mm]`} style={{ fontSize: 'var(--id-meta-size)', color: 'var(--id-text)' }}>
      <div>
        <div className="mb-[0.5mm] h-[4mm] border-b border-current/30 font-serif italic opacity-70">Authorized</div>
        <p className="font-semibold">Authorized Officer</p>
      </div>
      <div className="text-center">
        <p className="font-semibold">Issue Date</p>
        <p>{person.issueDate}</p>
      </div>
      <div className="text-right">
        <p className="font-semibold">Expiry Date</p>
        <p>{person.expiryDate}</p>
      </div>
    </div>
  );
}

function BackFooter({ template }: { template: IdCardTemplate }) {
  return (
    <footer className="absolute bottom-0 left-0 right-0 flex h-[5.6mm] items-center justify-center font-medium" style={{ background: template.navy, color: template.footerTextColor, fontSize: 'var(--id-meta-size)' }}>
      If found, please return to the issuing organization.
    </footer>
  );
}

function frontRows(person: IdCardPerson, template: IdCardTemplate): FrontRow[] {
  return template.frontFields
    .map((key) => ({ key, value: fieldValue(person, key), icon: iconFor(key) }))
    .filter((row) => row.value);
}

function backRows(person: IdCardPerson, template: IdCardTemplate): BackRow[] {
  return template.backFields
    .map((key) => ({
      key,
      label: backLabel(person, key),
      value: fieldValue(person, key) || '—',
      icon: iconFor(key),
    }))
    .filter((row) => row.key !== 'issueDate' && row.key !== 'expiryDate');
}

function fieldValue(person: IdCardPerson, key: IdCardFieldKey) {
  if (key === 'organization') return person.organization.name;
  if (key === 'phone') return person.organization.phone || person.phone || '';
  if (key === 'email') return person.organization.email || person.email || '';
  if (key === 'address') return person.organization.address || person.address || '';
  const value = person[key as keyof IdCardPerson];
  return typeof value === 'string' ? value : '';
}

function backLabel(person: IdCardPerson, key: IdCardFieldKey) {
  if (key === 'joinDate') return person.category === 'student' ? 'Enrollment Date' : 'Joining Date';
  if (key === 'employmentType') return person.category === 'student' ? 'Enrollment Type' : 'Employment Type';
  if (key === 'department') return person.category === 'student' ? 'Program' : 'Department';
  const labels: Record<IdCardFieldKey, string> = {
    fullName: 'Name',
    roleTitle: 'Role',
    cardNumber: 'ID Number',
    department: 'Department',
    campus: 'Campus',
    className: 'Class',
    academicYear: 'Academic Year',
    fatherName: 'Father Name',
    phone: 'Phone',
    email: 'Email',
    address: 'Address',
    emergencyContact: 'Emergency Contact',
    joinDate: 'Joining Date',
    employmentType: 'Employment Type',
    issueDate: 'Issue Date',
    expiryDate: 'Expiry Date',
    organization: 'Organization',
    status: 'Status',
  };
  return labels[key];
}

function iconFor(key: IdCardFieldKey) {
  if (key === 'fullName' || key === 'fatherName') return UserRound;
  if (key === 'roleTitle') return Briefcase;
  if (key === 'cardNumber') return IdCard;
  if (key === 'department' || key === 'className') return GraduationCap;
  if (key === 'campus' || key === 'address') return MapPin;
  if (key === 'phone' || key === 'emergencyContact') return Phone;
  if (key === 'email') return Mail;
  if (key === 'organization') return Building2;
  if (key === 'joinDate' || key === 'issueDate' || key === 'expiryDate' || key === 'academicYear') return CalendarDays;
  return CreditCard;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}
