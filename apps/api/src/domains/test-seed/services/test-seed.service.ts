import { Injectable, Logger } from '@nestjs/common';
import type { Role, PostStatus } from '@mindvalley-ai-advanced/database';
import { IdentityPlatformService } from '../../auth/services/identity-platform.service';
import { TestSeedRepository } from '../repositories/test-seed.repository';
import { SeedUserDto } from '../models/seed-user.dto';
import { SeedPostDto } from '../models/seed-post.dto';
import { CleanupDto } from '../models/cleanup.dto';

const TEST_PASSWORD = 'E2eTestPass123!';

@Injectable()
export class TestSeedService {
  private readonly logger = new Logger(TestSeedService.name);

  constructor(
    private testSeedRepository: TestSeedRepository,
    private identityPlatform: IdentityPlatformService,
  ) {}

  async seedUser(input: SeedUserDto) {
    const role = input.role ?? 'USER';
    const email = `e2e-${role.toLowerCase()}-${input.testId}@mindvalley-test.com`;
    const displayName = `E2E ${role} ${input.testId}`;

    const ipResponse = await this.identityPlatform.signUp(
      email,
      TEST_PASSWORD,
      displayName,
    );

    const user = await this.testSeedRepository.createUser({
      email,
      firebaseUid: ipResponse.localId,
      displayName,
      role: role as Role,
    });

    return {
      email,
      password: TEST_PASSWORD,
      userId: user.id,
      firebaseUid: ipResponse.localId,
    };
  }

  async seedPost(input: SeedPostDto) {
    const status = (input.status ?? 'PUBLISHED') as PostStatus;

    return this.testSeedRepository.createPost({
      title: input.title,
      content: input.content,
      authorId: input.authorId,
      status,
    });
  }

  async cleanup(input: CleanupDto) {
    const user = await this.testSeedRepository.findUserByEmailPattern(input.testId);

    if (user) {
      await this.testSeedRepository.deleteUserById(user.id);

      try {
        await this.identityPlatform.deleteUser(user.firebaseUid);
      } catch (error) {
        this.logger.warn(`Failed to delete Identity Platform user ${user.firebaseUid}: ${error}`);
      }
    }

    return { cleaned: !!user };
  }
}
