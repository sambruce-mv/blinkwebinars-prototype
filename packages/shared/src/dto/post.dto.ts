import type { Post, PostStatus } from '../types/post';
import type { User } from '../types/user';

export interface PostResponseDto extends Post {
  author?: Pick<User, 'id' | 'displayName' | 'photoUrl'>;
}

export interface PostListResponseDto {
  posts: PostResponseDto[];
  total: number;
  page: number;
  limit: number;
}
