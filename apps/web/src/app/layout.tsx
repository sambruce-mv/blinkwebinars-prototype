import type { Metadata } from 'next';
import '@mindvalley-ai-advanced/ui/globals.css';
import { Providers } from '@/providers/providers';

export const metadata: Metadata = {
  title: 'Mindvalley AI Advanced',
  description: 'AI-powered knowledge platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
