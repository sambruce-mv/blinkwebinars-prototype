'use client';
import type { ReactNode } from 'react';
import { DsThemeProvider, useDsTheme } from './_lib/theme';
import { DsNav } from './_components/ds-nav';
import { ThemeToggle } from './_components/theme-toggle';

function DsShell({ children }: { children: ReactNode }) {
  const { isDark } = useDsTheme();
  return (
    <div className={isDark ? 'dark' : ''}>
      <div
        className="flex min-h-screen"
        style={{ backgroundColor: isDark ? '#000000' : '#ffffff' }}
      >
        <DsNav />
        <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
          <header className="sticky top-0 z-10 flex items-center justify-end gap-4 px-10 py-3 border-b border-[var(--border-medium)] bg-[var(--bg-base)]">
            <span className="mr-auto text-xs text-[var(--content-quaternary)] font-mono">
              /blinklife-ds
            </span>
            <ThemeToggle />
          </header>
          <main className="flex-1 px-10 py-10 bg-[var(--bg-base)] text-[var(--content-primary)]">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

export default function DsLayout({ children }: { children: ReactNode }) {
  return (
    <DsThemeProvider>
      <DsShell>{children}</DsShell>
    </DsThemeProvider>
  );
}
