import { cardFontStack, cardStyleVars, isPortraitLayout } from '@/lib/id-card/defaults';
import type { IdCardFieldKey, IdCardLayout, IdCardPerson, IdCardTemplate } from '@/lib/id-card/types';

function qrSrc(token: string, template: IdCardTemplate) {
  const params = new URLSearchParams({
    token,
    width: '280',
    fg: template.qrForeground,
    bg: template.qrBackground,
  });
  return `/api/id-cards/qr?${params.toString()}`;
}

function esc(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function photoHtml(person: IdCardPerson, template: IdCardTemplate, width = '21mm', height = '26mm', round = false) {
  if (!template.showPhoto) return '';
  const inner = person.photoUrl
    ? `<img src="${esc(person.photoUrl)}" alt="" />`
    : `<b>${esc(initials(person.fullName))}</b>`;
  return `<div class="photo${round ? ' round' : ''}" style="width:${width};height:${height};border-color:${template.photoBorderColor}">${inner}</div>`;
}

function qrHtml(person: IdCardPerson, template: IdCardTemplate, size = '13.5mm') {
  if (!template.showQr) return '';
  return `<div class="qr" style="background:${template.qrBackground}"><img src="${qrSrc(person.verifyToken, template)}" alt="QR" style="width:${size};height:${size};display:block" /></div>`;
}

function statusHtml(person: IdCardPerson, template: IdCardTemplate) {
  if (!template.showStatus) return '';
  return `<span class="status" style="background:${person.status === 'active' ? template.accent : '#b45309'};color:${template.statusTextColor}">${esc(person.status.toUpperCase())}</span>`;
}

function frontMeta(person: IdCardPerson, template: IdCardTemplate, hideStatus = false) {
  const rows = template.frontFields
    .map((key) => fieldValue(person, key))
    .filter(Boolean)
    .map((value, index) => `<p class="${index === 0 ? 'name' : ''}">${esc(value)}</p>`)
    .join('');
  return `<div class="meta">${rows}${hideStatus ? '' : statusHtml(person, template)}</div>`;
}

function backList(person: IdCardPerson, template: IdCardTemplate, limit = 7) {
  return template.backFields
    .filter((key) => key !== 'issueDate' && key !== 'expiryDate')
    .slice(0, limit)
    .map((key) => `<div><dt>${esc(backLabel(person, key))}</dt><dd>${esc(fieldValue(person, key) || '—')}</dd></div>`)
    .join('');
}

function brandHtml(person: IdCardPerson, light = false) {
  return `<div class="brand"><img src="${esc(person.organization.logoUrl)}" alt="" /><div><strong style="${light ? 'color:#fff' : ''}">${esc(person.organization.name)}</strong><span>Education System</span></div></div>`;
}

function datesHtml(person: IdCardPerson) {
  return `<div class="dates"><div>Authorized Officer</div><div>Issue Date<br/>${esc(person.issueDate)}</div><div>Expiry Date<br/>${esc(person.expiryDate)}</div></div>`;
}

function footerHtml(template: IdCardTemplate) {
  return `<footer style="background:${template.navy};color:${template.footerTextColor}">If found, please return to the issuing organization.</footer>`;
}

function cardHtml(person: IdCardPerson, template: IdCardTemplate, side: 'front' | 'back') {
  const layout = (template.layout || 'classic') as IdCardLayout;
  const radius = layout === 'frame' || layout === 'p-frame' ? '2.4mm' : layout === 'pillar' ? '2mm' : '3.2mm';
  const body = side === 'front' ? frontHtml(person, template, layout) : backHtml(person, template, layout);
  const vars = Object.entries(cardStyleVars(template))
    .map(([key, value]) => `${key}:${value}`)
    .join(';');
  const fontFamily = cardFontStack(template).replace(/"/g, "'");
  return `<article class="card layout-${layout}" style="background:${template.background};color:${template.text};border-radius:${radius};font-family:${fontFamily};${vars}">${body}</article>`;
}

function portraitFrontHtml(person: IdCardPerson, template: IdCardTemplate, layout: IdCardLayout) {
  const photo = photoHtml(
    person,
    template,
    layout === 'pillar' ? '26mm' : layout === 'p-centered' || layout === 'p-badge' ? '22mm' : layout === 'tall' ? '30mm' : '28mm',
    layout === 'pillar' ? '30mm' : layout === 'p-centered' || layout === 'p-badge' ? '22mm' : layout === 'tall' ? '34mm' : '28mm',
    layout === 'p-centered' || layout === 'p-badge'
  );
  const brand = `<div class="p-brand">${brandHtml(person, layout === 'p-banner' || layout === 'pillar' || layout === 'p-classic' || layout === 'p-badge')}</div>`;
  const fields = frontMeta(person, template, layout === 'p-footer');
  const qr = qrHtml(person, template, '13mm');
  if (layout === 'p-banner' || layout === 'pillar') {
    return `<div class="p-head" style="background:${template.navy}">${brand}<em>${esc(person.categoryLabel)}</em></div>
      <div class="p-body">${photo}${fields}${statusHtml(person, template)}${qr}</div>`;
  }
  if (layout === 'p-split') {
    return `<div class="p-split"><aside style="background:${template.navy}"><span>${esc(person.categoryLabel)}</span></aside>
      <div class="p-body">${brand}${photo}${fields}${qr}</div></div>`;
  }
  if (layout === 'p-badge') {
    return `<div class="p-head short" style="background:${template.navy}">${brand}</div>
      <div class="p-body badge">${photo}<em>${esc(person.categoryLabel)}</em>${fields}${qr}</div>`;
  }
  if (layout === 'p-footer') {
    return `<div class="p-body footer-pad">${brand}${photo}${fields}</div>
      <div class="p-foot" style="background:${template.navy}"><div><small>ID Number</small><b>${esc(person.cardNumber)}</b>${statusHtml(person, template)}</div>${qr}</div>`;
  }
  if (layout === 'p-frame') {
    return `<div class="p-frame" style="background:${template.navy}"><div class="p-frame-gold" style="background:${template.primary}"><div class="p-body" style="background:${template.background}">
      <div class="p-frame-head" style="border-bottom:0.45mm solid ${template.primary}">
        <img src="${esc(person.organization.logoUrl)}" alt="" />
        <strong>${esc(person.organization.name)}</strong>
        <em>${esc(person.categoryLabel)}</em>
      </div>
      <div class="p-photo-frame" style="border-color:${template.navy}">${photo}</div>
      ${fields}${statusHtml(person, template)}
      <div class="p-qr-frame" style="border-color:${template.primary}">${qr}</div>
    </div></div></div>`;
  }
  if (layout === 'p-stripe') {
    return `<div class="stripe" style="background:${template.primary}"></div>
      <div class="p-body stripe-pad">${brand}<em>${esc(person.categoryLabel)}</em>${photo}${fields}${qr}</div>`;
  }
  if (layout === 'tall') {
    return `<div class="topbar" style="background:${template.primary}"></div>
      <div class="p-body">${brand}<em>${esc(person.categoryLabel)}</em>${photo}${fields}${qr}</div>`;
  }
  if (layout === 'p-centered') {
    return `<div class="p-body centered">${brand}<em>${esc(person.categoryLabel)}</em>${photo}${fields}${statusHtml(person, template)}${qr}</div>`;
  }
  return `<div class="p-head" style="background:linear-gradient(180deg,${template.navy},${template.primary})">${brand}</div>
    <div class="p-body"><em>${esc(person.categoryLabel)}</em>${photo}${fields}${qr}</div>`;
}

function portraitBackHtml(person: IdCardPerson, template: IdCardTemplate, layout: IdCardLayout) {
  const rows = template.backFields
    .filter((key) => key !== 'issueDate' && key !== 'expiryDate')
    .slice(0, 7)
    .map((key) => `<p><b>${esc(backLabel(person, key))}:</b> ${esc(fieldValue(person, key) || '—')}</p>`)
    .join('');
  const hideBrand = layout === 'p-banner' || layout === 'pillar';
  const body = `<div class="p-body">
      ${hideBrand ? '' : `<div class="p-brand">${brandHtml(person)}</div>`}
      <div class="p-back-list">${rows}</div>
      ${qrHtml(person, template, '13mm')}
      <div class="p-dates"><span>Issue ${esc(person.issueDate)}</span><span>Expiry ${esc(person.expiryDate)}</span></div>
    </div>${layout === 'p-frame' ? '' : footerHtml(template)}`;
  if (layout === 'p-banner' || layout === 'pillar') {
    return `<div class="p-head" style="background:${template.navy}"><div class="p-brand">${brandHtml(person, true)}</div></div>${body}`;
  }
  if (layout === 'p-frame') {
    return `<div class="p-frame" style="background:${template.navy}"><div class="p-frame-gold" style="background:${template.primary}"><div style="background:${template.background};height:100%;position:relative">${body}</div></div></div>`;
  }
  if (layout === 'p-stripe' || layout === 'p-split') {
    return `<div class="stripe" style="background:${layout === 'p-split' ? template.navy : template.primary}"></div>${body}`;
  }
  if (layout === 'tall') return `<div class="topbar" style="background:${template.primary}"></div>${body}`;
  return body;
}

function frontHtml(person: IdCardPerson, template: IdCardTemplate, layout: IdCardLayout) {
  if (isPortraitLayout(layout)) return portraitFrontHtml(person, template, layout);
  if (layout === 'banner') {
    return `<div class="banner" style="background:${template.navy}">${brandHtml(person, true)}<em>${esc(person.categoryLabel)}</em></div>
      <div class="front-body">${photoHtml(person, template, '20.5mm', '25.5mm')}${frontMeta(person, template)}${qrHtml(person, template, '13mm')}</div>
      <div class="bar" style="background:${template.primary}"></div>`;
  }
  if (layout === 'split') {
    return `<div class="split">
      <aside style="background:${template.navy}">
        <img src="${esc(person.organization.logoUrl)}" alt="" />
        <p>${esc(person.organization.name)}</p>
        ${photoHtml(person, template, '19mm', '23mm')}
        <em>${esc(person.categoryLabel)}</em>
      </aside>
      <div class="split-main">${frontMeta(person, template)}${qrHtml(person, template, '13mm')}</div>
    </div>`;
  }
  if (layout === 'centered') {
    return `<div class="centered">
      <img src="${esc(person.organization.logoUrl)}" alt="" />
      <strong>${esc(person.organization.name)}</strong>
      <em style="color:${template.primary}">${esc(person.categoryLabel)}</em>
      ${photoHtml(person, template, '15mm', '15mm', true)}
      ${frontMeta(person, template)}
      <div class="centered-foot">${statusHtml(person, template)}${qrHtml(person, template, '9.5mm')}</div>
    </div>`;
  }
  if (layout === 'stripe') {
    return `<div class="stripe" style="background:${template.primary}"></div>
      <div class="stripe-body">
        <header>${brandHtml(person)}<em>${esc(person.categoryLabel)}</em></header>
        <div class="stripe-main">${frontMeta(person, template)}${qrHtml(person, template, '11.5mm')}${photoHtml(person, template, '20mm', '26mm')}</div>
      </div>`;
  }
  if (layout === 'footer') {
    return `<header>${brandHtml(person)}<em>${esc(person.categoryLabel)}</em></header>
      <div class="footer-main">${photoHtml(person, template, '20.5mm', '22mm')}${frontMeta(person, template, true)}</div>
      <div class="footer-band" style="background:${template.navy}">
        <div><small>ID Number</small><b>${esc(person.cardNumber)}</b></div>
        ${statusHtml(person, template)}
        ${qrHtml(person, template, '9.5mm')}
      </div>`;
  }
  if (layout === 'diagonal') {
    return `<div class="diag" style="background:linear-gradient(125deg,${template.navy} 0 46%, transparent 46.2%)"></div>
      <div class="diag-body">
        <div class="diag-left">
          <img src="${esc(person.organization.logoUrl)}" alt="" />
          <p>${esc(person.organization.name)}</p>
          ${photoHtml(person, template, '19mm', '23mm')}
        </div>
        <div class="diag-right">
          <em style="color:${template.primary}">${esc(person.categoryLabel)}</em>
          ${frontMeta(person, template)}
          ${qrHtml(person, template, '11.5mm')}
        </div>
      </div>`;
  }
  if (layout === 'compact') {
    return `<div class="topbar" style="background:${template.primary}"></div>
      <header>${brandHtml(person)}<em>${esc(person.categoryLabel)}</em></header>
      <div class="front-body compact">${photoHtml(person, template, '17mm', '21mm')}${frontMeta(person, template)}${qrHtml(person, template, '13mm')}</div>`;
  }
  if (layout === 'badge') {
    return `<div class="badge">
      <div class="badge-top">${brandHtml(person)}${qrHtml(person, template, '10.5mm')}</div>
      <div class="badge-main">${photoHtml(person, template, '18mm', '18mm', true)}<div><em style="color:${template.primary}">${esc(person.categoryLabel)}</em>${frontMeta(person, template)}</div></div>
    </div>`;
  }
  if (layout === 'frame') {
    return `<div class="frame" style="background:${template.navy}">
      <div class="frame-gold" style="background:${template.primary}">
        <div class="frame-inner" style="background:${template.background};color:${template.text}">
          <header class="frame-head" style="border-bottom:0.4mm solid ${template.primary}">${brandHtml(person)}<em>${esc(person.categoryLabel)}</em></header>
          <div class="front-body">
            <div class="photo-frame" style="border-color:${template.navy}">${photoHtml(person, template, '19.5mm', '24mm')}</div>
            ${frontMeta(person, template, true)}
            <div class="frame-side">
              <div class="qr-frame" style="border-color:${template.primary}">${qrHtml(person, template, '12mm')}</div>
              ${statusHtml(person, template)}
            </div>
          </div>
        </div>
      </div>
    </div>`;
  }
  return `<div class="curve" style="background:linear-gradient(135deg,${template.primary},${template.navy})"></div>
    <div class="wave" style="background:linear-gradient(90deg,${template.navy},${template.primary})"></div>
    <header>${brandHtml(person)}<em>${esc(person.categoryLabel)}</em></header>
    <div class="front-body">${photoHtml(person, template, '21mm', '26mm')}${frontMeta(person, template)}${qrHtml(person, template, '13.5mm')}</div>`;
}

function backHtml(person: IdCardPerson, template: IdCardTemplate, layout: IdCardLayout) {
  if (isPortraitLayout(layout)) return portraitBackHtml(person, template, layout);
  const list = `<dl>${backList(person, template)}</dl>`;
  const qr = template.showQr
    ? `${qrHtml(person, template, '14mm')}<span class="verify" style="background:${template.primary}">Verify Card</span>`
    : '';
  if (layout === 'banner') {
    return `<div class="banner" style="background:${template.navy}">${brandHtml(person, true)}<em>${esc(person.organization.tagline)}</em></div>
      <div class="back-body">${list}${qr}</div>${datesHtml(person)}${footerHtml(template)}`;
  }
  if (layout === 'split') {
    return `<div class="split">
      <aside style="background:${template.navy}">
        <img src="${esc(person.organization.logoUrl)}" alt="" />
        <p>${esc(person.organization.name)}</p>
        ${qrHtml(person, template)}
      </aside>
      <div class="split-main">${list}${datesHtml(person)}</div>
    </div>`;
  }
  if (layout === 'centered') {
    return `<div class="centered">
      <strong>${esc(person.organization.name)}</strong>
      ${list}
      ${qrHtml(person, template)}
      ${footerHtml(template)}
    </div>`;
  }
  if (layout === 'stripe') {
    return `<div class="stripe" style="background:${template.primary}"></div>
      <div class="stripe-body">
        <header>${brandHtml(person)}<em>${esc(person.organization.tagline)}</em></header>
        <div class="back-body">${list}${qr}</div>${datesHtml(person)}${footerHtml(template)}
      </div>`;
  }
  if (layout === 'footer') {
    return `<header>${brandHtml(person)}<em>${esc(person.organization.tagline)}</em></header>
      <div class="back-body">${`<dl>${backList(person, template, 6)}</dl>`}</div>
      <div class="footer-band tall" style="background:${template.navy}">
        <div>Issue ${esc(person.issueDate)}<br/>Expiry ${esc(person.expiryDate)}</div>
        ${qrHtml(person, template, '10mm')}
      </div>`;
  }
  if (layout === 'diagonal') {
    return `<div class="diag" style="background:linear-gradient(125deg,${template.navy} 0 34%, transparent 34.2%)"></div>
      <header><strong style="color:#fff">${esc(person.organization.name)}</strong></header>
      <div class="back-body">${list}${qr}</div>${datesHtml(person)}${footerHtml(template)}`;
  }
  if (layout === 'compact') {
    return `<div class="topbar" style="background:${template.primary}"></div>
      <header>${brandHtml(person)}</header>
      <div class="back-body">${list}${qr}</div>${datesHtml(person)}${footerHtml(template)}`;
  }
  if (layout === 'badge') {
    return `<div class="badge">
      <header>${brandHtml(person)}<em>${esc(person.organization.tagline)}</em></header>
      <div class="back-body">${list}${qrHtml(person, template)}</div>
      ${footerHtml(template)}
    </div>`;
  }
  if (layout === 'frame') {
    return `<div class="frame" style="background:${template.navy}">
      <div class="frame-gold" style="background:${template.primary}">
        <div class="frame-inner" style="background:${template.background};color:${template.text}">
          <header class="frame-head" style="border-bottom:0.4mm solid ${template.primary}">${brandHtml(person)}<em>${esc(person.organization.tagline)}</em></header>
          <div class="back-body">${list}<div class="qr-frame" style="border-color:${template.primary}">${qrHtml(person, template, '13mm')}</div></div>
          <div class="frame-dates"><span>Issue ${esc(person.issueDate)}</span><span>Expiry ${esc(person.expiryDate)}</span></div>
        </div>
      </div>
    </div>`;
  }
  return `<div class="curve" style="background:linear-gradient(135deg,${template.primary},${template.navy})"></div>
    <header>${brandHtml(person)}<em>${esc(person.organization.tagline)}</em></header>
    <div class="back-body">${list}${qr}</div>${datesHtml(person)}${footerHtml(template)}`;
}

export function buildPeopleIdCardsHtml(people: IdCardPerson[], template: IdCardTemplate, sides: 'front' | 'back' | 'both' = 'both') {
  const cards = people.flatMap((person) => {
    const html: string[] = [];
    if (sides !== 'back') {
      html.push(`<figure class="card-wrap"><figcaption>Front</figcaption>${cardHtml(person, template, 'front')}</figure>`);
    }
    if (sides !== 'front') {
      html.push(`<figure class="card-wrap"><figcaption>Back</figcaption>${cardHtml(person, template, 'back')}</figure>`);
    }
    return html;
  });

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>ID Cards</title>
  <style>
    @page { size: A4; margin: 8mm; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Inter, Segoe UI, sans-serif; background: #fff; }
    .sheet { display: flex; flex-wrap: wrap; gap: 4mm; }
    .card-wrap { margin: 0; }
    .card-wrap figcaption { margin: 0 0 2mm; font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: #102B50; }
    .card { position: relative; width: ${template.widthMm}mm; height: ${template.heightMm}mm; overflow: hidden; break-inside: avoid; page-break-inside: avoid; }
    .curve { position: absolute; right: 0; top: 0; width: 40mm; height: 16mm; border-bottom-left-radius: 16mm; }
    .wave { position: absolute; left: 0; bottom: 0; width: 36mm; height: 8mm; border-top-right-radius: 11mm; }
    header, .banner, .badge-top { position: relative; z-index: 1; display: flex; justify-content: space-between; align-items: center; padding: 2.6mm 3.4mm 0; }
    .banner { height: 11mm; padding: 0 3.4mm; color: ${template.footerTextColor}; }
    .brand { display: flex; gap: 1.8mm; align-items: center; min-width: 0; }
    .brand img { width: 8mm; height: 8mm; object-fit: contain; }
    .brand strong { display: block; font-size: var(--id-header-size); color: var(--id-header-color); font-weight: var(--id-name-weight); }
    .banner .brand strong, .banner em, .split aside, .diag-left, .footer-band { color: ${template.footerTextColor}; }
    .brand span { display: block; font-size: var(--id-meta-size); opacity: .7; color: var(--id-label-color); }
    header em, .banner em { font-style: normal; font-weight: 800; font-size: var(--id-category-size); letter-spacing: .08em; color: var(--id-category-color); }
    .banner em { color: ${template.footerTextColor}; }
    .front-body { position: relative; z-index: 1; display: grid; grid-template-columns: 22mm 1fr 16mm; gap: 2mm; padding: 2mm 3.4mm 0; }
    .front-body.compact { grid-template-columns: 17mm 1fr 15mm; }
    .photo { border: .55mm solid; border-radius: 2mm; overflow: hidden; background: #e8eef8; display:flex; align-items:center; justify-content:center; }
    .photo.round { border-radius: 50%; }
    .photo img { width: 100%; height: 100%; object-fit: cover; }
    .meta p { margin: 0 0 0.85mm; font-size: var(--id-body-size); font-weight: var(--id-body-weight); color: var(--id-text); }
    .meta .name { font-size: var(--id-name-size); font-weight: var(--id-name-weight); color: var(--id-name-color); }
    .status { display: inline-block; margin-top: 1mm; border-radius: 99px; padding: .6mm 2.2mm; font-size: var(--id-status-size); font-weight: 800; }
    .qr { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; background: #fff; padding: .6mm; border-radius: 1.2mm; }
    .verify { display: inline-block; margin-top: 1.2mm; color: ${template.statusTextColor}; border-radius: 99px; padding: .5mm 2mm; font-size: var(--id-meta-size); font-weight: 700; }
    .back-body { position: relative; z-index: 1; display: grid; grid-template-columns: 1fr 20mm; gap: 1.8mm; padding: 1.6mm 3.4mm 0; }
    dl { margin: 0; }
    dl div { display: grid; grid-template-columns: 28mm 1fr; gap: 1mm; font-size: var(--id-label-size); margin-bottom: .8mm; }
    dt { font-weight: 700; color: var(--id-label-color); }
    dd { margin: 0; font-weight: var(--id-body-weight); color: var(--id-text); }
    .dates { position: absolute; left: 3.4mm; right: 3.4mm; bottom: 6.2mm; display: grid; grid-template-columns: 1fr 1fr 1fr; font-size: var(--id-meta-size); color: var(--id-text); }
    footer { position: absolute; left: 0; right: 0; bottom: 0; height: 5.6mm; display: flex; align-items: center; justify-content: center; font-size: var(--id-meta-size); }
    .bar { position: absolute; left: 0; right: 0; bottom: 0; height: 2.4mm; }
    .topbar { height: 2.2mm; }
    .split { display: grid; grid-template-columns: 28mm 1fr; height: 100%; }
    .split aside { color: ${template.footerTextColor}; display: flex; flex-direction: column; align-items: center; padding: 2.6mm 2.2mm; text-align: center; }
    .split aside img { width: 7mm; height: 7mm; object-fit: contain; }
    .split aside p { margin: 1mm 0 2mm; font-size: var(--id-meta-size); font-weight: 700; }
    .split aside em { margin-top: 2mm; font-style: normal; font-size: var(--id-category-size); font-weight: 800; }
    .split-main { position: relative; padding: 2.8mm 2.8mm; }
    .centered { height: 100%; display: flex; flex-direction: column; align-items: center; text-align: center; padding: 1.6mm 3.6mm 0; }
    .centered > img { width: 5.5mm; height: 5.5mm; object-fit: contain; }
    .centered strong { font-size: var(--id-header-size); color: var(--id-header-color); }
    .centered em { font-style: normal; font-size: var(--id-category-size); font-weight: 800; letter-spacing: .12em; color: var(--id-category-color); }
    .centered-foot { margin-top: auto; margin-bottom: 1.6mm; display: flex; align-items: center; gap: 3mm; }
    .stripe { position: absolute; left: 0; top: 0; bottom: 0; width: 4.2mm; }
    .stripe-body { padding-left: 2.2mm; }
    .stripe-main { display: grid; grid-template-columns: 1fr 21mm; gap: 2.2mm; padding: 1.8mm 3mm 0 6.2mm; }
    .footer-main { display: grid; grid-template-columns: 21mm 1fr; gap: 2.2mm; padding: 1.8mm 3.4mm 0; }
    .footer-band { position: absolute; left: 0; right: 0; bottom: 0; height: 11mm; color: ${template.footerTextColor}; display: flex; align-items: center; justify-content: space-between; padding: 0 3.4mm; }
    .footer-band.tall { height: 13mm; }
    .footer-band small { display: block; font-size: var(--id-meta-size); opacity: .8; }
    .diag { position: absolute; inset: 0; }
    .diag-body { position: relative; z-index: 1; display: grid; grid-template-columns: 27mm 1fr; height: 100%; padding: 2.6mm 3mm; }
    .diag-left { color: ${template.footerTextColor}; }
    .diag-left img { width: 7mm; height: 7mm; object-fit: contain; }
    .diag-left p { font-size: var(--id-meta-size); font-weight: 700; }
    .diag-right { padding: 6.5mm 0 0 1.8mm; }
    .diag-right em, .badge-main em { font-style: normal; font-weight: 800; font-size: var(--id-category-size); letter-spacing: .12em; color: var(--id-category-color); }
    .badge { padding: 2.4mm 3.2mm 0; }
    .badge-main { display: flex; gap: 2.6mm; align-items: center; margin-top: 1.6mm; }
    .frame { height: 100%; padding: 1.3mm; }
    .frame-gold { height: 100%; padding: 1mm; }
    .frame-inner { height: 100%; position: relative; overflow: hidden; }
    .frame-inner header, .frame-head { padding: 1.8mm 2.4mm 1.2mm; }
    .photo-frame, .qr-frame, .p-photo-frame, .p-qr-frame { border: 0.4mm solid; padding: 0.6mm; }
    .frame-side { display: flex; flex-direction: column; align-items: center; justify-content: space-between; }
    .frame-dates { position: absolute; left: 2.6mm; right: 2.6mm; bottom: 2.2mm; display: flex; justify-content: space-between; font-size: var(--id-meta-size); }
    .p-frame-gold { height: 100%; padding: 1.1mm; }
    .p-frame-head { width: 100%; text-align: center; padding-bottom: 1.6mm; }
    .p-frame-head img { width: 7mm; height: 7mm; object-fit: contain; }
    .p-frame-head strong { display: block; margin-top: 0.8mm; font-size: var(--id-header-size); color: var(--id-header-color); }
    .layout-frame .front-body { grid-template-columns: 21mm 1fr 15mm; }
    .layout-frame .front-body, .layout-frame .back-body { padding-left: 2.4mm; padding-right: 2.4mm; }
    .layout-centered .meta { margin-top: 1mm; }
    .layout-centered .meta .status { display: none; }
    .layout-p-classic, .layout-p-banner, .layout-p-split, .layout-p-centered, .layout-p-badge, .layout-p-footer, .layout-p-frame, .layout-p-stripe, .layout-tall, .layout-pillar { display: flex; flex-direction: column; }
    .p-head { padding: 2.4mm 3.2mm; color: ${template.footerTextColor}; text-align: center; }
    .p-head.short { height: 18mm; text-align: left; }
    .p-head em, .p-body > em { display: block; margin-top: 1.2mm; font-style: normal; font-weight: 800; letter-spacing: .12em; font-size: var(--id-category-size); }
    .p-body { display: flex; flex: 1; flex-direction: column; align-items: center; padding: 2.2mm 3.2mm 7mm; min-height: 0; }
    .p-body.footer-pad { padding-bottom: 18mm; }
    .p-body.stripe-pad { padding-left: 6.6mm; }
    .p-body .photo { margin-top: 1.8mm; }
    .p-body .meta { width: 100%; margin-top: 1.8mm; }
    .p-body .qr { margin-top: auto; }
    .p-brand { width: 100%; }
    .p-split { display: grid; grid-template-columns: 11mm 1fr; height: 100%; }
    .p-split aside { display: flex; align-items: center; justify-content: center; color: ${template.footerTextColor}; }
    .p-split aside span { writing-mode: vertical-rl; transform: rotate(180deg); font-weight: 800; letter-spacing: .16em; font-size: var(--id-category-size); }
    .p-foot { position: absolute; left: 0; right: 0; bottom: 0; height: 16mm; color: ${template.footerTextColor}; display: flex; align-items: center; justify-content: space-between; padding: 0 3.2mm; }
    .p-frame { height: 100%; padding: 1.4mm; }
    .p-frame .p-body { height: 100%; }
    .p-back-list { width: 100%; margin: 1.8mm 0; }
    .p-back-list p { margin: 0 0 0.8mm; font-size: var(--id-label-size); }
    .p-back-list b { color: var(--id-label-color); }
    .p-dates { width: 100%; display: flex; justify-content: space-between; margin-top: auto; margin-bottom: 6.4mm; font-size: var(--id-meta-size); }
    @media print {
      .card { box-shadow: none; }
      .card-wrap figcaption { display: none; }
    }
  </style>
</head>
<body>
  <div class="sheet">${cards.join('')}</div>
</body>
</html>`;
}

export function printPeopleIdCards(html: string) {
  const win = window.open('', '_blank', 'width=1024,height=768');
  if (!win) throw new Error('Pop-up blocked. Allow pop-ups to print ID cards.');
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();

  const startPrint = () => {
    win.focus();
    win.print();
  };

  const images = Array.from(win.document.images);
  if (!images.length) {
    window.setTimeout(startPrint, 300);
    return;
  }

  let remaining = images.length;
  let printed = false;
  const finish = () => {
    if (printed) return;
    printed = true;
    startPrint();
  };
  const done = () => {
    remaining -= 1;
    if (remaining <= 0) finish();
  };
  images.forEach((img) => {
    if (img.complete) done();
    else {
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    }
  });
  window.setTimeout(finish, 4000);
}
