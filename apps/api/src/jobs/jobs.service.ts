import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue, JobsOptions, Job } from 'bullmq';
import { DEFAULT_QUEUE_NAME } from './index';

@Injectable()
export class JobsService {
  private readonly logger = new Logger(JobsService.name);

  constructor(@InjectQueue(DEFAULT_QUEUE_NAME) private readonly queue: Queue) {}

  async enqueue<T>(name: string, data: T, opts?: JobsOptions): Promise<Job<T>> {
    const job = await this.queue.add(name, data, opts);
    this.logger.log(`Enqueued job "${name}" with id ${job.id}`);
    return job as Job<T>;
  }
}
