import type { IdCardPerson, IdCardTemplate } from '@/lib/id-card/types';

function qrSrc(token: string) {
  return `/api/id-cards/qr?token=${encodeURIComponent(token)}&width=280`;
}

function esc(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cardHtml(person: IdCardPerson, template: IdCardTemplate, side: 'front' | 'back') {
  const qr = `<img src="${qrSrc(person.verifyToken)}" alt="QR" style="width:14.5mm;height:14.5mm;display:block" />`;
  if (side === 'front') {
    return `<article class="card" style="background:${template.background};color:${template.text}">
      <div class="curve" style="background:linear-gradient(135deg,${template.primary},${template.navy})"></div>
      <div class="wave" style="background:linear-gradient(90deg,${template.navy},${template.primary})"></div>
      <header>
        <div class="brand"><img src="${esc(person.organization.logoUrl)}" alt="" /><div><strong>${esc(person.organization.name)}</strong><span>Education System</span></div></div>
        <em>${esc(person.categoryLabel)}</em>
      </header>
      <div class="front-body">
        ${template.showPhoto ? `<div class="photo" style="border-color:${template.primary}">${person.photoUrl ? `<img src="${esc(person.photoUrl)}" alt="" />` : `<b>${esc(person.fullName.slice(0, 1))}</b>`}</div>` : ''}
        <div class="meta">
          <h1>${esc(person.fullName)}</h1>
          <p>${esc(person.roleTitle)}</p>
          <p>${esc(person.cardNumber)}</p>
          <p>${esc(person.department)}</p>
          <p>${esc(person.campus)}</p>
          ${template.showStatus ? `<span class="status" style="background:${template.accent}">${esc(person.status.toUpperCase())}</span>` : ''}
        </div>
        ${template.showQr ? `<div class="qr">${qr}</div>` : ''}
      </div>
    </article>`;
  }

  return `<article class="card back" style="background:${template.background};color:${template.text}">
    <div class="curve" style="background:linear-gradient(135deg,${template.primary},${template.navy})"></div>
    <header>
      <div class="brand"><img src="${esc(person.organization.logoUrl)}" alt="" /><div><strong>${esc(person.organization.name)}</strong><span>Education System</span></div></div>
      <em>${esc(person.organization.tagline)}</em>
    </header>
    <div class="back-body">
      <dl>
        <div><dt>Organization</dt><dd>${esc(person.organization.name)}</dd></div>
        <div><dt>Phone</dt><dd>${esc(person.organization.phone || person.phone || '—')}</dd></div>
        <div><dt>Email</dt><dd>${esc(person.organization.email || person.email || '—')}</dd></div>
        <div><dt>Address</dt><dd>${esc(person.organization.address || person.address || '—')}</dd></div>
        <div><dt>Emergency Contact</dt><dd>${esc(person.emergencyContact || '—')}</dd></div>
        <div><dt>${person.category === 'student' ? 'Enrollment Date' : 'Joining Date'}</dt><dd>${esc(person.joinDate || '—')}</dd></div>
        <div><dt>${person.category === 'student' ? 'Enrollment Type' : 'Employment Type'}</dt><dd>${esc(person.employmentType || '—')}</dd></div>
      </dl>
      ${template.showQr ? `<div class="qr">${qr}<span style="background:${template.primary}">Verify Card</span></div>` : ''}
    </div>
    <div class="dates"><div>Authorized Officer</div><div>Issue Date<br/>${esc(person.issueDate)}</div><div>Expiry Date<br/>${esc(person.expiryDate)}</div></div>
    <footer style="background:${template.navy}">If found, please return to the issuing organization.</footer>
  </article>`;
}

export function buildPeopleIdCardsHtml(people: IdCardPerson[], template: IdCardTemplate, sides: 'front' | 'back' | 'both' = 'both') {
  const cards = people.flatMap((person) => {
    const html: string[] = [];
    if (sides !== 'back') html.push(cardHtml(person, template, 'front'));
    if (sides !== 'front') html.push(cardHtml(person, template, 'back'));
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
    .card { position: relative; width: ${template.widthMm}mm; height: ${template.heightMm}mm; overflow: hidden; border-radius: 3.2mm; break-inside: avoid; page-break-inside: avoid; }
    .curve { position: absolute; right: 0; top: 0; width: 42mm; height: 18mm; border-bottom-left-radius: 18mm; }
    .wave { position: absolute; left: 0; bottom: 0; width: 38mm; height: 9mm; border-top-right-radius: 12mm; }
    header { position: relative; z-index: 1; display: flex; justify-content: space-between; padding: 3.2mm 3.6mm 0; }
    .brand { display: flex; gap: 2mm; align-items: center; min-width: 0; }
    .brand img { width: 9mm; height: 9mm; object-fit: contain; }
    .brand strong { display: block; font-size: 3.2mm; }
    .brand span { display: block; font-size: 2mm; opacity: .7; }
    header em { color: #fff; font-style: normal; font-weight: 800; font-size: 2.4mm; letter-spacing: .08em; padding-top: 1.4mm; }
    .front-body { position: relative; z-index: 1; display: grid; grid-template-columns: 24mm 1fr 18mm; gap: 2mm; padding: 2.4mm 3.6mm 0; }
    .photo { width: 22.5mm; height: 28.5mm; border: .55mm solid; border-radius: 2mm; overflow: hidden; background: #e8eef8; display:flex; align-items:center; justify-content:center; }
    .photo img { width: 100%; height: 100%; object-fit: cover; }
    .meta h1 { margin: 0 0 1.2mm; font-size: 3.15mm; }
    .meta p { margin: 0 0 1.1mm; font-size: 2.4mm; font-weight: 600; }
    .status { display: inline-block; margin-top: 1mm; color: #fff; border-radius: 99px; padding: .6mm 2.2mm; font-size: 2.1mm; font-weight: 800; }
    .qr { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; }
    .qr span { margin-top: 1.2mm; color: #fff; border-radius: 99px; padding: .5mm 2mm; font-size: 2mm; font-weight: 700; }
    .back-body { position: relative; z-index: 1; display: grid; grid-template-columns: 1fr 24mm; gap: 2mm; padding: 2.2mm 3.6mm 0; }
    dl { margin: 0; }
    dl div { display: grid; grid-template-columns: 28mm 1fr; gap: 1mm; font-size: 2.15mm; margin-bottom: .8mm; }
    dt { font-weight: 700; opacity: .8; }
    dd { margin: 0; font-weight: 600; }
    .dates { position: absolute; left: 3.6mm; right: 3.6mm; bottom: 6.4mm; display: grid; grid-template-columns: 1fr 1fr 1fr; font-size: 1.8mm; }
    footer { position: absolute; left: 0; right: 0; bottom: 0; height: 5.6mm; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 1.9mm; }
    @media print { .card { box-shadow: none; } }
  </style>
</head>
<body>
  <div class="sheet">${cards.join('')}</div>
</body>
</html>`;
}

export function printPeopleIdCards(html: string) {
  const win = window.open('', '_blank', 'noopener,noreferrer,width=1024,height=768');
  if (!win) throw new Error('Pop-up blocked. Allow pop-ups to print ID cards.');
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
  window.setTimeout(() => win.print(), 500);
}
