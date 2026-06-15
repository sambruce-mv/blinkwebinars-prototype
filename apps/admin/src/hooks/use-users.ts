'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApiClient } from '@/lib/api-client';

export function useUsers(page = 1, limit = 20, search?: string, role?: 'USER' | 'ADMIN' | 'SUPER_ADMIN') {
  return useQuery({
    queryKey: ['users', page, limit, search, role],
    queryFn: () => adminApiClient.users.list(page, limit, search, role),
  });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: ['user', id],
    queryFn: () => adminApiClient.users.get(id),
    enabled: !!id,
  });
}

export function useUserActivity(id: string) {
  return useQuery({
    queryKey: ['user-activity', id],
    queryFn: () => adminApiClient.users.getActivity(id),
    enabled: !!id,
  });
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: 'USER' | 'ADMIN' | 'SUPER_ADMIN' }) =>
      adminApiClient.users.updateRole(id, role),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['user', id] });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApiClient.users.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });
}
