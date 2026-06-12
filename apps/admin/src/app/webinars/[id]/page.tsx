'use client';

import { use } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@mindvalley-ai-advanced/ui';
import { FunnelSteps } from '@/components/webinars/funnel-steps';
import { EmailStatsCard } from '@/components/webinars/email-stats';
import { ViewerList } from '@/components/webinars/viewer-list';
import { useFunnelStats } from '@/hooks/use-funnel-stats';

interface WebinarDashboardPageProps {
  params: Promise<{ id: string }>;
}

export default function WebinarDashboardPage({ params }: WebinarDashboardPageProps) {
  const { id } = use(params);
  const { data: stats, isLoading, error } = useFunnelStats(id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Funnel Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Webinar ID: {id}</p>
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading stats…</p>}

      {error && (
        <Card>
          <CardContent className="pt-6">
            <p className="text-destructive text-sm">Failed to load funnel stats.</p>
          </CardContent>
        </Card>
      )}

      {stats && (
        <>
          <div className="grid gap-6 lg:grid-cols-2">
            <FunnelSteps steps={stats.steps} />
            <EmailStatsCard stats={stats.email} />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Viewers</CardTitle>
            </CardHeader>
            <CardContent>
              <ViewerList webinarId={id} />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
