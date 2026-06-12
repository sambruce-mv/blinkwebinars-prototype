import type { SubmitQuizInput } from '@mindvalley-ai-advanced/shared';

export class SubmitQuizDto implements SubmitQuizInput {
  answers!: SubmitQuizInput['answers'];
}
