import 'dotenv/config';
import { PrismaClient, Role, AuthProvider, PostStatus } from '../src/generated/client';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding database...');

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@mindvalley.com' },
    update: {},
    create: {
      email: 'admin@mindvalley.com',
      displayName: 'Admin User',
      role: Role.ADMIN,
      authProvider: AuthProvider.EMAIL,
      firebaseUid: 'seed-admin-uid',
    },
  });

  const regularUser = await prisma.user.upsert({
    where: { email: 'user@mindvalley.com' },
    update: {},
    create: {
      email: 'user@mindvalley.com',
      displayName: 'Regular User',
      role: Role.USER,
      authProvider: AuthProvider.EMAIL,
      firebaseUid: 'seed-user-uid',
    },
  });

  await prisma.post.createMany({
    data: [
      {
        title: 'Getting Started with Mindvalley AI',
        content: 'Welcome to the Mindvalley AI Advanced platform. This is a sample post to demonstrate the CRUD functionality.',
        status: PostStatus.PUBLISHED,
        authorId: adminUser.id,
      },
      {
        title: 'Understanding RAG Pipelines',
        content: 'Retrieval-Augmented Generation (RAG) combines the power of large language models with external knowledge retrieval.',
        status: PostStatus.PUBLISHED,
        authorId: regularUser.id,
      },
      {
        title: 'Draft Post Example',
        content: 'This is a draft post that has not been published yet.',
        status: PostStatus.DRAFT,
        authorId: regularUser.id,
      },
    ],
    skipDuplicates: true,
  });

  console.log('Seed complete.');
  console.log({ adminUser: adminUser.email, regularUser: regularUser.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
