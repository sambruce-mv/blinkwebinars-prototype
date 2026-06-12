'use client';
import Link from 'next/link';
import { PageHero } from './_components/page-hero';

const CARDS = [
  {
    href: '/blinklife-ds/colors',
    label: 'Colors',
    tag: 'Foundations',
    description: '10 palettes × 11 steps — grey, teal, navy, emerald, gold, crimson, violet, sage, lime, sienna.',
    preview: [
      '#265262', '#003c3a', '#f2c230', '#ff5350', '#686af0', '#d5f657',
    ],
  },
  {
    href: '/blinklife-ds/tokens',
    label: 'Tokens',
    tag: 'Foundations',
    description: 'Semantic T2 tokens — content, background, border, status, alpha fills, and shadcn aliases.',
    preview: null,
  },
  {
    href: '/blinklife-ds/typography',
    label: 'Typography',
    tag: 'Foundations',
    description: 'Full type scale — title-bold-1 → 11, title-1 → 11, body variants, button text, and overline.',
    preview: null,
  },
  {
    href: '/blinklife-ds/shadows',
    label: 'Shadows',
    tag: 'Foundations',
    description: 'Five elevation levels — subtle, moderate, strong, elevate, and modal.',
    preview: null,
  },
  {
    href: '/blinklife-ds/badge',
    label: 'Badge',
    tag: 'Components',
    description: 'Status badges — default, secondary, success, warning, destructive, outline.',
    preview: null,
  },
  {
    href: '/blinklife-ds/button',
    label: 'Button',
    tag: 'Components',
    description: 'All button variants — default, outline, secondary, ghost, destructive, link.',
    preview: null,
  },
];

export default function DsOverviewPage() {
  return (
    <div>
      <PageHero
        tag="BlinkWebinars"
        title="Design System"
        description="The BlinkWebinars design language — adapted from BlinkLearn's token architecture with Teal as the brand color. All tokens and components live in packages/ui."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CARDS.map(card => (
          <Link
            key={card.href}
            href={card.href}
            className="group rounded-xl border border-[var(--border-medium)] bg-[var(--bg-base)] p-5 hover:border-[var(--border-brand)] hover:shadow-subtle transition-all"
          >
            <p className="text-[10px] font-semibold tracking-widest uppercase text-[var(--content-quaternary)] mb-1.5">
              {card.tag}
            </p>
            <h2 className="title-bold-9 text-[var(--content-primary)] mb-2 group-hover:text-[var(--content-brand-primary)] transition-colors">
              {card.label}
            </h2>
            <p className="text-sm text-[var(--content-tertiary)] leading-relaxed">
              {card.description}
            </p>
            {card.preview && (
              <div className="flex gap-1.5 mt-4">
                {card.preview.map(hex => (
                  <div
                    key={hex}
                    className="w-5 h-5 rounded-full border border-black/10"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            )}
          </Link>
        ))}
      </div>

      <div className="mt-14 p-5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-light)]">
        <h3 className="title-bold-10 text-[var(--content-primary)] mb-2">Source of truth</h3>
        <p className="body-small text-[var(--content-secondary)]">
          Design tokens live in{' '}
          <code className="text-xs font-mono bg-[var(--bg-alpha-faint)] px-1.5 py-0.5 rounded">
            packages/ui/src/globals.css
          </code>
          . Components in{' '}
          <code className="text-xs font-mono bg-[var(--bg-alpha-faint)] px-1.5 py-0.5 rounded">
            packages/ui/src/components/
          </code>
          . This page reflects what is currently applied in the app.
        </p>
      </div>
    </div>
  );
}
