'use client';

import { use } from 'react';
import Link from 'next/link';
import { Button, Badge, Card, CardHeader, CardTitle, CardContent } from '@mindvalley-ai-advanced/ui';
import { usePosts } from '@/hooks/use-posts';

export default function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { usePost } = usePosts();
  const { data: post, isLoading, error } = usePost(id);

  if (isLoading) return <div className="text-center py-20">Loading...</div>;
  if (error) return <div className="text-center py-20 text-destructive">Failed to load post</div>;
  if (!post) return <div className="text-center py-20">Post not found</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link href="/posts">
        <Button variant="ghost">&larr; Back to Posts</Button>
      </Link>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{post.title}</CardTitle>
            <Badge variant={post.status === 'PUBLISHED' ? 'default' : 'secondary'}>{post.status}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            By {post.author?.displayName || 'Unknown'} &middot; {new Date(post.createdAt).toLocaleDateString()}
          </p>
        </CardHeader>
        <CardContent>
          <div className="prose max-w-none">{post.content}</div>
        </CardContent>
      </Card>
    </div>
  );
}
