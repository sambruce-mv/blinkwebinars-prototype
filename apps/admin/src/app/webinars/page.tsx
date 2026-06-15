'use client';

import Link from 'next/link';
import { DataTable, type DataTableColumn, Badge } from '@mindvalley-ai-advanced/ui';
import type { Webinar } from '@mindvalley-ai-advanced/shared';
import { useWebinars } from '@/hooks/use-webinars';

type Row = Webinar & Record<string, unknown>;

const columns: DataTableColumn<Row>[] = [
  { key: 'title', header: 'Title' },
  { key: 'hostName', header: 'Host' },
  {
    key: 'status',
    header: 'Status',
    render: (w) => {
      const variant =
        w.status === 'PUBLISHED' ? 'success' : w.status === 'ARCHIVED' ? 'secondary' : 'default';
      return <Badge variant={variant}>{w.status as string}</Badge>;
    },
  },
  {
    key: 'createdAt',
    header: 'Created',
    render: (w) => new Date(w.createdAt as string | Date).toLocaleDateString(),
  },
  {
    key: 'id',
    header: 'Dashboard',
    render: (w) => (
      <Link
        href={`/webinars/${w.id as string}`}
        className="text-primary underline-offset-4 hover:underline text-xs"
      >
        View
      </Link>
    ),
  },
];

export default function WebinarsPage() {
  const { data, isLoading } = useWebinars();
  const webinars = (data?.webinars ?? []) as Row[];

  return (
    <div className="space-y-6">
      <h1 className="title-bold-6">Webinars</h1>
      {isLoading ? (
        <p className="body-sm text-content-secondary">Loading…</p>
      ) : (
        <DataTable columns={columns} data={webinars} onRowAction={() => {}} />
      )}
    </div>
  );
}
