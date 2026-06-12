'use client';

import { useQuery } from '@tanstack/react-query';
import type { WebinarListResponseDto } from '@mindvalley-ai-advanced/shared';

async function fetchWebinarList(page: number, limit: number): Promise<WebinarListResponseDto> {
  // Call the Next.js proxy route (same origin) to avoid cross-origin IAP redirect.
  const res = await fetch(`/api/webinars?page=${page}&limit=${limit}`);
  if (!res.ok) throw new Error('Failed to load webinars');
  const json = await res.json();
  return (json.data ?? json) as WebinarListResponseDto;
}

export function useWebinars(page = 1, limit = 10) {
  return useQuery({
    queryKey: ['webinars', page, limit],
    queryFn: () => fetchWebinarList(page, limit),
  });
}
