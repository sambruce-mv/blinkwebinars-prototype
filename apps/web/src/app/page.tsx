import Link from 'next/link';
import { Button } from '@mindvalley-ai-advanced/ui';

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center py-20 space-y-8">
      <h1 className="text-4xl font-bold tracking-tight">Mindvalley AI Advanced</h1>
      <p className="text-xl text-muted-foreground max-w-2xl text-center">
        An AI-powered knowledge platform with document management, semantic search, and more.
      </p>
      <div className="flex gap-4">
        <Link href="/posts">
          <Button size="lg">Browse Posts</Button>
        </Link>
        <Link href="/search">
          <Button variant="outline" size="lg">Search Documents</Button>
        </Link>
      </div>
    </div>
  );
}
