'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApiClient } from '@/lib/api-client';

export function useWebinars(page = 1, limit = 20) {
  return useQuery({
    queryKey: ['webinars', page, limit],
    queryFn: () => adminApiClient.webinars.list(page, limit),
  });
}

export function useWebinar(id: string) {
  return useQuery({
    queryKey: ['webinar', id],
    queryFn: () => adminApiClient.webinars.get(id),
    enabled: !!id,
  });
}

export function useCreateWebinar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminApiClient.webinars.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['webinars'] }),
  });
}

export function useUpdateWebinar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { title?: string; hostName?: string; description?: string } }) =>
      adminApiClient.webinars.update(id, data),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['webinars'] });
      queryClient.invalidateQueries({ queryKey: ['webinar', id] });
    },
  });
}

export function useDeleteWebinar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApiClient.webinars.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['webinars'] }),
  });
}

export function usePublishWebinar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApiClient.webinars.publish(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ['webinars'] });
      queryClient.invalidateQueries({ queryKey: ['webinar', id] });
    },
  });
}

export function useUnpublishWebinar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApiClient.webinars.unpublish(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ['webinars'] });
      queryClient.invalidateQueries({ queryKey: ['webinar', id] });
    },
  });
}

export function useRequestUploadUrl() {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { fileName: string; contentType: string } }) =>
      adminApiClient.webinars.requestUploadUrl(id, data),
  });
}

export function useConfirmUpload() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { gcsPath: string; duration: number } }) =>
      adminApiClient.webinars.confirmUpload(id, data),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['webinar', id] });
    },
  });
}
