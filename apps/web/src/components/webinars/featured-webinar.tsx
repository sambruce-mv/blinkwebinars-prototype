'use client';

import Link from 'next/link';
import { Button } from '@mindvalley-ai-advanced/ui';
import { useWebinars } from '@/hooks/use-webinars';
import type { WebinarResponseDto } from '@mindvalley-ai-advanced/shared';

interface FeaturedWebinarProps {
  initialWebinar?: WebinarResponseDto | null;
}

export function FeaturedWebinar({ initialWebinar }: FeaturedWebinarProps) {
  const { data } = useWebinars(1, 1);
  const webinar = data?.webinars?.[0] ?? initialWebinar;

  // Prefer the live webinar ID; fall back to the baked-in env var.
  const featuredId = process.env.NEXT_PUBLIC_FEATURED_WEBINAR_ID;
  const quizHref = `/webinars/${webinar?.id || featuredId || 'featured'}/quiz`;
  const hostName = webinar?.hostName ?? 'Vishen Lakhiani';
  const title = webinar?.title ?? 'The 6 Phases of Meditation';
  const description =
    webinar?.description ??
    'A transformative masterclass on the six phases of meditation that will rewire your brain for peak performance, deeper fulfillment, and extraordinary life experiences.';
  const durationMin = webinar?.duration ? Math.round(webinar.duration / 60) : null;

  return (
    <div className="text-center">
      <p className="mb-3 text-sm font-medium uppercase tracking-widest text-teal-300">
        with {hostName}
      </p>
      <h1 className="mb-6 text-4xl font-bold tracking-tight text-white sm:text-5xl">{title}</h1>
      <p className="mx-auto mb-10 max-w-xl text-base leading-relaxed text-white/60">
        {description}
      </p>
      <Link href={quizHref}>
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
  );
}
