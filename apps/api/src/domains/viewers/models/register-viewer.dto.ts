import type { RegisterViewerInput } from '@mindvalley-ai-advanced/shared';

export class RegisterViewerDto implements RegisterViewerInput {
  name!: string;
  email!: string;
  segment?: string;
  source?: string;
  campaign?: string;
}
