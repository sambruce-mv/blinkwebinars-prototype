'use client';

import { use } from 'react';
import { useRouter } from 'next/navigation';
import { Badge } from '@mindvalley-ai-advanced/ui';
import { useUser, useUserActivity, useDeleteUser } from '@/hooks/use-users';
import { useState } from 'react';

function Initials({ name, email }: { name: string | null; email: string }) {
  const text = name ?? email;
  const parts = text.split(/[\s@]/);
  const initials = parts.length >= 2
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : text.slice(0, 2).toUpperCase();
  return (
    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary title-bold-6 shrink-0">
      {initials}
    </div>
  );
}

export default function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: user, isLoading: userLoading } = useUser(id);
  const { data: activity, isLoading: activityLoading } = useUserActivity(id);
  const deleteUser = useDeleteUser();
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function handleDelete() {
    await deleteUser.mutateAsync(id);
    router.push('/users');
  }

  if (userLoading) {
    return <p className="body-sm text-content-secondary">Loading…</p>;
  }

  if (!user) {
    return <p className="body-sm text-destructive">User not found.</p>;
  }

  const viewers = activity?.viewers ?? [];

  return (
    <div className="max-w-2xl space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Initials name={user.displayName} email={user.email} />
          <div>
            <h1 className="title-bold-6">{user.displayName ?? user.email}</h1>
            {user.displayName && (
              <p className="body-sm text-content-secondary mt-0.5">{user.email}</p>
            )}
            <div className="mt-2 flex items-center gap-2">
              <Badge variant={user.role === 'SUPER_ADMIN' ? 'warning' : user.role === 'ADMIN' ? 'default' : 'secondary'}>
                {user.role === 'SUPER_ADMIN' ? 'Super Admin' : user.role}
              </Badge>
              <span className="body-sm text-content-tertiary">{user.authProvider}</span>
            </div>
          </div>
        </div>
        <button
          onClick={() => setConfirmDelete(true)}
          className="rounded-sm px-3 py-1.5 title-8 text-destructive border border-destructive/30 hover:bg-destructive/5 transition-colors"
        >
          Delete
        </button>
      </div>

      <div className="rounded-md border border-stroke-light bg-card-base divide-y divide-stroke-light">
        <div className="flex items-center justify-between px-4 py-3">
          <span className="body-sm text-content-tertiary">Joined</span>
          <span className="body-sm text-content-primary">
            {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </span>
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <span className="body-sm text-content-tertiary">Last updated</span>
          <span className="body-sm text-content-primary">
            {new Date(user.updatedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </span>
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <span className="body-sm text-content-tertiary">User ID</span>
          <span className="body-sm text-content-tertiary font-mono">{user.id}</span>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="title-8 text-content-primary">Webinar Activity</h2>
        {activityLoading ? (
          <p className="body-sm text-content-secondary">Loading activity…</p>
        ) : viewers.length === 0 ? (
          <p className="body-sm text-content-tertiary">No webinar registrations yet.</p>
        ) : (
          <div className="rounded-md border border-stroke-light bg-card-base divide-y divide-stroke-light">
            {viewers.map((v) => (
              <div key={v.id} className="flex items-center justify-between px-4 py-3 gap-4">
                <div className="min-w-0">
                  <p className="title-8 text-content-primary truncate">{v.webinar.title}</p>
                  <p className="body-sm text-content-tertiary mt-0.5">{v.webinar.hostName}</p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="body-sm text-content-tertiary">
                    {v.eventCount} event{v.eventCount !== 1 ? 's' : ''}
                  </span>
                  <span className="body-sm text-content-tertiary">
                    {new Date(v.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-card-base rounded-md border border-stroke-light p-6 w-full max-w-sm space-y-4 shadow-lg">
            <p className="title-8 text-content-primary">Delete {user.displayName ?? user.email}?</p>
            <p className="body-sm text-content-secondary">This action cannot be undone.</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setConfirmDelete(false)}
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
