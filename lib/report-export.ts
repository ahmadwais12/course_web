import ExcelJS from 'exceljs';

export type ExportSheet = {
  name: string;
  rows: Record<string, string | number | boolean | null | undefined>[];
};

export async function buildExcelBuffer(sheets: ExportSheet[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'DreamFlow EMIS';
  workbook.created = new Date();

  for (const sheet of sheets) {
    const ws = workbook.addWorksheet(sheet.name.slice(0, 31) || 'Sheet');
    const rows = sheet.rows.length ? sheet.rows : [{ note: 'No data' }];
    const keys = [...new Set(rows.flatMap((row) => Object.keys(row)))];
    ws.columns = keys.map((key) => ({
      header: key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      key,
      width: Math.min(36, Math.max(12, key.length + 4)),
    }));
    for (const row of rows) {
      ws.addRow(row);
    }
    ws.getRow(1).font = { bold: true };
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

/** Minimal multi-page PDF (Helvetica) — same approach as inventory export. */
export function buildSimplePdf(title: string, lines: string[]): Buffer {
  const safe = (value: string) =>
    value
      .normalize('NFKD')
      .replace(/[^\x20-\x7E]/g, '?')
      .replace(/[()\\]/g, '\\$&');

  const pages: string[][] = [];
  const header = [title, `Generated ${new Date().toISOString().slice(0, 19)}`, ''];
  const body = lines.length ? lines : ['No data'];
  const all = [...header, ...body];
  for (let i = 0; i < all.length; i += 40) pages.push(all.slice(i, i + 40));

  const objects: string[] = [''];
  const addObject = (value: string) => {
    objects.push(value);
    return objects.length - 1;
  };
  const catalogId = addObject('');
  const pagesId = addObject('');
  const fontId = addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const pageIds: number[] = [];

  pages.forEach((page) => {
    const commands = [
      'BT',
      '/F1 10 Tf',
      '48 748 Td',
      '14 TL',
      ...page.flatMap((line, index) =>
        index === 0 ? [`(${safe(line)}) Tj`] : ['T*', `(${safe(line)}) Tj`]
      ),
      'ET',
    ].join('\n');
    const streamId = addObject(
      `<< /Length ${commands.length} >>\nstream\n${commands}\nendstream`
    );
    const pageId = addObject(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${streamId} 0 R >>`
    );
    pageIds.push(pageId);
  });

  objects[catalogId] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId] =
    `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (let i = 1; i < objects.length; i += 1) {
    offsets[i] = pdf.length;
    pdf += `${i} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length} /Root ${catalogId} 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(pdf, 'utf8');
}

export function excelResponse(buffer: Buffer, filename: string) {
  return new Response(new Uint8Array(buffer), {
    headers: {
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}

export function pdfResponse(buffer: Buffer, filename: string) {
  return new Response(new Uint8Array(buffer), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}
