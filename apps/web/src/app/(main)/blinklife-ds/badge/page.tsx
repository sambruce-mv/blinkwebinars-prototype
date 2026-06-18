'use client';
import { Badge } from '@mindvalley-ai-advanced/ui';
import { PageHero } from '../_components/page-hero';
import { Section } from '../_components/section';

const VARIANTS = [
  { variant: 'default', label: 'Default', description: 'Primary / neutral state — uses --primary token.' },
  { variant: 'secondary', label: 'Secondary', description: 'Lower-emphasis label — uses --secondary token.' },
  { variant: 'success', label: 'Success', description: 'Positive / completed state — uses status emerald tokens.' },
  { variant: 'warning', label: 'Warning', description: 'Caution / pending state — uses status gold tokens.' },
  { variant: 'destructive', label: 'Destructive', description: 'Error / danger state — uses --destructive token.' },
  { variant: 'outline', label: 'Outline', description: 'Minimal treatment — border only, no fill.' },
] as const;

const LABEL_EXAMPLES = [
  { variant: 'success', label: 'Live' },
  { variant: 'default', label: 'Webinar' },
  { variant: 'warning', label: 'Upcoming' },
  { variant: 'destructive', label: 'Cancelled' },
  { variant: 'secondary', label: 'On Demand' },
  { variant: 'outline', label: 'Free' },
] as const;

export default function BadgePage() {
  return (
    <div>
      <PageHero
        tag="Components"
        title="Badge"
        description="Compact labels for statuses, categories, and counts. All variants adapt automatically to dark mode via semantic tokens."
      />

      <Section title="Variants" description="Six semantic variants mapped to the design token system.">
        <div className="space-y-3">
          {VARIANTS.map(v => (
            <div
              key={v.variant}
              className="flex items-center gap-5 py-3 px-4 rounded-xl border border-[var(--border-light)] bg-[var(--bg-base)]"
            >
              <div className="w-32 shrink-0">
                <Badge variant={v.variant}>{v.label}</Badge>
              </div>
              <div>
                <p className="text-sm font-medium text-[var(--content-primary)]">{v.variant}</p>
                <p className="text-xs text-[var(--content-tertiary)] mt-0.5">{v.description}</p>
              </div>
              <code className="ml-auto text-[11px] font-mono text-[var(--content-quaternary)] shrink-0">
                variant=&ldquo;{v.variant}&rdquo;
              </code>
            </div>
          ))}
        </div>
      </Section>

      <Section title="In context" description="Badges used alongside content — webinar status labels.">
        <div className="rounded-xl border border-[var(--border-medium)] overflow-hidden bg-[var(--bg-base)]">
          <div className="p-5 border-b border-[var(--border-light)]">
            <div className="flex flex-wrap gap-2">
              {LABEL_EXAMPLES.map(e => (
                <Badge key={e.label} variant={e.variant}>{e.label}</Badge>
              ))}
            </div>
          </div>
          <div className="p-5 space-y-4">
            {[
              { title: 'Unlocking Your Peak Performance', status: 'Live', statusVariant: 'success' as const },
              { title: 'The Science of Deep Work', status: 'Upcoming', statusVariant: 'warning' as const },
              { title: 'Mindfulness for Leaders', status: 'On Demand', statusVariant: 'secondary' as const },
            ].map(item => (
              <div key={item.title} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg shrink-0 bg-[var(--bg-brand-subtle)]" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--content-primary)] truncate">{item.title}</p>
                  <p className="text-xs text-[var(--content-tertiary)]">Sam Bruce · 45 min</p>
                </div>
                <Badge variant={item.statusVariant}>{item.status}</Badge>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section title="Anatomy">
        <div className="p-5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-base)] space-y-3">
          <p className="body-small text-[var(--content-secondary)]">
            Badges use <code className="text-xs font-mono bg-[var(--bg-alpha-faint)] px-1 rounded">rounded-full</code> shape with{' '}
            <code className="text-xs font-mono bg-[var(--bg-alpha-faint)] px-1 rounded">px-2.5 py-0.5</code> padding and{' '}
            <code className="text-xs font-mono bg-[var(--bg-alpha-faint)] px-1 rounded">text-xs font-semibold</code> typography.
            Styles are defined via CVA in{' '}
            <code className="text-xs font-mono bg-[var(--bg-alpha-faint)] px-1 rounded">packages/ui/src/components/badge.tsx</code>.
          </p>
          <p className="body-small text-[var(--content-secondary)]">
            The <code className="text-xs font-mono bg-[var(--bg-alpha-faint)] px-1 rounded">success</code> and{' '}
            <code className="text-xs font-mono bg-[var(--bg-alpha-faint)] px-1 rounded">warning</code> variants use semantic status tokens
            (<code className="text-xs font-mono bg-[var(--bg-alpha-faint)] px-1 rounded">--bg-success</code>,{' '}
            <code className="text-xs font-mono bg-[var(--bg-alpha-faint)] px-1 rounded">--content-success</code>,{' '}
            <code className="text-xs font-mono bg-[var(--bg-alpha-faint)] px-1 rounded">--border-success</code>) and will adapt to dark mode automatically.
          </p>
        </div>
      </Section>
    </div>
  );
}
