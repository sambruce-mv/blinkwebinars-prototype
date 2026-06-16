import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { Prisma } from '@mindvalley-ai-advanced/database';

@Injectable()
export class WebinarsRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(page: number, limit: number) {
    const skip = (page - 1) * limit;
    const [webinars, total] = await Promise.all([
      this.prisma.webinar.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.webinar.count(),
    ]);
    return [webinars, total] as const;
  }

  async findById(id: string) {
    return this.prisma.webinar.findUnique({ where: { id } });
  }

  async findByHostId(hostId: string, page: number, limit: number) {
    const skip = (page - 1) * limit;
    const [webinars, total] = await Promise.all([
      this.prisma.webinar.findMany({
        where: { hostId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.webinar.count({ where: { hostId } }),
    ]);
    return [webinars, total] as const;
  }

  async create(data: Prisma.WebinarUncheckedCreateInput) {
    return this.prisma.webinar.create({ data });
  }

  async update(id: string, data: Prisma.WebinarUncheckedUpdateInput) {
    return this.prisma.webinar.update({ where: { id }, data });
  }

  async delete(id: string) {
    return this.prisma.webinar.delete({ where: { id } });
  }
}
