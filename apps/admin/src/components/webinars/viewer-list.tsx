'use client';

import { useState } from 'react';
import Link from 'next/link';
import { DataTable, type DataTableColumn } from '@mindvalley-ai-advanced/ui';
import type { ViewerSummary, WatchChoice } from '@mindvalley-ai-advanced/shared';
import { Role } from '@mindvalley-ai-advanced/shared';
import { useWebinarViewers } from '@/hooks/use-webinar-viewers';

interface ViewerListProps {
  webinarId: string;
}

type Row = ViewerSummary & Record<string, unknown>;

const WATCH_CHOICE_LABELS: Record<WatchChoice, string> = {
  WATCH_NOW: 'Watch now',
  WATCH_LATER: 'Watch later',
};

const VIEWER_TYPE_COLORS: Record<'LEAD' | Role, string> = {
  LEAD:        'text-primary bg-primary/10',
  USER:        'text-content-secondary bg-alpha-faint',
  ADMIN:       'text-primary bg-primary/10',
  SUPER_ADMIN: 'text-amber-700 bg-amber-50',
};

const VIEWER_TYPE_LABELS: Record<'LEAD' | Role, string> = {
  LEAD:        'Lead',
  USER:        'User',
  ADMIN:       'Admin',
  SUPER_ADMIN: 'Super Admin',
};

function ViewerBadge({ userRole }: { userRole: Role | null }) {
  const key = userRole ?? 'LEAD';
  return (
    <span className={`rounded px-2 py-0.5 title-8 ${VIEWER_TYPE_COLORS[key]}`}>
      {VIEWER_TYPE_LABELS[key]}
    </span>
  );
}

function buildColumns(webinarId: string): DataTableColumn<Row>[] {
  return [
    {
      key: 'email',
      header: 'Email',
      render: (v) => (
        <div>
          <p className="body-sm text-content-primary">{v.email as string}</p>
          {v.name && <p className="body-sm text-content-tertiary">{v.name as string}</p>}
        </div>
      ),
    },
    {
      key: 'segment',
      header: 'Segment',
      render: (v) => (v.segment as string | null) ?? <span className="text-content-quaternary">—</span>,
    },
    {
      key: 'watchChoice',
      header: 'Watch choice',
      render: (v) => {
        const wc = v.watchChoice as WatchChoice | null;
        return wc ? WATCH_CHOICE_LABELS[wc] : <span className="text-content-quaternary">—</span>;
      },
    },
    {
      key: 'userRole',
      header: 'Type',
      render: (v) => <ViewerBadge userRole={v.userRole as Role | null} />,
    },
    {
      key: 'createdAt',
      header: 'Registered',
      render: (v) => new Date(v.createdAt as string | Date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
    },
    {
      key: 'id',
      header: '',
      render: (v) => (
        <Link
          href={`/webinars/${webinarId}/viewers/${v.id as string}`}
          className="body-sm text-primary hover:underline underline-offset-4"
        >
          Timeline →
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
    return <p className="body-sm text-content-secondary">Loading viewers…</p>;
  }

  const viewers = (data?.viewers ?? []) as Row[];
  const meta = data?.meta;

  if (viewers.length === 0) {
    return <p className="body-sm text-content-tertiary">No viewers yet.</p>;
  }

  return (
    <div className="space-y-4">
      <DataTable columns={columns} data={viewers} />
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between pt-1">
          <p className="body-sm text-content-tertiary">
            {meta.total} viewer{meta.total !== 1 ? 's' : ''}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="rounded-sm px-3 py-1.5 title-8 border border-stroke-light text-content-secondary hover:bg-alpha-faint transition-colors disabled:opacity-40"
            >
              Previous
            </button>
            <span className="body-sm text-content-secondary">{page} / {meta.totalPages}</span>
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
    </div>
  );
}
