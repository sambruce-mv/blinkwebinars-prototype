import type {
  UrlSource,
  FileSource,
  TextSource,
  PrerecordedSchema,
  LiveSchema,
  SpeakSchema,
  DeepgramResponse,
  SyncPrerecordedResponse,
} from '@deepgram/sdk';

/**
 * Re-export SDK types for convenient access by consumers.
 */
export type {
  UrlSource,
  FileSource,
  TextSource,
  PrerecordedSchema,
  LiveSchema,
  SpeakSchema,
  DeepgramResponse,
  SyncPrerecordedResponse,
};

/**
 * Options for pre-recorded URL transcription.
 * Extends PrerecordedSchema — defaults applied by DeepgramService:
 * - model: 'nova-3'
 * - smart_format: true
 */
export type TranscribeUrlOptions = PrerecordedSchema;

/**
 * Options for pre-recorded file transcription.
 * Extends PrerecordedSchema — defaults applied by DeepgramService:
 * - model: 'nova-3'
 * - smart_format: true
 */
export type TranscribeFileOptions = PrerecordedSchema;

/**
 * Options for text-to-speech.
 * Extends SpeakSchema — defaults applied by DeepgramService:
 * - model: 'aura-2-thalia-en'
 */
export type SpeakOptions = SpeakSchema;
