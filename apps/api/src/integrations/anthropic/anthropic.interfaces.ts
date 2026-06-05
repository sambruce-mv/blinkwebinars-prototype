import Anthropic from '@anthropic-ai/sdk';

export interface CreateMessageOptions {
  messages: Anthropic.MessageParam[];
  model?: string;
  maxTokens?: number;
  system?: string;
  temperature?: number;
  topP?: number;
  stopSequences?: string[];
  tools?: Anthropic.Tool[];
  toolChoice?: Anthropic.ToolChoice;
  metadata?: Anthropic.Metadata;
}

export interface CreateMessageStreamOptions {
  messages: Anthropic.MessageParam[];
  model?: string;
  maxTokens?: number;
  system?: string;
  temperature?: number;
  topP?: number;
  stopSequences?: string[];
  tools?: Anthropic.Tool[];
  toolChoice?: Anthropic.ToolChoice;
  metadata?: Anthropic.Metadata;
}
