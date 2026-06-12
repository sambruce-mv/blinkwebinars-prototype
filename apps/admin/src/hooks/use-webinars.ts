'use client';

import { useQuery } from '@tanstack/react-query';
import { adminApiClient } from '@/lib/api-client';

export function useWebinars(page = 1, limit = 20) {
  return useQuery({
    queryKey: ['webinars', page, limit],
    queryFn: () => adminApiClient.webinars.list(page, limit),
  });
}
