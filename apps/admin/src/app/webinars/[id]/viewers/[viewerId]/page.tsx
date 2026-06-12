'use client';

import { use } from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent, Badge } from '@mindvalley-ai-advanced/ui';
import { useViewerTimeline } from '@/hooks/use-viewer-timeline';

interface ViewerTimelinePageProps {
  params: Promise<{ id: string; viewerId: string }>;
}

export default function ViewerTimelinePage({ params }: ViewerTimelinePageProps) {
  const { id, viewerId } = use(params);
  const { data, isLoading, error } = useViewerTimeline(viewerId);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <Link
          href={`/webinars/${id}`}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back to dashboard
        </Link>
        <h1 className="text-3xl font-bold mt-2">Viewer Timeline</h1>
        {data?.viewer && (
          <p className="text-sm text-muted-foreground mt-1">
            {data.viewer.email}
            {data.viewer.name ? ` · ${data.viewer.name}` : ''}
            {data.viewer.segment ? ` · Segment: ${data.viewer.segment}` : ''}
          </p>
        )}
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading timeline…</p>}

      {error && (
        <Card>
          <CardContent className="pt-6">
            <p className="text-destructive text-sm">Failed to load viewer timeline.</p>
          </CardContent>
        </Card>
      )}

      {data && (
        <Card>
          <CardHeader>
            <CardTitle>Events ({data.events.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {data.events.length === 0 ? (
              <p className="text-sm text-muted-foreground">No events recorded.</p>
            ) : (
              <ol className="relative border-l border-border ml-3 space-y-4">
                {data.events.map((event) => (
                  <li key={event.id} className="ml-4">
                    <div className="absolute -left-1.5 w-3 h-3 rounded-full bg-primary border-2 border-background" />
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <Badge variant="secondary" className="text-xs font-mono">
                          {event.eventType}
                        </Badge>
                        {Object.keys(event.payload as Record<string, unknown>).length > 0 && (
                          <pre className="text-xs text-muted-foreground bg-muted rounded px-2 py-1 overflow-x-auto max-w-sm">
                            {JSON.stringify(event.payload, null, 2)}
                          </pre>
                        )}
                      </div>
                      <time className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(event.occurredAt).toLocaleString()}
                      </time>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
