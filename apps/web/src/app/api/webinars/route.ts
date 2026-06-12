import { NextRequest, NextResponse } from 'next/server';

const SERVER_API_URL =
  process.env.SERVER_API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  'http://localhost:3001/api/v1';

async function getIapToken(audience: string): Promise<string | null> {
  if (!process.env.K_SERVICE) return null;
  try {
    const res = await fetch(
      `http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/identity?audience=${audience}`,
      { headers: { 'Metadata-Flavor': 'Google' } },
    );
    return res.ok ? res.text() : null;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = searchParams.get('page') ?? '1';
  const limit = searchParams.get('limit') ?? '10';

  const audience = SERVER_API_URL.replace(/\/api\/v\d+\/?$/, '');
  const token = await getIapToken(audience);

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  try {
    const res = await fetch(`${SERVER_API_URL}/webinars?page=${page}&limit=${limit}`, {
      headers,
    });
    if (!res.ok) {
      return NextResponse.json({ error: 'Upstream error' }, { status: res.status });
    }
    const json = await res.json();
    return NextResponse.json(json);
  } catch (err) {
    console.error('[api/webinars] fetch failed:', err);
    return NextResponse.json({ error: 'Unavailable' }, { status: 503 });
  }
}
