'use client';

import Link from 'next/link';
import { Button } from '@mindvalley-ai-advanced/ui';
import { useWebinars } from '@/hooks/use-webinars';

export function FeaturedWebinar() {
  const { data, isLoading } = useWebinars(1, 1);
  const webinar = data?.webinars?.[0];

  if (isLoading) {
    return (
      <div className="animate-pulse text-center">
        <div className="mx-auto mb-3 h-3 w-24 rounded-full bg-white/20" />
        <div className="mx-auto mb-4 h-10 w-3/4 rounded-lg bg-white/20" />
        <div className="mx-auto mb-2 h-4 w-2/3 rounded bg-white/10" />
        <div className="mx-auto mb-10 h-4 w-1/2 rounded bg-white/10" />
        <div className="mx-auto h-12 w-48 rounded-lg bg-white/20" />
      </div>
    );
  }

  if (!webinar) {
    return (
      <div className="text-center">
        <p className="mb-3 text-sm font-medium uppercase tracking-widest text-teal-300">
          with Vishen Lakhiani
        </p>
        <h1 className="mb-6 text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Discover the Systems for Limitless Living
        </h1>
        <p className="mx-auto mb-10 max-w-xl text-base leading-relaxed text-white/60">
          Join this free masterclass and learn the proven frameworks used by over 10 million people to unlock peak performance, purpose, and joy.
        </p>
        <p className="mt-4 text-sm text-white/30">Coming soon — check back shortly.</p>
      </div>
    );
  }

  const durationMin = webinar.duration ? Math.round(webinar.duration / 60) : null;

  return (
    <div className="text-center">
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
      <Link href={`/webinars/${webinar.id}/quiz`}>
        <Button
          size="lg"
          className="bg-white px-8 text-[#003A47] hover:bg-white/90 focus-visible:ring-white"
        >
          Begin the Masterclass →
        </Button>
      </Link>
      {durationMin && (
        <p className="mt-6 text-sm text-white/35">
          {durationMin} min · Free · On-demand
        </p>
      )}
    </div>
  );
}
