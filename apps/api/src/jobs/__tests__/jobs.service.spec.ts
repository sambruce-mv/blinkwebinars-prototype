import { Test, TestingModule } from '@nestjs/testing';
import { getQueueToken } from '@nestjs/bullmq';
import { JobsService } from '../jobs.service';
import { DEFAULT_QUEUE_NAME } from '../index';

describe('JobsService', () => {
  let service: JobsService;

  const mockQueue = {
    add: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JobsService,
        { provide: getQueueToken(DEFAULT_QUEUE_NAME), useValue: mockQueue },
      ],
    }).compile();

    service = module.get<JobsService>(JobsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('enqueue', () => {
    it('should add a job to the queue', async () => {
      const mockJob = { id: '1', name: 'test-job', data: { foo: 'bar' } };
      mockQueue.add.mockResolvedValue(mockJob);

      await service.enqueue('test-job', { foo: 'bar' });

      expect(mockQueue.add).toHaveBeenCalledWith(
        'test-job',
        { foo: 'bar' },
        undefined,
      );
    });

    it('should pass options to the queue', async () => {
      const mockJob = { id: '2', name: 'test-job', data: { key: 'value' } };
      mockQueue.add.mockResolvedValue(mockJob);

      const opts = { delay: 5000, attempts: 3 };
      await service.enqueue('test-job', { key: 'value' }, opts);

      expect(mockQueue.add).toHaveBeenCalledWith(
        'test-job',
        { key: 'value' },
        opts,
      );
    });

    it('should return the created job', async () => {
      const mockJob = { id: '3', name: 'my-job', data: { x: 1 } };
      mockQueue.add.mockResolvedValue(mockJob);

      const result = await service.enqueue('my-job', { x: 1 });

      expect(result).toBe(mockJob);
    });
  });
});
