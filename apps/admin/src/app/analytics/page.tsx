'use client';

import Link from 'next/link';
import { BarChart3 } from 'lucide-react';

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <h1 className="title-bold-6">Analytics</h1>

      <div className="rounded-md border border-stroke-light bg-card-base p-10 flex flex-col items-center justify-center text-center gap-4 max-w-md">
        <div className="text-content-quaternary">
          <BarChart3 className="h-8 w-8" strokeWidth={1.2} />
        </div>
        <div className="space-y-1">
          <p className="title-8 text-content-primary">Per-webinar analytics</p>
          <p className="body-sm text-content-tertiary">
            Funnel conversion rates and email performance are available on each webinar&apos;s detail page.
          </p>
        </div>
        <Link
          href="/webinars"
          className="rounded-full bg-primary px-5 py-2 title-8 text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Go to Webinars
        </Link>
      </div>

      <div className="rounded-md border border-stroke-light border-dashed bg-card-base p-6 max-w-md opacity-50">
        <p className="title-8 text-content-primary">Org-wide analytics</p>
        <p className="body-sm text-content-tertiary mt-1">Cross-webinar funnel comparison and aggregate stats. Coming soon.</p>
      </div>
    </div>
  );
}
