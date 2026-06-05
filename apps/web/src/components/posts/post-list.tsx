'use client';

import { usePosts } from '@/hooks/use-posts';
import { PostCard } from './post-card';

export function PostList() {
  const { usePaginatedPosts } = usePosts();
  const { data, isLoading, error } = usePaginatedPosts();

  if (isLoading) return <div className="text-center py-20">Loading posts...</div>;
  if (error) return <div className="text-center py-20 text-destructive">Failed to load posts</div>;
  if (!data?.posts?.length) return <div className="text-center py-20 text-muted-foreground">No posts yet</div>;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {data.posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
