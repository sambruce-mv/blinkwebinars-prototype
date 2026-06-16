'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { DataTable, type DataTableColumn, type RowAction } from '@mindvalley-ai-advanced/ui';
import type { User } from '@mindvalley-ai-advanced/shared';
import { useUsers, useDeleteUser, useUpdateUserRole } from '@/hooks/use-users';

type Row = User & Record<string, unknown>;
type UserRole = 'USER' | 'ADMIN' | 'SUPER_ADMIN';

const ROLE_LABELS: Record<UserRole, string> = {
  USER: 'User',
  ADMIN: 'Admin',
  SUPER_ADMIN: 'Super Admin',
};

const ROLE_COLORS: Record<UserRole, string> = {
  USER: 'text-content-secondary bg-alpha-faint',
  ADMIN: 'text-primary bg-primary/10',
  SUPER_ADMIN: 'text-amber-700 bg-amber-50',
};

function UserAvatar({ photoUrl, displayName, email }: { photoUrl: string | null; displayName: string | null; email: string }) {
  const text = displayName ?? email;
  const parts = text.split(/[\s@]/);
  const initials = parts.length >= 2
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : text.slice(0, 2).toUpperCase();

  if (photoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={photoUrl}
        alt={displayName ?? email}
        className="h-8 w-8 rounded-full object-cover shrink-0"
      />
    );
  }

  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0" style={{ fontSize: '11px', fontWeight: 600 }}>
      {initials}
    </div>
  );
}

interface RoleCellProps {
  user: Row;
  savingId: string | null;
  onRoleChange: (id: string, role: UserRole) => void;
}

function RoleCell({ user, savingId, onRoleChange }: RoleCellProps) {
  const id = user.id as string;
  const role = user.role as UserRole;
  const isSaving = savingId === id;

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <select
        value={role}
        disabled={isSaving}
        onChange={(e) => onRoleChange(id, e.target.value as UserRole)}
        className={`rounded px-2 py-0.5 title-8 border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50 ${ROLE_COLORS[role]}`}
      >
        <option value="USER">User</option>
        <option value="ADMIN">Admin</option>
        <option value="SUPER_ADMIN">Super Admin</option>
      </select>
      {isSaving && <span className="ml-2 body-sm text-content-tertiary">Saving…</span>}
    </div>
  );
}

export default function UsersPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | ''>('');
  const [page, setPage] = useState(1);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [savingRoleId, setSavingRoleId] = useState<string | null>(null);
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
  }, [debouncedSearch, roleFilter]);

  const { data, isLoading } = useUsers(page, 20, debouncedSearch || undefined, roleFilter || undefined);
  const deleteUser = useDeleteUser();
  const updateRole = useUpdateUserRole();

  const users = (data?.users ?? []) as Row[];
  const meta = data?.meta;

  async function handleRoleChange(id: string, role: UserRole) {
    setSavingRoleId(id);
    try {
      await updateRole.mutateAsync({ id, role });
    } finally {
      setSavingRoleId(null);
    }
  }

  const columns: DataTableColumn<Row>[] = [
    {
      key: 'email',
      header: 'User',
      render: (u) => (
        <div className="flex items-center gap-3">
          <UserAvatar
            photoUrl={u.photoUrl as string | null}
            displayName={u.displayName as string | null}
            email={u.email as string}
          />
          <div className="min-w-0">
            {u.displayName && (
              <p className="title-8 text-content-primary truncate">{u.displayName as string}</p>
            )}
            <p className="body-sm text-content-secondary truncate">{u.email as string}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (u) => (
        <RoleCell user={u} savingId={savingRoleId} onRoleChange={handleRoleChange} />
      ),
    },
    {
      key: 'createdAt',
      header: 'Joined',
      render: (u) => new Date(u.createdAt as string | Date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
    },
  ];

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

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <svg
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-content-quaternary"
              width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search by name or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex h-9 w-72 rounded-sm border border-stroke-light bg-card-base pl-8 pr-3 py-2 body-sm text-content-primary placeholder:text-content-quaternary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as UserRole | '')}
            className="flex h-9 rounded-sm border border-stroke-light bg-card-base px-3 py-2 body-sm text-content-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="">All roles</option>
            <option value="USER">User</option>
            <option value="ADMIN">Admin</option>
            <option value="SUPER_ADMIN">Super Admin</option>
          </select>
        </div>
        <p className="body-sm text-content-tertiary">
          {meta?.total ?? '—'} user{meta?.total !== 1 ? 's' : ''}{debouncedSearch ? ' matching' : ''}
        </p>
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
