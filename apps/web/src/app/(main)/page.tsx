import { FeaturedWebinar } from '@/components/webinars/featured-webinar';
import type { WebinarResponseDto } from '@mindvalley-ai-advanced/shared';

// SERVER_API_URL is not NEXT_PUBLIC_ so it's resolved at request time (not baked at build).
// Falls back to NEXT_PUBLIC_API_URL for local dev.
const SERVER_API_URL =
  process.env.SERVER_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1';

async function fetchFeaturedWebinar(): Promise<WebinarResponseDto | null> {
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };

    // On Cloud Run, obtain an IAP identity token from the GCP metadata service so this
    // server-side fetch can reach the IAP-protected API without a browser redirect.
    if (process.env.K_SERVICE) {
      try {
        const audience = SERVER_API_URL.replace(/\/api\/v\d+\/?$/, '');
        const tokenRes = await fetch(
          `http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/identity?audience=${audience}`,
          { headers: { 'Metadata-Flavor': 'Google' } },
        );
        if (tokenRes.ok) {
          headers['Authorization'] = `Bearer ${await tokenRes.text()}`;
        }
      } catch {
        // Not on Cloud Run, or metadata service unavailable — fall through without token.
      }
    }

    const res = await fetch(`${SERVER_API_URL}/webinars?page=1&limit=1`, {
      headers,
      next: { revalidate: 60 },
    });

    if (!res.ok) return null;
    const json = await res.json();
    return (json.data?.webinars?.[0] ?? json.webinars?.[0]) as WebinarResponseDto | null;
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const initialWebinar = await fetchFeaturedWebinar();

  return (
    <div className="-mx-4 -mt-8">
      {/* Hero */}
      <div className="bg-gradient-to-br from-[#00141c] via-[#001f2a] to-[#003a47] px-6 py-28">
        <div className="mx-auto max-w-2xl">
          {/* Badge */}
          <div className="mb-8 flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-white/50">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
              Free Masterclass
            </span>
          </div>

          {/* Dynamic webinar content */}
          <FeaturedWebinar initialWebinar={initialWebinar} />
        </div>
      </div>

      {/* Trust strip */}
      <div className="border-b bg-[#f9fafb] px-6 py-5">
        <div className="mx-auto flex max-w-2xl flex-wrap justify-center gap-x-10 gap-y-2 text-sm text-gray-500">
          <span className="flex items-center gap-1.5">
            <span className="text-teal-500">✓</span> Personalised to your goals
          </span>
          <span className="flex items-center gap-1.5">
            <span className="text-teal-500">✓</span> Watch on your schedule
          </span>
          <span className="flex items-center gap-1.5">
            <span className="text-teal-500">✓</span> No credit card required
          </span>
        </div>
      </div>
    </div>
  );
}
