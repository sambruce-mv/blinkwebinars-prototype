import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { DocumentsRepository } from '../repositories/documents.repository';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class DocumentsService {
  constructor(
    private documentsRepository: DocumentsRepository,
    private prisma: PrismaService,
  ) {}

  async findAll(page: number, limit: number) {
    const [documents, total] = await this.documentsRepository.findAll(page, limit);
    return {
      documents,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const document = await this.documentsRepository.findById(id);
    if (!document) {
      throw new NotFoundException('Document not found');
    }
    return document;
  }

  async upload(file: Express.Multer.File, title: string, firebaseUid: string) {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    const user = await this.prisma.user.findUnique({
      where: { firebaseUid },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const document = await this.documentsRepository.create({
      title,
      fileName: file.originalname,
      fileUrl: `/uploads/${file.filename || file.originalname}`,
      mimeType: file.mimetype,
      uploadedById: user.id,
      status: 'PENDING',
    });

    // TODO: Trigger async processing pipeline (extract text, generate embeddings, store in Pinecone)
    // This would be done via a queue (Bull/BullMQ) in production

    return document;
  }

  async remove(id: string) {
    await this.findOne(id);
    // TODO: Also remove vectors from Pinecone
    return this.documentsRepository.delete(id);
  }
}
