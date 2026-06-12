const SHADOWS = [
  {
    name: 'subtle',
    cssVar: '--shadow-subtle',
    class: 'shadow-subtle',
    description: 'Cards, hover states',
    value: '0 4px 12px #0000000a',
  },
  {
    name: 'moderate',
    cssVar: '--shadow-moderate',
    class: 'shadow-moderate',
    description: 'Dropdowns, popovers',
    value: '0 8px 24px #00000014',
  },
  {
    name: 'strong',
    cssVar: '--shadow-strong',
    class: 'shadow-strong',
    description: 'Tooltips, floating UI',
    value: '0 12px 24px #0000003d',
  },
  {
    name: 'elevate',
    cssVar: '--shadow-elevate',
    class: 'shadow-elevate',
    description: 'Sticky headers, floating buttons',
    value: '0 24px 24px -28px #00000066, 0 12px 12px #0000000a',
  },
  {
    name: 'modal',
    cssVar: '--shadow-modal',
    class: 'shadow-modal',
    description: 'Modals, sheets',
    value: '0 30px 90px #0000003d',
  },
];

export function ShadowCards() {
  return (
    <div className="grid grid-cols-2 gap-6 lg:grid-cols-3">
      {SHADOWS.map(s => (
        <div key={s.name} className="space-y-4">
          <div
            className="h-28 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-light)] flex items-center justify-center"
            style={{ boxShadow: `var(${s.cssVar})` }}
          >
            <span className="text-sm font-mono text-[var(--content-tertiary)]">{s.class}</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-[var(--content-primary)] capitalize">{s.name}</p>
            <p className="text-xs text-[var(--content-tertiary)] mt-0.5">{s.description}</p>
            <code className="block text-[10px] font-mono text-[var(--content-quaternary)] mt-1.5 leading-relaxed break-all">
              {s.value}
            </code>
          </div>
        </div>
      ))}
    </div>
  );
}
