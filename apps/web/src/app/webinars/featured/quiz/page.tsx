import { redirect } from 'next/navigation';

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

export default async function FeaturedQuizRedirectPage() {
  const audience = SERVER_API_URL.replace(/\/api\/v\d+\/?$/, '');
  const token = await getIapToken(audience);

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  try {
    const res = await fetch(`${SERVER_API_URL}/webinars?page=1&limit=1`, {
      headers,
      cache: 'no-store',
    });
    if (res.ok) {
      const json = await res.json();
      const webinar = json.data?.webinars?.[0] ?? json.webinars?.[0];
      if (webinar?.id) {
        redirect(`/webinars/${webinar.id}/quiz`);
      }
    }
  } catch {
    // fall through to fallback below
  }

  // Fallback: show a loading page with a retry button if we can't resolve the webinar
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <p className="text-lg font-medium text-gray-700">Loading your masterclass...</p>
      <p className="text-sm text-gray-400">
        Setting up your personalised experience. Please try again in a moment.
      </p>
      <a
        href="/webinars/featured/quiz"
        className="mt-2 rounded-lg bg-teal-600 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-700"
      >
        Try again
      </a>
    </div>
  );
}
