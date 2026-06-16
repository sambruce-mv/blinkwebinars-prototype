'use client';

import { use, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { VideoPlayer } from '@/components/webinars/video-player';
import { apiClient } from '@/lib/api-client';

interface Props {
  params: Promise<{ id: string }>;
}

export default function WatchPage({ params }: Props) {
  const { id: webinarId } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const viewerId = searchParams.get('viewerId') ?? undefined;

  const handleComplete = useCallback(() => {
    const salesPath = `/webinars/${webinarId}/sales${viewerId ? `?viewerId=${viewerId}` : ''}`;
    router.push(salesPath);
  }, [router, webinarId, viewerId]);

  const { data: webinar, isLoading: webinarLoading } = useQuery({
    queryKey: ['webinar', webinarId],
    queryFn: () => apiClient.webinars.get(webinarId),
    enabled: !!webinarId,
  });

  const { data: streamData, isLoading: streamLoading, error: streamError } = useQuery({
    queryKey: ['stream-url', webinarId, viewerId],
    queryFn: () => apiClient.webinars.getStreamUrl(webinarId, viewerId),
    enabled: !!webinarId,
    staleTime: 50 * 60 * 1000,
  });

  const isLoading = webinarLoading || streamLoading;

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-10">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-2/3 rounded bg-gray-200" />
          <div className="aspect-video w-full rounded-lg bg-gray-200" />
        </div>
      </div>
    );
  }

  if (streamError || !streamData) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-10 text-center">
        <p className="text-gray-500">
          {streamError instanceof Error
            ? streamError.message
            : 'Video is not available yet. Please check back soon.'}
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">{webinar?.title ?? 'Masterclass'}</h1>
        {webinar?.hostName && (
          <p className="mt-1 text-sm text-gray-500">Hosted by {webinar.hostName}</p>
        )}
      </div>

      <VideoPlayer
        src={streamData.streamUrl}
        webinarId={webinarId}
        viewerId={viewerId}
        duration={webinar?.duration ?? undefined}
        onComplete={handleComplete}
      />

      {webinar?.description && (
        <div className="mt-6">
          <p className="text-gray-700">{webinar.description}</p>
        </div>
      )}
    </div>
  );
}
