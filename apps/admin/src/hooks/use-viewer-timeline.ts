'use client';

import { useQuery } from '@tanstack/react-query';
import { adminApiClient } from '@/lib/api-client';

export function useViewerTimeline(viewerId: string) {
  return useQuery({
    queryKey: ['viewer-timeline', viewerId],
    queryFn: () => adminApiClient.viewers.getTimeline(viewerId),
    enabled: !!viewerId,
  });
}
