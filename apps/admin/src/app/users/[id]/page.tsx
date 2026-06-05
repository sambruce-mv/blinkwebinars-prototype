'use client';

import { use } from 'react';
import { Card, CardHeader, CardTitle, CardContent, Badge } from '@mindvalley-ai-advanced/ui';

export default function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-3xl font-bold">User Details</h1>
      <Card>
        <CardHeader>
          <CardTitle>User {id}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">User detail view - connect to API</p>
        </CardContent>
      </Card>
    </div>
  );
}
