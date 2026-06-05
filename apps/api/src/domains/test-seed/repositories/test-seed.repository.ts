import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import type { Role, PostStatus } from '@mindvalley-ai-advanced/database';

@Injectable()
export class TestSeedRepository {
  constructor(private prisma: PrismaService) {}

  async createUser(data: {
    email: string;
    firebaseUid: string;
    displayName: string;
    role: Role;
  }) {
    return this.prisma.user.create({
      data: {
        email: data.email,
        firebaseUid: data.firebaseUid,
        displayName: data.displayName,
        role: data.role,
        authProvider: 'EMAIL',
      },
    });
  }

  async createPost(data: {
    title: string;
    content: string;
    authorId: string;
    status: PostStatus;
  }) {
    return this.prisma.post.create({
      data: {
        title: data.title,
        content: data.content,
        authorId: data.authorId,
        status: data.status,
      },
      include: {
        author: {
          select: { id: true, displayName: true, photoUrl: true },
        },
      },
    });
  }

  async findUserByEmailPattern(testId: string) {
    return this.prisma.user.findFirst({
      where: {
        email: { contains: testId },
      },
    });
  }

  async deleteUserById(id: string) {
    return this.prisma.user.delete({ where: { id } });
  }
}
