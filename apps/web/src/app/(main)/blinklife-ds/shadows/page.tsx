'use client';
import { PageHero } from '../_components/page-hero';
import { Section } from '../_components/section';
import { ShadowCards } from '../_components/shadow-cards';

export default function ShadowsPage() {
  return (
    <div>
      <PageHero
        tag="Foundations"
        title="Shadows"
        description="Five elevation levels from barely-there to dramatic. Reference these via CSS vars (--shadow-*) or Tailwind shadow utilities (shadow-subtle, shadow-moderate, etc.)."
      />

      <Section
        title="Elevation Scale"
        description="Each level builds on the previous — use the lightest shadow that communicates the correct elevation for your component."
      >
        <ShadowCards />
      </Section>

      <div className="mt-6 p-5 rounded-xl border border-[var(--border-light)] bg-[var(--bg-primary)]">
        <h3 className="title-bold-10 text-[var(--content-primary)] mb-3">Usage guide</h3>
        <div className="space-y-2">
          {[
            { shadow: 'subtle', use: 'Card hover states, inline elements that lift on hover' },
            { shadow: 'moderate', use: 'Dropdowns, select menus, date pickers' },
            { shadow: 'strong', use: 'Tooltips, mini popovers, floating labels' },
            { shadow: 'elevate', use: 'Sticky headers, floating action buttons, persistent UI' },
            { shadow: 'modal', use: 'Dialogs, sheets, and full-screen overlays' },
          ].map(r => (
            <div key={r.shadow} className="flex items-start gap-3 text-sm">
              <code className="font-mono text-[var(--content-brand-primary)] shrink-0 text-xs pt-0.5">
                shadow-{r.shadow}
              </code>
              <span className="text-[var(--content-secondary)]">{r.use}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
