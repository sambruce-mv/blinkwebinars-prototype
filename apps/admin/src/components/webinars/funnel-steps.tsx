'use client';

import { Card, CardHeader, CardTitle, CardContent } from '@mindvalley-ai-advanced/ui';
import type { FunnelStepData } from '@mindvalley-ai-advanced/shared';

interface FunnelStepsProps {
  steps: FunnelStepData[];
}

export function FunnelSteps({ steps }: FunnelStepsProps) {
  const topCount = steps[0]?.count ?? 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Funnel Conversion</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {steps.map((step, idx) => (
            <div key={step.eventType} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  {idx + 1}. {step.label}
                </span>
                <span className="text-sm text-muted-foreground tabular-nums">
                  {step.count.toLocaleString()}
                  {idx > 0 && (
                    <span className="ml-2 text-xs">
                      ({step.rateFromPrev}% from prev · {step.rateFromTop}% from top)
                    </span>
                  )}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${topCount > 0 ? (step.count / topCount) * 100 : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
