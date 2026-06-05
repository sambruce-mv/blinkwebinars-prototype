import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { Prisma } from '@mindvalley-ai-advanced/database';

@Injectable()
export class PostsRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(page: number, limit: number) {
    const skip = (page - 1) * limit;
    const [posts, total] = await Promise.all([
      this.prisma.post.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          author: {
            select: { id: true, displayName: true, photoUrl: true },
          },
        },
      }),
      this.prisma.post.count(),
    ]);
    return [posts, total] as const;
  }

  async findById(id: string) {
    return this.prisma.post.findUnique({
      where: { id },
      include: {
        author: {
          select: { id: true, displayName: true, photoUrl: true },
        },
      },
    });
  }

  async create(data: Prisma.PostUncheckedCreateInput) {
    return this.prisma.post.create({
      data,
      include: {
        author: {
          select: { id: true, displayName: true, photoUrl: true },
        },
      },
    });
  }

  async update(id: string, data: Prisma.PostUpdateInput) {
    return this.prisma.post.update({
      where: { id },
      data,
      include: {
        author: {
          select: { id: true, displayName: true, photoUrl: true },
        },
      },
    });
  }

  async delete(id: string) {
    return this.prisma.post.delete({ where: { id } });
  }
}
