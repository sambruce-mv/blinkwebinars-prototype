import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { Prisma } from '@mindvalley-ai-advanced/database';

@Injectable()
export class DocumentsRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(page: number, limit: number) {
    const skip = (page - 1) * limit;
    const [documents, total] = await Promise.all([
      this.prisma.document.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          uploadedBy: {
            select: { id: true, displayName: true },
          },
        },
      }),
      this.prisma.document.count(),
    ]);
    return [documents, total] as const;
  }

  async findById(id: string) {
    return this.prisma.document.findUnique({
      where: { id },
      include: {
        uploadedBy: {
          select: { id: true, displayName: true },
        },
      },
    });
  }

  async create(data: Prisma.DocumentUncheckedCreateInput) {
    return this.prisma.document.create({
      data,
      include: {
        uploadedBy: {
          select: { id: true, displayName: true },
        },
      },
    });
  }

  async updateStatus(id: string, status: string, pineconeIds?: string[]) {
    return this.prisma.document.update({
      where: { id },
      data: {
        status: status as any,
        ...(pineconeIds && { pineconeIds }),
      },
    });
  }

  async delete(id: string) {
    return this.prisma.document.delete({ where: { id } });
  }
}
