import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';
import type { MessageCreateParamsNonStreaming } from '@anthropic-ai/sdk/resources/messages/messages';
import {
  CreateMessageOptions,
  CreateMessageStreamOptions,
} from './anthropic.interfaces';

@Injectable()
export class AnthropicService implements OnModuleInit {
  private readonly logger = new Logger(AnthropicService.name);
  private client: Anthropic | null = null;
  private defaultModel: string;

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    const apiKey = this.configService.get<string>('anthropic.apiKey');
    this.defaultModel = this.configService.get<string>(
      'anthropic.defaultModel',
      'claude-sonnet-4-5-20250929',
    );

    if (apiKey) {
      this.client = new Anthropic({ apiKey });
      this.logger.log('Anthropic client initialized');
    } else {
      this.logger.warn(
        'Anthropic API key not configured — Anthropic features will be unavailable',
      );
    }
  }

  get isAvailable(): boolean {
    return this.client !== null;
  }

  async createMessage(options: CreateMessageOptions): Promise<Anthropic.Message> {
    if (!this.client) {
      throw new Error('Anthropic client is not configured');
    }

    const params: MessageCreateParamsNonStreaming = {
      ...this.buildParams(options),
      stream: false,
    };

    return this.client.messages.create(params);
  }

  createMessageStream(options: CreateMessageStreamOptions) {
    if (!this.client) {
      throw new Error('Anthropic client is not configured');
    }

    return this.client.messages.stream(this.buildParams(options));
  }

  private buildParams(
    options: CreateMessageOptions | CreateMessageStreamOptions,
  ) {
    const params: Anthropic.MessageCreateParams = {
      model: options.model ?? this.defaultModel,
      max_tokens: options.maxTokens ?? 1024,
      messages: options.messages,
    };

    if (options.system !== undefined) params.system = options.system;
    if (options.temperature !== undefined) params.temperature = options.temperature;
    if (options.topP !== undefined) params.top_p = options.topP;
    if (options.stopSequences !== undefined) params.stop_sequences = options.stopSequences;
    if (options.tools !== undefined) params.tools = options.tools;
    if (options.toolChoice !== undefined) params.tool_choice = options.toolChoice;
    if (options.metadata !== undefined) params.metadata = options.metadata;

    return params;
  }
}
