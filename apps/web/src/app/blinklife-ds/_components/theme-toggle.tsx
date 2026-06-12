'use client';
import { cn } from '@mindvalley-ai-advanced/ui';
import { useDsTheme, type ThemeMode } from '../_lib/theme';

const OPTIONS: { label: string; value: ThemeMode }[] = [
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

export function ThemeToggle() {
  const { mode, setMode } = useDsTheme();
  return (
    <div className="flex items-center gap-0.5 p-1 rounded-lg bg-[var(--bg-alpha-faint)] border border-[var(--border-light)]">
      {OPTIONS.map(o => (
        <button
          key={o.value}
          onClick={() => setMode(o.value)}
          className={cn(
            'px-3 py-1 rounded-md text-xs font-medium transition-all',
            mode === o.value
              ? 'bg-[var(--bg-base)] text-[var(--content-primary)] shadow-xs'
              : 'text-[var(--content-tertiary)] hover:text-[var(--content-secondary)]'
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
