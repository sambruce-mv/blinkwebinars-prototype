'use client';

import { Video, Users, TrendingUp, DollarSign } from 'lucide-react';
import { useWebinars } from '@/hooks/use-webinars';
import { useUsers } from '@/hooks/use-users';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  comingSoon?: boolean;
}

function StatCard({ title, value, icon, comingSoon = false }: StatCardProps) {
  return (
    <div className={`rounded-md border border-stroke-light bg-card-base p-6 space-y-4${comingSoon ? ' opacity-50' : ''}`}>
      <div className="flex items-center justify-between">
        <p className="body-sm text-content-tertiary">{title}</p>
        <div className="text-content-quaternary">{icon}</div>
      </div>
      <div className="flex items-end gap-2">
        <p className="title-bold-4 text-content-primary leading-none">
          {comingSoon ? '—' : value}
        </p>
        {comingSoon && (
          <span className="body-sm text-content-quaternary mb-0.5">Coming soon</span>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data: webinarData } = useWebinars(1, 1);
  const { data: userData } = useUsers(1, 1);

  const totalWebinars = webinarData?.meta?.total ?? '—';
  const totalUsers = userData?.meta?.total ?? '—';

  return (
    <div className="space-y-6">
      <h1 className="title-bold-6">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Webinars"
          value={totalWebinars}
          icon={<Video className="h-4 w-4" strokeWidth={1.5} />}
        />
        <StatCard
          title="Total Users"
          value={totalUsers}
          icon={<Users className="h-4 w-4" strokeWidth={1.5} />}
        />
        <StatCard
          title="Total Leads"
          value="—"
          icon={<TrendingUp className="h-4 w-4" strokeWidth={1.5} />}
          comingSoon
        />
        <StatCard
          title="Total Sales"
          value="—"
          icon={<DollarSign className="h-4 w-4" strokeWidth={1.5} />}
          comingSoon
        />
      </div>
    </div>
  );
}
