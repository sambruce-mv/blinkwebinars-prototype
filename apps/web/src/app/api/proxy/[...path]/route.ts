import { NextRequest, NextResponse } from 'next/server';

const SERVER_API_URL =
  process.env.SERVER_API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  'http://localhost:3001/api/v1';

// IAP requires the OAuth2 client ID as audience, not the service URL.
// Set IAP_AUDIENCE to the client_id from the IAP redirect (found in WWW-Authenticate or OAuth redirect).
const AUDIENCE =
  process.env.IAP_AUDIENCE ?? SERVER_API_URL.replace(/\/api\/v\d+\/?$/, '');

async function getIapToken(): Promise<string | null> {
  if (!process.env.K_SERVICE) return null;
  try {
    const res = await fetch(
      `http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/identity?audience=${AUDIENCE}`,
      { headers: { 'Metadata-Flavor': 'Google' } },
    );
    return res.ok ? res.text() : null;
  } catch {
    return null;
  }
}

async function proxy(request: NextRequest, path: string[]): Promise<NextResponse> {
  const upstreamPath = path.join('/');
  const search = request.nextUrl.search;
  const url = `${SERVER_API_URL}/${upstreamPath}${search}`;

  const iapToken = await getIapToken();

  // Forward all headers except host; add IAP token if available.
  const headers = new Headers();
  for (const [key, value] of request.headers.entries()) {
    if (key.toLowerCase() === 'host') continue;
    headers.set(key, value);
  }
  if (iapToken) headers.set('Authorization', `Bearer ${iapToken}`);

  const body =
    request.method !== 'GET' && request.method !== 'HEAD'
      ? await request.arrayBuffer()
      : undefined;

  try {
    const upstream = await fetch(url, {
      method: request.method,
      headers,
      body,
      redirect: 'manual',
    });

    // IAP redirect — upstream isn't accessible, return 503 instead of leaking redirect HTML.
    if (upstream.status >= 300 && upstream.status < 400) {
      return NextResponse.json({ error: 'API unavailable' }, { status: 503 });
    }

    const resHeaders = new Headers();
    for (const [key, value] of upstream.headers.entries()) {
      if (['content-encoding', 'transfer-encoding', 'connection'].includes(key.toLowerCase()))
        continue;
      resHeaders.set(key, value);
    }

    const resBody = await upstream.arrayBuffer();
    return new NextResponse(resBody, { status: upstream.status, headers: resHeaders });
  } catch (err) {
    console.error('[proxy] upstream error:', err);
    return NextResponse.json({ error: 'Upstream unavailable' }, { status: 503 });
  }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return proxy(request, path);
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return proxy(request, path);
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return proxy(request, path);
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return proxy(request, path);
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return proxy(request, path);
}
