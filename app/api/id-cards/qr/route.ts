import { NextResponse } from 'next/server';
import QRCode from 'qrcode';
import { parseIdCardToken } from '@/lib/id-card/tokens';

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const token = (params.get('token') ?? '').trim();
  if (!parseIdCardToken(token)) {
    return NextResponse.json({ error: 'Invalid card token.' }, { status: 400 });
  }

  const width = Math.min(1024, Math.max(120, Number(params.get('width')) || 320));
  const origin = new URL(request.url).origin;
  const verifyUrl = `${origin}/verify/${encodeURIComponent(token)}`;

  try {
    const png = await QRCode.toBuffer(verifyUrl, {
      type: 'png',
      width,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#102B50', light: '#FFFFFF' },
    });
    return new NextResponse(new Uint8Array(png), {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Could not build the QR image.' }, { status: 500 });
  }
}
