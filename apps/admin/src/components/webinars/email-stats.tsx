'use client';

import { Card, CardHeader, CardTitle, CardContent } from '@mindvalley-ai-advanced/ui';
import type { EmailStats } from '@mindvalley-ai-advanced/shared';

interface EmailStatsCardProps {
  stats: EmailStats;
}

interface StatItemProps {
  label: string;
  value: number;
  rate?: number;
  rateLabel?: string;
}

function StatItem({ label, value, rate, rateLabel }: StatItemProps) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-semibold tabular-nums">{value.toLocaleString()}</p>
      {rate !== undefined && (
        <p className="text-xs text-muted-foreground">
          {rate}% {rateLabel}
        </p>
      )}
    </div>
  );
}

export function EmailStatsCard({ stats }: EmailStatsCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Email Performance</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          <StatItem label="Sent" value={stats.sent} />
          <StatItem label="Delivered" value={stats.delivered} rate={stats.deliveryRate} rateLabel="delivery" />
          <StatItem label="Opened" value={stats.opened} rate={stats.openRate} rateLabel="open" />
          <StatItem label="Clicked" value={stats.clicked} rate={stats.clickRate} rateLabel="click" />
        </div>
      </CardContent>
    </Card>
  );
}
