'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export function useWebinars(page = 1, limit = 10) {
  return useQuery({
    queryKey: ['webinars', page, limit],
    queryFn: () => apiClient.webinars.list(page, limit),
  });
}
