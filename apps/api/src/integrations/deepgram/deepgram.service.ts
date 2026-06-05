import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  createClient,
  DeepgramClient,
  type PrerecordedSchema,
  type LiveSchema,
  type SpeakSchema,
  type UrlSource,
  type FileSource,
  type TextSource,
  type DeepgramResponse,
  type SyncPrerecordedResponse,
} from '@deepgram/sdk';
import type { ListenLiveClient } from '@deepgram/sdk';
import type { SpeakLiveClient } from '@deepgram/sdk';
import type { SpeakRestClient } from '@deepgram/sdk';

const DEFAULT_STT_MODEL = 'nova-3';
const DEFAULT_TTS_MODEL = 'aura-2-thalia-en';

@Injectable()
export class DeepgramService implements OnModuleInit {
  private readonly logger = new Logger(DeepgramService.name);
  private client: DeepgramClient | null = null;

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    const apiKey = this.configService.get<string>('deepgram.apiKey');

    if (apiKey) {
      this.client = createClient(apiKey);
      this.logger.log('Deepgram client initialized');
    } else {
      this.logger.warn(
        'Deepgram API key not configured — Deepgram features will be unavailable',
      );
    }
  }

  get isAvailable(): boolean {
    return this.client !== null;
  }

  async transcribeUrl(
    source: UrlSource,
    options?: PrerecordedSchema,
  ): Promise<DeepgramResponse<SyncPrerecordedResponse>> {
    if (!this.client) {
      throw new Error('Deepgram client is not configured');
    }

    return this.client.listen.prerecorded.transcribeUrl(source, {
      model: DEFAULT_STT_MODEL,
      smart_format: true,
      ...options,
    });
  }

  async transcribeFile(
    source: FileSource,
    options?: PrerecordedSchema,
  ): Promise<DeepgramResponse<SyncPrerecordedResponse>> {
    if (!this.client) {
      throw new Error('Deepgram client is not configured');
    }

    return this.client.listen.prerecorded.transcribeFile(source, {
      model: DEFAULT_STT_MODEL,
      smart_format: true,
      ...options,
    });
  }

  async speak(
    text: string,
    options?: SpeakSchema,
  ): Promise<SpeakRestClient> {
    if (!this.client) {
      throw new Error('Deepgram client is not configured');
    }

    const source: TextSource = { text };

    return this.client.speak.request(source, {
      model: DEFAULT_TTS_MODEL,
      ...options,
    });
  }

  listenLive(options?: LiveSchema): ListenLiveClient {
    if (!this.client) {
      throw new Error('Deepgram client is not configured');
    }

    return this.client.listen.live({
      model: DEFAULT_STT_MODEL,
      smart_format: true,
      ...options,
    });
  }

  speakLive(options?: SpeakSchema): SpeakLiveClient {
    if (!this.client) {
      throw new Error('Deepgram client is not configured');
    }

    return this.client.speak.live({
      model: DEFAULT_TTS_MODEL,
      ...options,
    });
  }
}
