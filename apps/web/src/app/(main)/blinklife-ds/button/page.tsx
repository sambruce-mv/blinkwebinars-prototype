'use client';
import { Button } from '@mindvalley-ai-advanced/ui';
import { PageHero } from '../_components/page-hero';
import { Section } from '../_components/section';

const VARIANTS = [
  { variant: 'default', label: 'Default', description: 'Primary action — filled with --primary token.' },
  { variant: 'secondary', label: 'Secondary', description: 'Secondary action — uses --secondary surface.' },
  { variant: 'outline', label: 'Outline', description: 'Bordered treatment — uses --border and --background.' },
  { variant: 'ghost', label: 'Ghost', description: 'No background — fills on hover via --accent.' },
  { variant: 'destructive', label: 'Destructive', description: 'Danger action — uses --destructive token.' },
  { variant: 'link', label: 'Link', description: 'Inline text action — underlines on hover.' },
] as const;

const SIZES = [
  { size: 'lg' as const, label: 'Large', spec: 'h-11 · px-8' },
  { size: 'default' as const, label: 'Default', spec: 'h-10 · px-4' },
  { size: 'sm' as const, label: 'Small', spec: 'h-9 · px-3' },
  { size: 'icon' as const, label: 'Icon', spec: 'h-10 · w-10' },
];

export default function ButtonPage() {
  return (
    <div>
      <PageHero
        tag="Components"
        title="Button"
        description="Interactive action elements. All variants respond to dark mode via semantic tokens. Focus rings use --ring for accessible keyboard navigation."
      />

      <Section title="Variants" description="Six semantic variants for different action weights.">
        <div className="space-y-2">
          {VARIANTS.map(v => (
            <div
              key={v.variant}
              className="flex items-center gap-5 py-3 px-4 rounded-xl border border-[var(--border-light)] bg-[var(--bg-base)]"
            >
              <div className="w-36 shrink-0">
                <Button variant={v.variant}>{v.label}</Button>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-[var(--content-primary)]">{v.variant}</p>
                <p className="text-xs text-[var(--content-tertiary)] mt-0.5">{v.description}</p>
              </div>
              <code className="text-[11px] font-mono text-[var(--content-quaternary)] shrink-0">
                variant=&ldquo;{v.variant}&rdquo;
              </code>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Sizes" description="Four sizes to fit different layout contexts.">
        <div className="flex flex-wrap items-end gap-4 p-5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-base)]">
          {SIZES.map(s => (
            <div key={s.size} className="flex flex-col items-center gap-2">
              <Button size={s.size}>{s.size === 'icon' ? '↗' : s.label}</Button>
              <div className="text-center">
                <p className="text-[11px] font-medium text-[var(--content-secondary)]">{s.label}</p>
                <p className="text-[10px] font-mono text-[var(--content-quaternary)]">{s.spec}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="States" description="Disabled state and focus ring behavior.">
        <div className="flex flex-wrap gap-3 p-5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-base)]">
          <Button>Enabled</Button>
          <Button disabled>Disabled</Button>
          <Button variant="outline">Enabled</Button>
          <Button variant="outline" disabled>Disabled</Button>
          <Button variant="secondary">Enabled</Button>
          <Button variant="secondary" disabled>Disabled</Button>
        </div>
      </Section>

      <Section title="In context" description="Common button placements in webinar UI patterns.">
        <div className="space-y-4">
          <div className="p-5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-base)]">
            <p className="text-xs text-[var(--content-tertiary)] mb-3 uppercase tracking-wider font-medium">Registration CTA</p>
            <div className="flex gap-3">
              <Button>Register for Free</Button>
              <Button variant="outline">Learn More</Button>
            </div>
          </div>
          <div className="p-5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-base)]">
            <p className="text-xs text-[var(--content-tertiary)] mb-3 uppercase tracking-wider font-medium">Destructive confirmation</p>
            <div className="flex gap-3">
              <Button variant="destructive">Cancel Registration</Button>
              <Button variant="ghost">Keep my spot</Button>
            </div>
          </div>
          <div className="p-5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-base)]">
            <p className="text-xs text-[var(--content-tertiary)] mb-3 uppercase tracking-wider font-medium">Inline actions</p>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm">Share</Button>
              <Button variant="ghost" size="sm">Save</Button>
              <Button variant="ghost" size="sm">Report</Button>
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
}
