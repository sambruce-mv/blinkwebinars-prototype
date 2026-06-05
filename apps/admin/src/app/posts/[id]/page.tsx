'use client';

import { use } from 'react';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge } from '@mindvalley-ai-advanced/ui';

export default function AdminPostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-3xl font-bold">Post Moderation</h1>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Post {id}</CardTitle>
            <Badge>PUBLISHED</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">Post detail/moderation view - connect to API</p>
          <div className="flex gap-2">
            <Button variant="outline">Approve</Button>
            <Button variant="destructive">Flag</Button>
            <Button variant="secondary">Archive</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
