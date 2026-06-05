'use client';

import { Card, CardHeader, CardTitle, CardContent } from '@mindvalley-ai-advanced/ui';
import { Users, FileText, Search, Activity } from 'lucide-react';
import { StatsCard } from '@/components/stats-card';

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Total Users" value="--" icon={<Users className="h-4 w-4" />} />
        <StatsCard title="Total Posts" value="--" icon={<FileText className="h-4 w-4" />} />
        <StatsCard title="Documents" value="--" icon={<Search className="h-4 w-4" />} />
        <StatsCard title="Active Now" value="--" icon={<Activity className="h-4 w-4" />} />
      </div>
    </div>
  );
}
