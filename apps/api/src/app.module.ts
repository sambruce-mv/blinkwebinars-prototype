import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { JobsModule } from './jobs';
import { AnthropicModule } from './integrations/anthropic/anthropic.module';
import { DeepgramModule } from './integrations/deepgram/deepgram.module';
import { OpenaiModule } from './integrations/openai/openai.module';
import { GcsModule } from './integrations/gcs/gcs.module';
import { AuthModule } from './domains/auth/auth.module';
import { UsersModule } from './domains/users/users.module';
import { PostsModule } from './domains/posts/posts.module';
import { DocumentsModule } from './domains/documents/documents.module';
import { SearchModule } from './domains/search/search.module';
import { HealthModule } from './domains/health/health.module';
import { TestSeedModule } from './domains/test-seed/test-seed.module';
import { WebinarsModule } from './domains/webinars/webinars.module';
import { ViewerEventsModule } from './domains/viewer-events/viewer-events.module';
import { QuizModule } from './domains/quiz/quiz.module';
import { ViewersModule } from './domains/viewers/viewers.module';
import configuration from './config/configuration';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      load: [configuration],
    }),
    PrismaModule,
    JobsModule,
    AnthropicModule,
    DeepgramModule,
    OpenaiModule,
    GcsModule,
    AuthModule,
    UsersModule,
    PostsModule,
    DocumentsModule,
    SearchModule,
    HealthModule,
    WebinarsModule,
    ViewerEventsModule,
    QuizModule,
    ViewersModule,
    ...(process.env.NODE_ENV !== 'production' ? [TestSeedModule] : []),
  ],
})
export class AppModule {}
