'use client';

import Link from 'next/link';
import { Button } from '@mindvalley-ai-advanced/ui';
import { PostList } from '@/components/posts/post-list';
import { useAuth } from '@/hooks/use-auth';

export default function PostsPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Posts</h1>
        {user && (
          <Link href="/posts/new">
            <Button>Create Post</Button>
          </Link>
        )}
      </div>
      <PostList />
    </div>
  );
}
