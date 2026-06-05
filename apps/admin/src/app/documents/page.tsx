'use client';

import { Button, DataTable, type DataTableColumn, Badge } from '@mindvalley-ai-advanced/ui';
import { Upload } from 'lucide-react';
import type { Document } from '@mindvalley-ai-advanced/shared';

const columns: DataTableColumn<Document & Record<string, unknown>>[] = [
  { key: 'title', header: 'Title' },
  { key: 'fileName', header: 'File' },
  {
    key: 'status',
    header: 'Status',
    render: (d) => {
      const variant =
        d.status === 'READY' ? 'success' : d.status === 'FAILED' ? 'destructive' : d.status === 'PROCESSING' ? 'warning' : 'secondary';
      return <Badge variant={variant}>{d.status}</Badge>;
    },
  },
  {
    key: 'createdAt',
    header: 'Uploaded',
    render: (d) => new Date(d.createdAt).toLocaleDateString(),
  },
];

export default function DocumentsPage() {
  // TODO: Fetch documents from API
  const documents: (Document & Record<string, unknown>)[] = [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Documents</h1>
        <Button>
          <Upload className="mr-2 h-4 w-4" />
          Upload Document
        </Button>
      </div>
      <DataTable columns={columns} data={documents} />
    </div>
  );
}
