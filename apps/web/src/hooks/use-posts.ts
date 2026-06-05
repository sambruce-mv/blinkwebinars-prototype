'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export function usePosts() {
  const queryClient = useQueryClient();

  const usePaginatedPosts = (page = 1, limit = 20) =>
    useQuery({
      queryKey: ['posts', page, limit],
      queryFn: () => apiClient.posts.list(page, limit),
    });

  const usePost = (id: string) =>
    useQuery({
      queryKey: ['posts', id],
      queryFn: () => apiClient.posts.get(id),
      enabled: !!id,
    });

  const useCreatePost = () =>
    useMutation({
      mutationFn: (data: { title: string; content: string }) => apiClient.posts.create(data),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['posts'] });
      },
    });

  const useUpdatePost = () =>
    useMutation({
      mutationFn: ({ id, data }: { id: string; data: { title?: string; content?: string; status?: string } }) =>
        apiClient.posts.update(id, data),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['posts'] });
      },
    });

  const useDeletePost = () =>
    useMutation({
      mutationFn: (id: string) => apiClient.posts.delete(id),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['posts'] });
      },
    });

  return { usePaginatedPosts, usePost, useCreatePost, useUpdatePost, useDeletePost };
}
