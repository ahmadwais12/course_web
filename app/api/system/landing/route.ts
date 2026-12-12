import { NextResponse } from 'next/server';
import { dashboardError, requireDashboardUser } from '@/lib/dashboard-api';
import { getLandingContent, saveLandingContent, type LandingContent } from '@/lib/landing-content';

export async function GET() {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;
    const content = await getLandingContent();
    return NextResponse.json({ content });
  } catch (error: unknown) {
    return dashboardError(error, 'Failed to load website content');
  }
}

export async function PUT(request: Request) {
  try {
    const auth = await requireDashboardUser();
    if (!auth.ok) return auth.response;

    const body = (await request.json().catch(() => null)) as
      | { content?: LandingContent }
      | LandingContent
      | null;
    if (!body) return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });

    const content =
      typeof body === 'object' && 'content' in body && body.content
        ? body.content
        : (body as LandingContent);

    const saved = await saveLandingContent(content);
    return NextResponse.json({ ok: true, content: saved });
  } catch (error: unknown) {
    return dashboardError(error, 'Failed to save website content');
  }
}
