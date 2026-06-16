'use client';

import { useQuery } from '@tanstack/react-query';
import { adminApiClient } from '@/lib/api-client';

export function useFunnelStats(webinarId: string) {
  return useQuery({
    queryKey: ['funnel-stats', webinarId],
    queryFn: () => adminApiClient.webinars.getFunnelStats(webinarId),
    enabled: !!webinarId,
  });
}
