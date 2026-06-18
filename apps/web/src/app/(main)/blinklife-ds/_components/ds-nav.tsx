'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@mindvalley-ai-advanced/ui';
import { FOUNDATION_NAV, COMPONENT_NAV, type NavItem } from '../_lib/nav-items';

function NavGroup({ title, items }: { title: string; items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <div>
      <p className="px-3 pb-1.5 text-[10px] font-semibold tracking-widest uppercase text-[var(--content-quaternary)]">
        {title}
      </p>
      <ul className="space-y-0.5">
        {items.map(item => {
          const isActive = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  'block px-3 py-1.5 rounded-lg text-sm transition-colors',
                  isActive
                    ? 'bg-[var(--bg-brand-faint)] text-[var(--content-brand-primary)] font-medium'
                    : 'text-[var(--content-secondary)] hover:bg-[var(--bg-alpha-faint)] hover:text-[var(--content-primary)]'
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function DsNav() {
  return (
    <nav className="w-56 shrink-0 border-r border-[var(--border-medium)] bg-[var(--bg-base)] flex flex-col h-screen sticky top-0 overflow-y-auto">
      <div className="px-4 py-5 border-b border-[var(--border-medium)]">
        <div className="flex items-center gap-2.5">
          <div
            className="w-6 h-6 rounded flex items-center justify-center text-white text-xs font-bold shrink-0"
            style={{ background: '#265262' }}
          >
            B
          </div>
          <span className="text-[13px] font-semibold text-[var(--content-primary)] leading-tight">
            BW Design System
          </span>
        </div>
      </div>
      <div className="flex-1 px-2 py-4 space-y-5">
        <NavGroup title="Foundations" items={FOUNDATION_NAV} />
        <NavGroup title="Components" items={COMPONENT_NAV} />
      </div>
    </nav>
  );
}
