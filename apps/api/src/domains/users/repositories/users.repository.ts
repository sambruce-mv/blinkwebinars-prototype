import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class UsersRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(
    page: number,
    limit: number,
    search?: string,
    role?: 'USER' | 'ADMIN' | 'SUPER_ADMIN',
  ) {
    const skip = (page - 1) * limit;
    const where = {
      ...(search && {
        OR: [
          { email: { contains: search, mode: 'insensitive' as const } },
          { displayName: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
      ...(role && { role }),
    };
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);
    return [users, total] as const;
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async findByFirebaseUid(firebaseUid: string) {
    return this.prisma.user.findUnique({ where: { firebaseUid } });
  }

  async findViewersByUserId(userId: string) {
    return this.prisma.viewer.findMany({
      where: { userId },
      include: {
        webinar: { select: { id: true, title: true, hostName: true } },
        _count: { select: { events: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateRole(id: string, role: 'USER' | 'ADMIN' | 'SUPER_ADMIN') {
    return this.prisma.user.update({ where: { id }, data: { role } });
  }

  async delete(id: string) {
    return this.prisma.user.delete({ where: { id } });
  }
}
