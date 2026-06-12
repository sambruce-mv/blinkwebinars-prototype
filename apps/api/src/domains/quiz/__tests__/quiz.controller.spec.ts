import { Test, TestingModule } from '@nestjs/testing';
import { Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { QuizController } from '../controllers/quiz.controller';
import { QuizService } from '../services/quiz.service';
import { TokenService } from '../../auth/services/jwt.service';
import { PrismaService } from '../../../prisma/prisma.service';

describe('QuizController', () => {
  let controller: QuizController;

  const mockQuizService = {
    getQuiz: jest.fn(),
    upsertQuiz: jest.fn(),
    submitQuiz: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [QuizController],
      providers: [
        { provide: QuizService, useValue: mockQuizService },
        { provide: TokenService, useValue: { verifyAccessToken: jest.fn() } },
        { provide: ConfigService, useValue: { get: jest.fn() } },
        { provide: Reflector, useValue: new Reflector() },
        { provide: PrismaService, useValue: {} },
      ],
    }).compile();

    controller = module.get<QuizController>(QuizController);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getQuiz', () => {
    it('should delegate to service', async () => {
      const expected = { questions: [] };
      mockQuizService.getQuiz.mockResolvedValue(expected);
      const result = await controller.getQuiz('webinar-1');
      expect(result).toEqual(expected);
      expect(mockQuizService.getQuiz).toHaveBeenCalledWith('webinar-1');
    });
  });

  describe('upsertQuiz', () => {
    it('should delegate to service with webinarId, body, and user', async () => {
      const dto = { questions: [] as never[] };
      const expected = { questions: [] };
      mockQuizService.upsertQuiz.mockResolvedValue(expected);
      const result = await controller.upsertQuiz('webinar-1', dto, { uid: 'firebase-uid-1' });
      expect(result).toEqual(expected);
      expect(mockQuizService.upsertQuiz).toHaveBeenCalledWith('webinar-1', dto, 'firebase-uid-1');
    });
  });

  describe('submitQuiz', () => {
    it('should delegate to service with webinarId and body', async () => {
      const dto = { answers: [{ questionId: 'q1', optionId: 'o1' }] };
      const expected = { segment: 'growth' };
      mockQuizService.submitQuiz.mockResolvedValue(expected);
      const result = await controller.submitQuiz('webinar-1', dto);
      expect(result).toEqual(expected);
      expect(mockQuizService.submitQuiz).toHaveBeenCalledWith('webinar-1', dto);
    });
  });
});
