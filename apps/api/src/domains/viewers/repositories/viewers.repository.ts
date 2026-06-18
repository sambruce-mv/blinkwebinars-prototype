import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { Prisma } from '@mindvalley-ai-advanced/database';

@Injectable()
export class ViewersRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.ViewerUncheckedCreateInput) {
    return this.prisma.viewer.create({ data });
  }

  async findById(id: string) {
    return this.prisma.viewer.findUnique({ where: { id } });
  }

  async findByEmailAndWebinar(email: string, webinarId: string) {
    return this.prisma.viewer.findFirst({ where: { email, webinarId } });
  }

  async updateSchedule(id: string, data: Prisma.ViewerUpdateInput) {
    return this.prisma.viewer.update({ where: { id }, data });
  }

  async findManyByWebinar(webinarId: string, page: number, limit: number) {
    const skip = (page - 1) * limit;
    const [rows, total] = await Promise.all([
      this.prisma.viewer.findMany({
        where: { webinarId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          name: true,
          segment: true,
          watchChoice: true,
          createdAt: true,
          user: { select: { role: true } },
        },
      }),
      this.prisma.viewer.count({ where: { webinarId } }),
    ]);
    const viewers = rows.map(({ user, ...v }) => ({ ...v, userRole: user?.role ?? null }));
    return [viewers, total] as const;
  }
}
