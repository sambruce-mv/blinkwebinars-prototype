'use client';
import { useState } from 'react';
import { cn } from '@mindvalley-ai-advanced/ui';
import type { Palette } from '../_lib/palette-data';

function hexIsLight(hex: string): boolean {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 145;
}

function StepSwatch({ step, hex }: { step: number; hex: string }) {
  const [copied, setCopied] = useState(false);
  const light = hexIsLight(hex);

  function handleCopy() {
    navigator.clipboard.writeText(hex).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    });
  }

  return (
    <button
      onClick={handleCopy}
      title={`${step} — ${hex}`}
      className="group relative flex-1 min-w-0 h-20 transition-transform hover:scale-105 hover:z-10 cursor-copy"
      style={{ backgroundColor: hex }}
    >
      <div
        className={cn(
          'absolute inset-0 flex flex-col justify-end p-1.5 opacity-0 group-hover:opacity-100 transition-opacity',
          light ? 'text-black/60' : 'text-white/70'
        )}
      >
        <span className="text-[10px] font-mono font-medium leading-none">
          {copied ? 'Copied!' : hex}
        </span>
      </div>
      <span
        className={cn(
          'absolute top-1.5 left-1.5 text-[10px] font-medium leading-none',
          light ? 'text-black/35' : 'text-white/35'
        )}
      >
        {step}
      </span>
    </button>
  );
}

export function PaletteRamp({ palette }: { palette: Palette }) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-sm font-semibold text-[var(--content-primary)]">{palette.name}</span>
        {palette.role && (
          <span className="text-xs text-[var(--content-tertiary)]">— {palette.role}</span>
        )}
        {palette.isBrand && (
          <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-[var(--bg-brand-faint)] text-[var(--content-brand-primary)] font-medium border border-[var(--border-brand-solid)]/20">
            Brand
          </span>
        )}
      </div>
      <div className="flex gap-0.5 rounded-xl overflow-hidden">
        {palette.steps.map(s => (
          <StepSwatch key={s.step} step={s.step} hex={s.hex} />
        ))}
      </div>
    </div>
  );
}
