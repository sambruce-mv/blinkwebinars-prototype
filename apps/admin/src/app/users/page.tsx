'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { DataTable, type DataTableColumn, type RowAction, Badge } from '@mindvalley-ai-advanced/ui';
import type { User } from '@mindvalley-ai-advanced/shared';
import { useUsers, useDeleteUser } from '@/hooks/use-users';

type Row = User & Record<string, unknown>;

const columns: DataTableColumn<Row>[] = [
  { key: 'email', header: 'Email' },
  { key: 'displayName', header: 'Name', render: (u) => (u.displayName as string) || '--' },
  {
    key: 'role',
    header: 'Role',
    render: (u) => (
      <Badge variant={u.role === 'ADMIN' ? 'default' : 'secondary'}>{u.role as string}</Badge>
    ),
  },
  { key: 'authProvider', header: 'Provider' },
  {
    key: 'createdAt',
    header: 'Joined',
    render: (u) => new Date(u.createdAt as string | Date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
  },
];

export default function UsersPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [role, setRole] = useState<'USER' | 'ADMIN' | ''>('');
  const [page, setPage] = useState(1);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setDebouncedSearch(search), 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, role]);

  const { data, isLoading } = useUsers(page, 20, debouncedSearch || undefined, role || undefined);
  const deleteUser = useDeleteUser();

  const users = (data?.users ?? []) as Row[];
  const meta = data?.meta;

  const rowActions: RowAction<Row>[] = [
    { label: 'View', onClick: (u) => router.push(`/users/${u.id as string}`) },
    { label: 'Delete', variant: 'destructive', onClick: (u) => setConfirmDeleteId(u.id as string) },
  ];

  async function handleDelete() {
    if (!confirmDeleteId) return;
    await deleteUser.mutateAsync(confirmDeleteId);
    setConfirmDeleteId(null);
  }

  return (
    <div className="space-y-6">
      <h1 className="title-bold-6">Users</h1>

      <div className="flex items-center gap-3">
        <input
          type="text"
          placeholder="Search by email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex h-9 w-64 rounded-sm border border-stroke-light bg-card-base px-3 py-2 body-sm text-content-primary placeholder:text-content-quaternary focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as 'USER' | 'ADMIN' | '')}
          className="flex h-9 rounded-sm border border-stroke-light bg-card-base px-3 py-2 body-sm text-content-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          <option value="">All roles</option>
          <option value="USER">User</option>
          <option value="ADMIN">Admin</option>
        </select>
      </div>

      {isLoading ? (
        <p className="body-sm text-content-secondary">Loading…</p>
      ) : (
        <>
          <DataTable
            columns={columns}
            data={users}
            onRowClick={(u) => router.push(`/users/${u.id as string}`)}
            rowActions={rowActions}
          />

          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="body-sm text-content-tertiary">
                {meta.total} user{meta.total !== 1 ? 's' : ''}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="rounded-sm px-3 py-1.5 title-8 border border-stroke-light text-content-secondary hover:bg-alpha-faint transition-colors disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="body-sm text-content-secondary">
                  {page} / {meta.totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                  disabled={page === meta.totalPages}
                  className="rounded-sm px-3 py-1.5 title-8 border border-stroke-light text-content-secondary hover:bg-alpha-faint transition-colors disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-card-base rounded-md border border-stroke-light p-6 w-full max-w-sm space-y-4 shadow-lg">
            <p className="title-8 text-content-primary">Delete this user?</p>
            <p className="body-sm text-content-secondary">This action cannot be undone.</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="rounded-sm px-4 py-2 title-8 border border-stroke-light text-content-secondary hover:bg-alpha-faint transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleteUser.isPending}
                className="rounded-sm px-4 py-2 title-8 bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors disabled:opacity-50"
              >
                {deleteUser.isPending ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
