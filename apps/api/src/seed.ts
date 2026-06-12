import { prisma } from '@mindvalley-ai-advanced/database';

async function seed() {
  const webinarCount = await prisma.webinar.count();
  if (webinarCount > 0) {
    const first = await prisma.webinar.findFirst({ select: { id: true, title: true } });
    console.log(`Database already seeded — skipping. FEATURED_WEBINAR_ID=${first?.id}`);
    return;
  }

  console.log('Seeding database...');

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@mindvalley.com' },
    update: {},
    create: {
      email: 'admin@mindvalley.com',
      displayName: 'Admin User',
      role: 'ADMIN',
      authProvider: 'EMAIL',
      firebaseUid: 'seed-admin-uid',
    },
  });

  await prisma.user.upsert({
    where: { email: 'user@mindvalley.com' },
    update: {},
    create: {
      email: 'user@mindvalley.com',
      displayName: 'Regular User',
      role: 'USER',
      authProvider: 'EMAIL',
      firebaseUid: 'seed-user-uid',
    },
  });

  await prisma.post.createMany({
    data: [
      {
        title: 'Getting Started with Mindvalley AI',
        content: 'Welcome to the Mindvalley AI Advanced platform.',
        status: 'PUBLISHED',
        authorId: adminUser.id,
      },
    ],
    skipDuplicates: true,
  });

  const webinar = await prisma.webinar.create({
    data: {
      title: 'The 6 Phases of Meditation',
      description:
        'A transformative masterclass on the six phases of meditation that will rewire your brain for peak performance, deeper fulfillment, and extraordinary life experiences.',
      hostName: 'Vishen Lakhiani',
      videoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      duration: 596,
      status: 'PUBLISHED',
      hostId: adminUser.id,
      segmentAngles: {
        growth: {
          headline: "Unlock Your Mind's Full Potential",
          promise:
            'Discover the meditation framework that helped over 10 million people achieve peak mental performance.',
        },
        peace: {
          headline: 'Find Deep Inner Peace in 20 Minutes a Day',
          promise:
            'A science-backed method to silence mental noise, reduce anxiety, and feel genuinely calm — starting tonight.',
        },
        purpose: {
          headline: 'Align Your Life with Your True Purpose',
          promise:
            'Use meditation to tap into your intuition, clarify what you really want, and take bold action toward it.',
        },
      },
    },
  });

  for (const [i, q] of [
    {
      text: 'What draws you most to meditation?',
      options: [
        { text: 'Sharpen my focus and mental performance', segmentTag: 'growth' },
        { text: 'Reduce stress and feel calmer', segmentTag: 'peace' },
        { text: 'Connect with my deeper purpose', segmentTag: 'purpose' },
      ],
    },
    {
      text: 'How would you describe your current relationship with your mind?',
      options: [
        { text: 'Racing with ideas — I want to channel it better', segmentTag: 'growth' },
        { text: 'Overwhelmed — I need quiet', segmentTag: 'peace' },
        { text: 'Searching — I want more meaning', segmentTag: 'purpose' },
      ],
    },
    {
      text: 'What would a "win" from this masterclass look like for you?',
      options: [
        { text: 'A clear system I can use every morning', segmentTag: 'growth' },
        { text: 'Sleeping better and feeling lighter', segmentTag: 'peace' },
        { text: 'A moment of real clarity about my life direction', segmentTag: 'purpose' },
      ],
    },
  ].entries()) {
    await prisma.quizQuestion.create({
      data: {
        webinarId: webinar.id,
        text: q.text,
        displayOrder: i,
        options: {
          create: q.options.map((o, j) => ({ ...o, displayOrder: j })),
        },
      },
    });
  }

  console.log(`Seed complete. Webinar ID: ${webinar.id}`);
  console.log(`Funnel: /webinars/${webinar.id}/quiz`);
}

seed()
  .catch((e) => {
    console.error('Seed error (non-fatal):', e.message);
  })
  .finally(() => prisma.$disconnect());
