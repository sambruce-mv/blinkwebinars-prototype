'use client';
import { PageHero } from '../_components/page-hero';
import { Section } from '../_components/section';
import { PaletteRamp } from '../_components/color-ramp';
import { PALETTES } from '../_lib/palette-data';

const brandPalettes = PALETTES.filter(p => p.isBrand);
const neutralPalettes = PALETTES.filter(p => ['grey', 'navy', 'sage'].includes(p.key));
const statusPalettes = PALETTES.filter(p => ['emerald', 'gold', 'crimson'].includes(p.key));
const accentPalettes = PALETTES.filter(p => ['violet', 'lime', 'sienna'].includes(p.key));

export default function ColorsPage() {
  return (
    <div>
      <PageHero
        tag="Foundations"
        title="Colors"
        description="The core T1 palette — raw color primitives organized into 10 hue ramps, each with 11 steps (50–950). Click any swatch to copy the hex value."
      />

      <Section
        title="Brand"
        description="Teal is the BlinkWebinars brand color. Use teal-600 for primary actions, links, and active states in light mode; teal-300 in dark mode."
      >
        {brandPalettes.map(p => <PaletteRamp key={p.key} palette={p} />)}
      </Section>

      <Section
        title="Neutrals"
        description="Grey, Navy, and Sage for text, backgrounds, borders, and structural UI."
      >
        {neutralPalettes.map(p => <PaletteRamp key={p.key} palette={p} />)}
      </Section>

      <Section
        title="Status"
        description="Semantic status palettes — Emerald for success, Gold for warning, Crimson for error and destructive actions."
      >
        {statusPalettes.map(p => <PaletteRamp key={p.key} palette={p} />)}
      </Section>

      <Section
        title="Accent"
        description="Violet, Lime, and Sienna for supplemental UI accents, highlights, and expressive surfaces."
      >
        {accentPalettes.map(p => <PaletteRamp key={p.key} palette={p} />)}
      </Section>

      <div className="p-4 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-light)]">
        <p className="body-xs text-[var(--content-secondary)]">
          <strong className="font-semibold text-[var(--content-primary)]">T1 rule: </strong>
          Never use raw palette values (e.g.{' '}
          <code className="font-mono text-[11px] bg-[var(--bg-alpha-faint)] px-1 rounded">teal-600</code>)
          directly in component code. Always reference T2 semantic tokens (e.g.{' '}
          <code className="font-mono text-[11px] bg-[var(--bg-alpha-faint)] px-1 rounded">--content-brand-primary</code>)
          so that dark mode and future rebrands work automatically.
        </p>
      </div>
    </div>
  );
}
