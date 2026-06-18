'use client';

import { use } from 'react';
import Link from 'next/link';
import { Badge } from '@mindvalley-ai-advanced/ui';
import { useViewerTimeline } from '@/hooks/use-viewer-timeline';

interface ViewerTimelinePageProps {
  params: Promise<{ id: string; viewerId: string }>;
}

export default function ViewerTimelinePage({ params }: ViewerTimelinePageProps) {
  const { id, viewerId } = use(params);
  const { data, isLoading, error } = useViewerTimeline(viewerId);

  return (
    <div className="space-y-6 max-w-3xl">
      <Link
        href={`/webinars/${id}`}
        className="body-sm text-content-tertiary hover:text-content-secondary inline-flex items-center gap-1"
      >
        ← Back to webinar
      </Link>

      <div>
        <h1 className="title-bold-6 text-content-primary">Viewer Timeline</h1>
        {data?.viewer && (
          <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
            <p className="body-sm text-content-secondary">{data.viewer.email}</p>
            {data.viewer.name && <p className="body-sm text-content-tertiary">{data.viewer.name}</p>}
            {data.viewer.segment && (
              <p className="body-sm text-content-tertiary">Segment: {data.viewer.segment}</p>
            )}
          </div>
        )}
      </div>

      {isLoading && <p className="body-sm text-content-secondary">Loading…</p>}

      {error && <p className="body-sm text-destructive">Failed to load viewer timeline.</p>}

      {data && (
        <div className="rounded-md border border-stroke-light bg-card-base p-6">
          <p className="title-8 text-content-primary mb-5">
            {data.events.length} event{data.events.length !== 1 ? 's' : ''}
          </p>

          {data.events.length === 0 ? (
            <p className="body-sm text-content-tertiary">No events recorded.</p>
          ) : (
            <ol className="relative border-l border-stroke-light ml-3 space-y-5">
              {data.events.map((event) => (
                <li key={event.id} className="ml-5">
                  <div className="absolute -left-1.5 w-3 h-3 rounded-full bg-primary border-2 border-background" />
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <Badge variant="secondary" className="font-mono text-xs">
                        {event.eventType}
                      </Badge>
                      {Object.keys(event.payload as Record<string, unknown>).length > 0 && (
                        <pre className="body-sm text-content-tertiary bg-alpha-faint rounded-sm px-2 py-1.5 overflow-x-auto max-w-sm">
                          {JSON.stringify(event.payload, null, 2)}
                        </pre>
                      )}
                    </div>
                    <time className="body-sm text-content-quaternary whitespace-nowrap shrink-0">
                      {new Date(event.occurredAt).toLocaleString()}
                    </time>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}
