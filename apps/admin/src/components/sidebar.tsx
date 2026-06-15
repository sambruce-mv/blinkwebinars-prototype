'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Users, FileText, FolderOpen, BarChart3, Video, ChevronRight, LogOut } from 'lucide-react';
import { cn } from '@mindvalley-ai-advanced/ui';
import { BlinkLogo } from './blink-logo';
import { useAuth } from '@/hooks/use-auth';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/webinars', label: 'Webinars', icon: Video },
  { href: '/users', label: 'Users', icon: Users },
  { href: '/posts', label: 'Posts', icon: FileText },
  { href: '/documents', label: 'Documents', icon: FolderOpen },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
];

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Super Admin',
  ADMIN: 'Admin',
  USER: 'User',
};

function UserAvatar({ photoUrl, displayName, email }: { photoUrl: string | null; displayName: string | null; email: string }) {
  const text = displayName ?? email;
  const parts = text.split(/[\s@]/);
  const initials = parts.length >= 2
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : text.slice(0, 2).toUpperCase();

  if (photoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={photoUrl} alt={displayName ?? email} className="h-9 w-9 rounded-full object-cover shrink-0" />
    );
  }

  return (
    <div
      className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0"
      style={{ fontSize: '11px', fontWeight: 600 }}
    >
      {initials}
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function handleLogout() {
    logout();
    router.push('/login');
  }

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

      <div className="p-3 border-t border-stroke-light" ref={ref}>
        {open && (
          <div className="mb-1 rounded-sm border border-stroke-light bg-card-base shadow-sm overflow-hidden">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 w-full px-3 py-2.5 title-8 text-destructive hover:bg-destructive/5 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
              Sign out
            </button>
          </div>
        )}
        {user && (
          <button
            onClick={() => setOpen((o) => !o)}
            className="flex items-center gap-3 w-full rounded-sm px-3 py-2.5 hover:bg-alpha-faint transition-colors group"
          >
            <UserAvatar photoUrl={user.photoUrl} displayName={user.displayName} email={user.email} />
            <div className="flex-1 min-w-0 text-left">
              <p className="title-8 text-content-primary truncate">{user.displayName ?? user.email}</p>
              <p className="body-sm text-content-tertiary truncate">{ROLE_LABELS[user.role] ?? user.role}</p>
            </div>
            <ChevronRight
              className={cn('h-3.5 w-3.5 text-content-quaternary shrink-0 transition-transform', open && 'rotate-90')}
              strokeWidth={1.5}
            />
          </button>
        )}
      </div>
    </aside>
  );
}
