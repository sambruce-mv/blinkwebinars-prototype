'use client';

import { useState } from 'react';
import Link from 'next/link';
import { DataTable, type DataTableColumn } from '@mindvalley-ai-advanced/ui';
import type { ViewerSummary } from '@mindvalley-ai-advanced/shared';
import { useWebinarViewers } from '@/hooks/use-webinar-viewers';

interface ViewerListProps {
  webinarId: string;
}

type Row = ViewerSummary & Record<string, unknown>;

function buildColumns(webinarId: string): DataTableColumn<Row>[] {
  return [
    { key: 'email', header: 'Email' },
    { key: 'name', header: 'Name', render: (v) => (v.name as string | null) ?? '—' },
    { key: 'segment', header: 'Segment', render: (v) => (v.segment as string | null) ?? '—' },
    {
      key: 'watchChoice',
      header: 'Watch Choice',
      render: (v) => (v.watchChoice as string | null) ?? '—',
    },
    {
      key: 'createdAt',
      header: 'Registered',
      render: (v) => new Date(v.createdAt as string | Date).toLocaleDateString(),
    },
    {
      key: 'id',
      header: 'Timeline',
      render: (v) => (
        <Link
          href={`/webinars/${webinarId}/viewers/${v.id as string}`}
          className="text-primary underline-offset-4 hover:underline text-xs"
        >
          View
        </Link>
      ),
    },
  ];
}

export function ViewerList({ webinarId }: ViewerListProps) {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useWebinarViewers(webinarId, page);
  const columns = buildColumns(webinarId);

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading viewers…</p>;
  }

  const viewers = (data?.viewers ?? []) as Row[];
  const meta = data?.meta;

  return (
    <div className="space-y-3">
      <DataTable columns={columns} data={viewers} />
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Page {meta.page} of {meta.totalPages} ({meta.total} viewers)
          </span>
          <div className="flex gap-2">
            <button
              className="px-3 py-1 rounded border disabled:opacity-40"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>
            <button
              className="px-3 py-1 rounded border disabled:opacity-40"
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
