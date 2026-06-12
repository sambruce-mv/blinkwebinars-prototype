export { PrismaClient, Prisma, ViewerEventType } from './generated/client';
export type {
  User,
  Post,
  Document,
  Webinar,
  Viewer,
  ViewerEvent,
  Role,
  AuthProvider,
  PostStatus,
  DocumentStatus,
  WebinarStatus,
} from './generated/client';
export { prisma } from './client';
export { PrismaPg } from '@prisma/adapter-pg';
