import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Button } from '@mindvalley-ai-advanced/ui';
import type { WebinarResponseDto } from '@mindvalley-ai-advanced/shared';

const SERVER_API_URL =
  process.env.SERVER_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1';

async function fetchWebinar(id: string): Promise<WebinarResponseDto | null> {
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };

    if (process.env.K_SERVICE) {
      try {
        const audience = SERVER_API_URL.replace(/\/api\/v\d+\/?$/, '');
        const tokenRes = await fetch(
          `http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/identity?audience=${audience}`,
          { headers: { 'Metadata-Flavor': 'Google' } },
        );
        if (tokenRes.ok) headers['Authorization'] = `Bearer ${await tokenRes.text()}`;
      } catch {
        // Not on Cloud Run — fall through.
      }
    }

    const res = await fetch(`${SERVER_API_URL}/webinars/${id}`, {
      headers,
      next: { revalidate: 60 },
    });

    if (res.status === 404) return null;
    if (!res.ok) return null;
    const json = await res.json();
    return (json.data ?? json) as WebinarResponseDto;
  } catch {
    return null;
  }
}

interface Props {
  params: Promise<{ id: string }>;
}

export default async function WebinarLandingPage({ params }: Props) {
  const { id } = await params;
  const webinar = await fetchWebinar(id);

  if (!webinar) notFound();

  const durationMin = webinar.duration ? Math.round(webinar.duration / 60) : null;

  return (
    <div className="bg-gradient-to-br from-[#00141c] via-[#001f2a] to-[#003a47] min-h-screen px-6 py-28 flex items-center">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-8 flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-white/50">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
              Free Masterclass
            </span>
          </div>

          <p className="mb-3 text-sm font-medium uppercase tracking-widest text-teal-300">
            with {webinar.hostName}
          </p>
          <h1 className="mb-6 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {webinar.title}
          </h1>
          {webinar.description && (
            <p className="mx-auto mb-10 max-w-xl text-base leading-relaxed text-white/60">
              {webinar.description}
            </p>
          )}

          <Link href={`/webinars/${id}/quiz`}>
            <Button
              size="lg"
              className="bg-white px-8 text-[#003A47] hover:bg-white/90 focus-visible:ring-white"
            >
              Begin the Masterclass →
            </Button>
          </Link>

          {durationMin && (
            <p className="mt-6 text-sm text-white/35">{durationMin} min · Free · On-demand</p>
          )}
        </div>
    </div>
  );
}
