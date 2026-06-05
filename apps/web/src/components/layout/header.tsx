'use client';

import Link from 'next/link';
import { Button } from '@mindvalley-ai-advanced/ui';
import { useAuth } from '@/hooks/use-auth';

export function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="border-b">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold">
          Mindvalley AI
        </Link>
        <nav className="flex items-center gap-6">
          <Link href="/posts" className="text-sm font-medium hover:text-primary">Posts</Link>
          <Link href="/search" className="text-sm font-medium hover:text-primary">Search</Link>
          {user ? (
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">{user.email}</span>
              <Button variant="outline" size="sm" onClick={logout}>Sign Out</Button>
            </div>
          ) : (
            <Link href="/login">
              <Button size="sm">Sign In</Button>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
