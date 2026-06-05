'use client';

import { DataTable, type DataTableColumn, Badge } from '@mindvalley-ai-advanced/ui';
import type { Post } from '@mindvalley-ai-advanced/shared';

const columns: DataTableColumn<Post & Record<string, unknown>>[] = [
  { key: 'title', header: 'Title' },
  {
    key: 'status',
    header: 'Status',
    render: (p) => {
      const variant = p.status === 'PUBLISHED' ? 'success' : p.status === 'FLAGGED' ? 'destructive' : 'secondary';
      return <Badge variant={variant}>{p.status}</Badge>;
    },
  },
  {
    key: 'createdAt',
    header: 'Created',
    render: (p) => new Date(p.createdAt).toLocaleDateString(),
  },
];

export default function AdminPostsPage() {
  // TODO: Fetch posts from API
  const posts: (Post & Record<string, unknown>)[] = [];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Posts Moderation</h1>
      <DataTable columns={columns} data={posts} />
    </div>
  );
}
