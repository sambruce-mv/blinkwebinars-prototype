'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { DataTable, type DataTableColumn, Badge } from '@mindvalley-ai-advanced/ui';
import type { Webinar } from '@mindvalley-ai-advanced/shared';
import { useWebinars, useDeleteWebinar } from '@/hooks/use-webinars';

type Row = Webinar & Record<string, unknown>;

const columns: DataTableColumn<Row>[] = [
  { key: 'title', header: 'Title' },
  { key: 'hostName', header: 'Host' },
  {
    key: 'status',
    header: 'Status',
    render: (w) => {
      const variant = w.status === 'PUBLISHED' ? 'success' : w.status === 'ARCHIVED' ? 'secondary' : 'default';
      return <Badge variant={variant}>{w.status as string}</Badge>;
    },
  },
  {
    key: 'createdAt',
    header: 'Created',
    render: (w) => new Date(w.createdAt as string | Date).toLocaleDateString(),
  },
  {
    key: 'dashboard',
    header: 'Dashboard',
    render: (w) => (
      <Link
        href={`/webinars/${w.id as string}`}
        onClick={(e) => e.stopPropagation()}
        className="text-primary underline-offset-4 hover:underline text-xs"
      >
        View
      </Link>
    ),
  },
];

export default function WebinarsPage() {
  const router = useRouter();
  const { data, isLoading } = useWebinars();
  const deleteWebinar = useDeleteWebinar();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const webinars = (data?.webinars ?? []) as Row[];

  function handleRowAction(webinar: Row) {
    setConfirmDeleteId(webinar.id as string);
  }

  async function handleDelete() {
    if (!confirmDeleteId) return;
    await deleteWebinar.mutateAsync(confirmDeleteId);
    setConfirmDeleteId(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="title-bold-6">Webinars</h1>
        <Link
          href="/webinars/new"
          className="inline-flex items-center gap-2 rounded-sm bg-primary px-4 py-2 title-8 text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          + New Webinar
        </Link>
      </div>

      {isLoading ? (
        <p className="body-sm text-content-secondary">Loading…</p>
      ) : (
        <DataTable
          columns={columns}
          data={webinars}
          onRowClick={(w) => router.push(`/webinars/${w.id as string}/edit`)}
          onRowAction={handleRowAction}
        />
      )}

      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-card-base rounded-md border border-stroke-light p-6 w-full max-w-sm space-y-4 shadow-lg">
            <p className="title-8 text-content-primary">Delete this webinar?</p>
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
                disabled={deleteWebinar.isPending}
                className="rounded-sm px-4 py-2 title-8 bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors disabled:opacity-50"
              >
                {deleteWebinar.isPending ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
