'use client';

import { Card, CardHeader, CardTitle, CardContent } from '@mindvalley-ai-advanced/ui';

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Analytics</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>User Growth</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Chart placeholder - connect analytics data</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Content Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Chart placeholder - connect analytics data</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Search Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Chart placeholder - connect analytics data</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Document Processing</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Chart placeholder - connect analytics data</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
