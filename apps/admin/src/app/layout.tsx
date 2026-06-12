import type { Metadata } from 'next';
import '@mindvalley-ai-advanced/ui/globals.css';
import { Providers } from '@/providers/providers';
import { Sidebar } from '@/components/sidebar';

export const metadata: Metadata = {
  title: 'Admin - Mindvalley AI Advanced',
  description: 'Admin dashboard',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background">
        <Providers>
          <div className="flex min-h-screen">
            <Sidebar />
            <main className="flex-1 p-8">{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
