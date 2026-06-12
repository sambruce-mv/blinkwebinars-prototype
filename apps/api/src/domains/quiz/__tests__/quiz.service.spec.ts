import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { QuizService } from '../services/quiz.service';
import { QuizRepository } from '../repositories/quiz.repository';
import { ViewerEventsService } from '../../viewer-events/services/viewer-events.service';
import { PrismaService } from '../../../prisma/prisma.service';

describe('QuizService', () => {
  let service: QuizService;

  const mockWebinar = {
    id: 'webinar-1',
    title: 'Test Webinar',
    hostId: 'user-1',
  };

  const mockUser = {
    id: 'user-1',
    role: 'USER',
    firebaseUid: 'firebase-uid-1',
  };

  const mockQuestion = {
    id: 'question-1',
    webinarId: 'webinar-1',
    text: 'What is your goal?',
    displayOrder: 0,
    options: [
      { id: 'option-1', questionId: 'question-1', text: 'Growth', segmentTag: 'growth', displayOrder: 0 },
      { id: 'option-2', questionId: 'question-1', text: 'Wealth', segmentTag: 'wealth', displayOrder: 1 },
    ],
  };

  const mockQuizRepository = {
    findByWebinarId: jest.fn(),
    replaceAll: jest.fn(),
  };

  const mockViewerEventsService = {
    record: jest.fn(),
  };

  const mockPrismaService = {
    webinar: { findUnique: jest.fn() },
    user: { findUnique: jest.fn() },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QuizService,
        { provide: QuizRepository, useValue: mockQuizRepository },
        { provide: ViewerEventsService, useValue: mockViewerEventsService },
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<QuizService>(QuizService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getQuiz', () => {
    it('should throw NotFoundException when webinar not found', async () => {
      mockPrismaService.webinar.findUnique.mockResolvedValue(null);
      await expect(service.getQuiz('nonexistent')).rejects.toThrow(NotFoundException);
    });

    it('should return quiz questions for a webinar', async () => {
      mockPrismaService.webinar.findUnique.mockResolvedValue(mockWebinar);
      mockQuizRepository.findByWebinarId.mockResolvedValue([mockQuestion]);
      const result = await service.getQuiz('webinar-1');
      expect(result).toEqual({ questions: [mockQuestion] });
    });

    it('should return empty questions when no quiz is configured', async () => {
      mockPrismaService.webinar.findUnique.mockResolvedValue(mockWebinar);
      mockQuizRepository.findByWebinarId.mockResolvedValue([]);
      const result = await service.getQuiz('webinar-1');
      expect(result).toEqual({ questions: [] });
    });
  });

  describe('upsertQuiz', () => {
    const input = {
      questions: [
        { text: 'Q1', displayOrder: 0, options: [{ text: 'A', segmentTag: 'growth', displayOrder: 0 }, { text: 'B', segmentTag: 'wealth', displayOrder: 1 }] },
        { text: 'Q2', displayOrder: 1, options: [{ text: 'A', segmentTag: 'growth', displayOrder: 0 }, { text: 'B', segmentTag: 'health', displayOrder: 1 }] },
        { text: 'Q3', displayOrder: 2, options: [{ text: 'A', segmentTag: 'growth', displayOrder: 0 }, { text: 'B', segmentTag: 'wealth', displayOrder: 1 }] },
      ],
    };

    it('should throw NotFoundException when webinar not found', async () => {
      mockPrismaService.webinar.findUnique.mockResolvedValue(null);
      await expect(service.upsertQuiz('nonexistent', input, 'uid')).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when user is not the host or admin', async () => {
      mockPrismaService.webinar.findUnique.mockResolvedValue(mockWebinar);
      mockPrismaService.user.findUnique.mockResolvedValue({ id: 'other-user', role: 'USER' });
      await expect(service.upsertQuiz('webinar-1', input, 'other-uid')).rejects.toThrow(ForbiddenException);
    });

    it('should replace quiz questions for the host', async () => {
      mockPrismaService.webinar.findUnique.mockResolvedValue(mockWebinar);
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockQuizRepository.replaceAll.mockResolvedValue([mockQuestion]);
      const result = await service.upsertQuiz('webinar-1', input, 'firebase-uid-1');
      expect(result).toEqual({ questions: [mockQuestion] });
      expect(mockQuizRepository.replaceAll).toHaveBeenCalledWith('webinar-1', input.questions);
    });
  });

  describe('submitQuiz', () => {
    const mockQuestions = [
      {
        id: 'q1',
        webinarId: 'webinar-1',
        text: 'Q1',
        displayOrder: 0,
        options: [
          { id: 'o1', questionId: 'q1', segmentTag: 'growth', displayOrder: 0 },
          { id: 'o2', questionId: 'q1', segmentTag: 'wealth', displayOrder: 1 },
        ],
      },
      {
        id: 'q2',
        webinarId: 'webinar-1',
        text: 'Q2',
        displayOrder: 1,
        options: [
          { id: 'o3', questionId: 'q2', segmentTag: 'growth', displayOrder: 0 },
          { id: 'o4', questionId: 'q2', segmentTag: 'health', displayOrder: 1 },
        ],
      },
      {
        id: 'q3',
        webinarId: 'webinar-1',
        text: 'Q3',
        displayOrder: 2,
        options: [
          { id: 'o5', questionId: 'q3', segmentTag: 'growth', displayOrder: 0 },
          { id: 'o6', questionId: 'q3', segmentTag: 'wealth', displayOrder: 1 },
        ],
      },
    ];

    it('should throw NotFoundException when webinar not found', async () => {
      mockPrismaService.webinar.findUnique.mockResolvedValue(null);
      await expect(
        service.submitQuiz('nonexistent', { answers: [{ questionId: 'q1', optionId: 'o1' }] }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when no quiz exists', async () => {
      mockPrismaService.webinar.findUnique.mockResolvedValue(mockWebinar);
      mockQuizRepository.findByWebinarId.mockResolvedValue([]);
      await expect(
        service.submitQuiz('webinar-1', { answers: [{ questionId: 'q1', optionId: 'o1' }] }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException for invalid optionId', async () => {
      mockPrismaService.webinar.findUnique.mockResolvedValue(mockWebinar);
      mockQuizRepository.findByWebinarId.mockResolvedValue(mockQuestions);
      await expect(
        service.submitQuiz('webinar-1', { answers: [{ questionId: 'q1', optionId: 'invalid-id' }] }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when option does not belong to the question', async () => {
      mockPrismaService.webinar.findUnique.mockResolvedValue(mockWebinar);
      mockQuizRepository.findByWebinarId.mockResolvedValue(mockQuestions);
      mockViewerEventsService.record.mockResolvedValue({});
      await expect(
        service.submitQuiz('webinar-1', { answers: [{ questionId: 'q1', optionId: 'o3' }] }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should assign most-common segment and fire events', async () => {
      mockPrismaService.webinar.findUnique.mockResolvedValue(mockWebinar);
      mockQuizRepository.findByWebinarId.mockResolvedValue(mockQuestions);
      mockViewerEventsService.record.mockResolvedValue({});

      const result = await service.submitQuiz('webinar-1', {
        answers: [
          { questionId: 'q1', optionId: 'o1' }, // growth
          { questionId: 'q2', optionId: 'o3' }, // growth
          { questionId: 'q3', optionId: 'o6' }, // wealth
        ],
      });

      expect(result).toEqual({ segment: 'growth' });
      expect(mockViewerEventsService.record).toHaveBeenCalledTimes(2);
    });

    it('should break ties by lowest displayOrder of first option', async () => {
      mockPrismaService.webinar.findUnique.mockResolvedValue(mockWebinar);
      mockQuizRepository.findByWebinarId.mockResolvedValue(mockQuestions);
      mockViewerEventsService.record.mockResolvedValue({});

      // growth displayOrder=0, wealth displayOrder=1 — tie broken by growth
      const result = await service.submitQuiz('webinar-1', {
        answers: [
          { questionId: 'q1', optionId: 'o1' }, // growth (displayOrder 0)
          { questionId: 'q2', optionId: 'o4' }, // health
          { questionId: 'q3', optionId: 'o6' }, // wealth (displayOrder 1)
        ],
      });

      // growth=1 (order 0), health=1 (order 1), wealth=1 (order 1) → growth wins by order
      expect(result).toEqual({ segment: 'growth' });
    });
  });
});
