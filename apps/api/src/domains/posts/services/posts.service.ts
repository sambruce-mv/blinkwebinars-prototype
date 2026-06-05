import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PostsRepository } from '../repositories/posts.repository';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreatePostDto } from '../models/create-post.dto';
import { UpdatePostDto } from '../models/update-post.dto';

@Injectable()
export class PostsService {
  constructor(
    private postsRepository: PostsRepository,
    private prisma: PrismaService,
  ) {}

  async findAll(page: number, limit: number) {
    const [posts, total] = await this.postsRepository.findAll(page, limit);
    return {
      posts,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const post = await this.postsRepository.findById(id);
    if (!post) {
      throw new NotFoundException('Post not found');
    }
    return post;
  }

  async create(createPostDto: CreatePostDto, firebaseUid: string) {
    const user = await this.prisma.user.findUnique({
      where: { firebaseUid },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.postsRepository.create({
      ...createPostDto,
      authorId: user.id,
    });
  }

  async update(id: string, updatePostDto: UpdatePostDto, firebaseUid: string) {
    const post = await this.findOne(id);
    const user = await this.prisma.user.findUnique({
      where: { firebaseUid },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (post.authorId !== user.id && user.role !== 'ADMIN') {
      throw new ForbiddenException('You can only edit your own posts');
    }

    return this.postsRepository.update(id, {
      ...(updatePostDto.title && { title: updatePostDto.title }),
      ...(updatePostDto.content && { content: updatePostDto.content }),
      ...(updatePostDto.status && { status: updatePostDto.status as any }),
    });
  }

  async remove(id: string, firebaseUid: string) {
    const post = await this.findOne(id);
    const user = await this.prisma.user.findUnique({
      where: { firebaseUid },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (post.authorId !== user.id && user.role !== 'ADMIN') {
      throw new ForbiddenException('You can only delete your own posts');
    }

    return this.postsRepository.delete(id);
  }
}
