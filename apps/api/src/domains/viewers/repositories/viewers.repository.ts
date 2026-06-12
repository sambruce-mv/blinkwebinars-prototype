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
}
