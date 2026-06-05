import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent, Badge } from '@mindvalley-ai-advanced/ui';
import type { PostResponseDto } from '@mindvalley-ai-advanced/shared';

interface PostCardProps {
  post: PostResponseDto;
}

export function PostCard({ post }: PostCardProps) {
  return (
    <Link href={`/posts/${post.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{post.title}</CardTitle>
            <Badge variant={post.status === 'PUBLISHED' ? 'default' : 'secondary'}>{post.status}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            By {post.author?.displayName || 'Unknown'} &middot; {new Date(post.createdAt).toLocaleDateString()}
          </p>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground line-clamp-2">{post.content}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
