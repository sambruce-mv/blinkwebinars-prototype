import type OpenAI from 'openai';

/**
 * Options for embedding requests. All fields are optional —
 * defaults are applied by OpenaiService.
 */
export interface EmbeddingOptions {
  /** Model override (default: text-embedding-3-small) */
  model?: string;
  /** Output dimensions override */
  dimensions?: number;
}

/**
 * Re-export SDK types for convenient access by consumers.
 */
export type Embedding = OpenAI.Embeddings.Embedding;
export type EmbeddingCreateParams = OpenAI.Embeddings.EmbeddingCreateParams;
