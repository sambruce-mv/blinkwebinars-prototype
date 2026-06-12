import 'dotenv/config';
import { PrismaClient, Role, AuthProvider, PostStatus, WebinarStatus } from '../src/generated/client';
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

  // --- Test webinar for funnel walkthrough ---
  const existingWebinar = await prisma.webinar.findFirst({
    where: { title: 'The 6 Phases of Meditation' },
  });

  if (!existingWebinar) {
    const webinar = await prisma.webinar.create({
      data: {
        title: 'The 6 Phases of Meditation',
        description: 'A transformative masterclass on the six phases of meditation that will rewire your brain for peak performance, deeper fulfillment, and extraordinary life experiences.',
        hostName: 'Vishen Lakhiani',
        // Public domain Big Buck Bunny — short, plays in any browser
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        duration: 596,
        status: WebinarStatus.PUBLISHED,
        hostId: adminUser.id,
        segmentAngles: {
          growth: {
            headline: 'Unlock Your Mind\'s Full Potential',
            promise: 'Discover the meditation framework that helped over 10 million people achieve peak mental performance.',
          },
          peace: {
            headline: 'Find Deep Inner Peace in 20 Minutes a Day',
            promise: 'A science-backed method to silence mental noise, reduce anxiety, and feel genuinely calm — starting tonight.',
          },
          purpose: {
            headline: 'Align Your Life with Your True Purpose',
            promise: 'Use meditation to tap into your intuition, clarify what you really want, and take bold action toward it.',
          },
        },
      },
    });

    // Quiz: 3 questions that assign growth / peace / purpose segments
    const q1 = await prisma.quizQuestion.create({
      data: {
        webinarId: webinar.id,
        text: 'What draws you most to meditation?',
        displayOrder: 0,
        options: {
          create: [
            { text: 'Sharpen my focus and mental performance', segmentTag: 'growth', displayOrder: 0 },
            { text: 'Reduce stress and feel calmer', segmentTag: 'peace', displayOrder: 1 },
            { text: 'Connect with my deeper purpose', segmentTag: 'purpose', displayOrder: 2 },
          ],
        },
      },
    });

    const q2 = await prisma.quizQuestion.create({
      data: {
        webinarId: webinar.id,
        text: 'How would you describe your current relationship with your mind?',
        displayOrder: 1,
        options: {
          create: [
            { text: 'Racing with ideas — I want to channel it better', segmentTag: 'growth', displayOrder: 0 },
            { text: 'Overwhelmed — I need quiet', segmentTag: 'peace', displayOrder: 1 },
            { text: 'Searching — I want more meaning', segmentTag: 'purpose', displayOrder: 2 },
          ],
        },
      },
    });

    await prisma.quizQuestion.create({
      data: {
        webinarId: webinar.id,
        text: 'What would a "win" from this masterclass look like for you?',
        displayOrder: 2,
        options: {
          create: [
            { text: 'A clear system I can use every morning', segmentTag: 'growth', displayOrder: 0 },
            { text: 'Sleeping better and feeling lighter', segmentTag: 'peace', displayOrder: 1 },
            { text: 'A moment of real clarity about my life direction', segmentTag: 'purpose', displayOrder: 2 },
          ],
        },
      },
    });

    console.log(`\n✅ Test webinar created!`);
    console.log(`   ID: ${webinar.id}`);
    console.log(`   Funnel URL: http://localhost:3400/webinars/${webinar.id}/quiz`);
  } else {
    console.log(`\n✅ Test webinar already exists.`);
    console.log(`   ID: ${existingWebinar.id}`);
    console.log(`   Funnel URL: http://localhost:3400/webinars/${existingWebinar.id}/quiz`);
  }

  console.log('\nSeed complete.');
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
