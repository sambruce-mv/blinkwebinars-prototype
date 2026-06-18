'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Badge } from '@mindvalley-ai-advanced/ui';
import { cn } from '@mindvalley-ai-advanced/ui';
import { useWebinar } from '@/hooks/use-webinars';
import { useFunnelStats } from '@/hooks/use-funnel-stats';
import { FunnelSteps } from '@/components/webinars/funnel-steps';
import { EmailStatsCard } from '@/components/webinars/email-stats';
import { ViewerList } from '@/components/webinars/viewer-list';
import { QuizBuilder } from '@/components/webinars/quiz-builder';

type Tab = 'analytics' | 'viewers' | 'quiz';

const TABS: { id: Tab; label: string }[] = [
  { id: 'analytics', label: 'Analytics' },
  { id: 'viewers', label: 'Viewers' },
  { id: 'quiz', label: 'Quiz' },
];

const WEB_URL = process.env.NEXT_PUBLIC_WEB_URL || 'http://localhost:3400';

function CopyLinkRow({ label, url }: { label: string; url: string }) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <div className="flex items-center gap-1.5">
      <span className="body-sm text-content-quaternary">{label}</span>
      <button
        onClick={handleCopy}
        title={copied ? 'Copied!' : 'Copy link'}
        className="rounded-sm p-1 text-content-quaternary hover:text-content-secondary hover:bg-alpha-faint transition-colors"
      >
        {copied ? (
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
        )}
      </button>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        title="Open in new tab"
        className="rounded-sm p-1 text-content-quaternary hover:text-content-secondary hover:bg-alpha-faint transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>
      </a>
    </div>
  );
}

function AnalyticsTab({ webinarId }: { webinarId: string }) {
  const { data: stats, isLoading, error } = useFunnelStats(webinarId);

  if (isLoading) {
    return <p className="body-sm text-content-secondary">Loading analytics…</p>;
  }

  if (error) {
    return <p className="body-sm text-destructive">Failed to load analytics.</p>;
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-2">
        <FunnelSteps steps={stats.steps} />
        <EmailStatsCard stats={stats.email} />
      </div>
    </div>
  );
}

export default function WebinarDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [activeTab, setActiveTab] = useState<Tab>('analytics');

  const { data: webinar, isLoading } = useWebinar(id);

  if (isLoading) {
    return <p className="body-sm text-content-secondary">Loading…</p>;
  }

  if (!webinar) {
    return (
      <div className="space-y-4">
        <Link href="/webinars" className="body-sm text-content-tertiary hover:text-content-secondary">
          ← Webinars
        </Link>
        <p className="body-sm text-destructive">Webinar not found.</p>
      </div>
    );
  }

  const statusVariant = webinar.status === 'PUBLISHED' ? 'success' : webinar.status === 'DRAFT' ? 'warning' : 'secondary';
  const durationMin = webinar.duration ? Math.floor(webinar.duration / 60) : null;

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <Link href="/webinars" className="body-sm text-content-tertiary hover:text-content-secondary inline-flex items-center gap-1">
        ← Webinars
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-3 min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <h1 className="title-bold-6 text-content-primary truncate">{webinar.title}</h1>
            <Badge variant={statusVariant}>{webinar.status}</Badge>
          </div>
          <CopyLinkRow label={`${WEB_URL}/webinars/${id}`} url={`${WEB_URL}/webinars/${id}`} />
        </div>
        <Link
          href={`/webinars/${id}/edit`}
          className="shrink-0 rounded-sm px-4 py-2 title-8 border border-stroke-light text-content-secondary hover:bg-alpha-faint transition-colors"
        >
          Edit
        </Link>
      </div>

      {/* Two-column body */}
      <div className="flex gap-6 items-start">

        {/* Main column — tabs */}
        <div className="flex-1 min-w-0 space-y-6">
          <div className="border-b border-stroke-light">
            <div className="flex">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'px-4 py-2.5 title-8 transition-colors -mb-px',
                    activeTab === tab.id
                      ? 'border-b-2 border-primary text-content-primary'
                      : 'text-content-tertiary hover:text-content-secondary border-b-2 border-transparent',
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {activeTab === 'analytics' && <AnalyticsTab webinarId={id} />}
          {activeTab === 'viewers' && <ViewerList webinarId={id} />}
          {activeTab === 'quiz' && <QuizBuilder webinarId={id} />}
        </div>

        {/* Right column — overview */}
        <div className="w-96 shrink-0 space-y-5">
          <div className="rounded-md border border-stroke-light bg-card-base overflow-hidden space-y-4">
            {webinar.videoUrl ? (
              <div className="bg-black">
                <video src={webinar.videoUrl} controls className="w-full" />
              </div>
            ) : (
              <div className="border-b border-stroke-light bg-alpha-faint px-4 py-6 text-center">
                <p className="body-sm text-content-tertiary">No video yet</p>
                <Link href={`/webinars/${id}/edit`} className="body-sm text-primary hover:underline mt-1 inline-block">
                  Upload →
                </Link>
              </div>
            )}

            <div className="px-4 pb-4 space-y-4">
            <div className="space-y-1">
              <p className="body-sm text-content-quaternary">Host</p>
              <p className="body-sm text-content-primary">{webinar.hostName}</p>
            </div>

            {durationMin !== null && (
              <div className="space-y-1">
                <p className="body-sm text-content-quaternary">Duration</p>
                <p className="body-sm text-content-primary">{durationMin} min</p>
              </div>
            )}

            <div className="space-y-1">
              <p className="body-sm text-content-quaternary">Created</p>
              <p className="body-sm text-content-primary">
                {new Date(webinar.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
            </div>

            <div className="space-y-1">
              <p className="body-sm text-content-quaternary">Updated</p>
              <p className="body-sm text-content-primary">
                {new Date(webinar.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
            </div>

            {webinar.description && (
              <div className="space-y-1">
                <p className="body-sm text-content-quaternary">Description</p>
                <p className="body-sm text-content-secondary whitespace-pre-wrap">{webinar.description}</p>
              </div>
            )}

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
