'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, FileText, FolderOpen, BarChart3, Video, LogOut } from 'lucide-react';
import { cn } from '@mindvalley-ai-advanced/ui';
import { BlinkLogo } from './blink-logo';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/webinars', label: 'Webinars', icon: Video },
  { href: '/users', label: 'Users', icon: Users },
  { href: '/posts', label: 'Posts', icon: FileText },
  { href: '/documents', label: 'Documents', icon: FolderOpen },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 border-r border-stroke-light bg-card-base min-h-screen flex flex-col">
      <div className="px-6 py-5">
        <BlinkLogo width={150} textColor="#003A47" />
      </div>
      <nav className="flex-1 px-3 space-y-0.5">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-sm px-3 py-2 title-8 transition-colors',
                isActive
                  ? 'bg-alpha-subtle text-content-primary'
                  : 'text-content-tertiary hover:bg-alpha-faint hover:text-content-primary',
              )}
            >
              <item.icon className="h-4 w-4" strokeWidth={1.2} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t border-stroke-light">
        <button className="flex items-center gap-3 w-full rounded-sm px-3 py-2 title-8 text-content-tertiary hover:bg-alpha-faint hover:text-content-primary transition-colors">
          <LogOut className="h-4 w-4" strokeWidth={1.2} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
