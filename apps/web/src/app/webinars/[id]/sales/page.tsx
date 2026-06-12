'use client';

import { use, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@mindvalley-ai-advanced/ui';
import { apiClient } from '@/lib/api-client';
import type { SalesPageVariant } from '@mindvalley-ai-advanced/shared';

interface Props {
  params: Promise<{ id: string }>;
}

function DropdownVariant({
  headline,
  body,
  ctaLabel,
  onCtaClick,
}: {
  headline: string;
  body: string;
  ctaLabel: string;
  ctaUrl: string;
  onCtaClick: () => void;
}) {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-16">
      <div className="mb-10 text-center">
        <div className="mb-4 inline-flex items-center rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-medium text-emerald-800">
          You watched the full masterclass
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-gray-900">{headline}</h1>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <p className="text-lg leading-relaxed text-gray-700">{body}</p>

        <div className="mt-8">
          <Button
            onClick={onCtaClick}
            className="w-full py-6 text-lg"
          >
            {ctaLabel}
          </Button>
          <p className="mt-3 text-center text-xs text-gray-400">
            You&apos;ll be redirected to BlinkLearn to complete your purchase.
          </p>
        </div>
      </div>
    </div>
  );
}

function SpecialVariant({
  headline,
  body,
  ctaLabel,
  onCtaClick,
}: {
  headline: string;
  body: string;
  ctaLabel: string;
  ctaUrl: string;
  onCtaClick: () => void;
}) {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-16">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">{headline}</h1>
        <p className="mt-3 text-gray-500">No worries — you can still catch the replay.</p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <p className="text-base leading-relaxed text-gray-700">{body}</p>

        <div className="mt-8">
          <Button
            onClick={onCtaClick}
            variant="outline"
            className="w-full py-6 text-base"
          >
            {ctaLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function SalesPage({ params }: Props) {
  const { id: webinarId } = use(params);
  const searchParams = useSearchParams();
  const viewerId = searchParams.get('viewerId') ?? undefined;

  const { data, isLoading, error } = useQuery({
    queryKey: ['sales-page', webinarId, viewerId],
    queryFn: () => apiClient.webinars.getSalesPage(webinarId, viewerId),
    enabled: !!webinarId,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (data && viewerId) {
      apiClient.viewerEvents
        .record({
          webinarId,
          viewerId,
          eventType: 'OFFER_VIEW',
          payload: { variant: data.variant, watchDepthPct: data.watchDepthPct },
        })
        .catch(() => {});
    }
  }, [data, webinarId, viewerId]);

  function handleCtaClick(ctaUrl: string, variant: SalesPageVariant) {
    if (viewerId) {
      apiClient.viewerEvents
        .record({
          webinarId,
          viewerId,
          eventType: 'CTA_CLICK',
          payload: { variant, ctaUrl },
        })
        .catch(() => {});
    }
    window.location.href = ctaUrl;
  }

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-16">
        <div className="animate-pulse space-y-6 text-center">
          <div className="mx-auto h-8 w-2/3 rounded bg-gray-200" />
          <div className="rounded-2xl border border-gray-200 bg-white p-8">
            <div className="space-y-3">
              <div className="h-4 w-full rounded bg-gray-200" />
              <div className="h-4 w-5/6 rounded bg-gray-200" />
              <div className="h-4 w-4/6 rounded bg-gray-200" />
            </div>
            <div className="mt-8 h-14 rounded-lg bg-gray-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-gray-500">
          {error instanceof Error ? error.message : 'Something went wrong. Please try again.'}
        </p>
      </div>
    );
  }

  const { variant, content } = data;

  if (variant === 'DROPDOWN') {
    return (
      <DropdownVariant
        {...content}
        onCtaClick={() => handleCtaClick(content.ctaUrl, variant)}
      />
    );
  }

  return (
    <SpecialVariant
      {...content}
      onCtaClick={() => handleCtaClick(content.ctaUrl, variant)}
    />
  );
}
