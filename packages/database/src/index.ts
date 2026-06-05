export { PrismaClient, Prisma } from './generated/client';
export type {
  User,
  Post,
  Document,
  Role,
  AuthProvider,
  PostStatus,
  DocumentStatus,
} from './generated/client';
export { prisma } from './client';
export { PrismaPg } from '@prisma/adapter-pg';
