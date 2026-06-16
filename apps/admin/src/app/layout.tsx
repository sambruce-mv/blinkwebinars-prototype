import type { Metadata } from 'next';
import '@mindvalley-ai-advanced/ui/globals.css';
import { Providers } from '@/providers/providers';
import { AppShell } from '@/components/app-shell';

export const metadata: Metadata = {
  title: 'Admin - Mindvalley AI Advanced',
  description: 'Admin dashboard',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background">
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
