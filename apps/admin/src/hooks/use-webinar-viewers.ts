'use client';

import { useQuery } from '@tanstack/react-query';
import { adminApiClient } from '@/lib/api-client';

export function useWebinarViewers(webinarId: string, page = 1, limit = 20) {
  return useQuery({
    queryKey: ['webinar-viewers', webinarId, page, limit],
    queryFn: () => adminApiClient.viewers.listByWebinar(webinarId, page, limit),
    enabled: !!webinarId,
  });
}
