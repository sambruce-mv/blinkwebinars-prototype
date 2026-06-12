import type { UpsertQuizInput } from '@mindvalley-ai-advanced/shared';

export class UpsertQuizDto implements UpsertQuizInput {
  questions!: UpsertQuizInput['questions'];
}
