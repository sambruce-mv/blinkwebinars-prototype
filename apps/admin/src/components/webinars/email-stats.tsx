'use client';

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
      <p className="body-sm text-content-tertiary uppercase tracking-wider" style={{ fontSize: '10px' }}>{label}</p>
      <p className="title-bold-4 text-content-primary tabular-nums">{value.toLocaleString()}</p>
      {rate !== undefined && (
        <p className="body-sm text-content-quaternary">
          {rate}% {rateLabel}
        </p>
      )}
    </div>
  );
}

export function EmailStatsCard({ stats }: EmailStatsCardProps) {
  return (
    <div className="rounded-md border border-stroke-light bg-card-base p-6 space-y-5">
      <p className="title-8 text-content-primary">Email Performance</p>
      <div className="grid grid-cols-2 gap-6">
        <StatItem label="Sent" value={stats.sent} />
        <StatItem label="Delivered" value={stats.delivered} rate={stats.deliveryRate} rateLabel="delivery" />
        <StatItem label="Opened" value={stats.opened} rate={stats.openRate} rateLabel="open" />
        <StatItem label="Clicked" value={stats.clicked} rate={stats.clickRate} rateLabel="click" />
      </div>
    </div>
  );
}
