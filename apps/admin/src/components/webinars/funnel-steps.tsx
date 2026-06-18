'use client';

import type { FunnelStepData } from '@mindvalley-ai-advanced/shared';

interface FunnelStepsProps {
  steps: FunnelStepData[];
}

export function FunnelSteps({ steps }: FunnelStepsProps) {
  const topCount = steps[0]?.count ?? 0;

  return (
    <div className="rounded-md border border-stroke-light bg-card-base p-6 space-y-5">
      <p className="title-8 text-content-primary">Funnel Conversion</p>
      <div className="space-y-4">
        {steps.map((step, idx) => (
          <div key={step.eventType} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="body-sm text-content-secondary">
                {idx + 1}. {step.label}
              </span>
              <span className="body-sm text-content-tertiary tabular-nums shrink-0">
                {step.count.toLocaleString()}
                {idx > 0 && (
                  <span className="ml-2 text-content-quaternary">
                    {step.rateFromPrev}%
                  </span>
                )}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-alpha-subtle overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${topCount > 0 ? (step.count / topCount) * 100 : 0}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
