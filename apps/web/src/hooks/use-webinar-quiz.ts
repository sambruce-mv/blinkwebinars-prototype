'use client';

import { useQuery, useMutation } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export function useWebinarQuiz() {
  const useQuiz = (webinarId: string) =>
    useQuery({
      queryKey: ['quiz', webinarId],
      queryFn: () => apiClient.quiz.get(webinarId),
      enabled: !!webinarId,
    });

  const useSubmitQuiz = (webinarId: string) =>
    useMutation({
      mutationFn: (answers: { questionId: string; optionId: string }[]) =>
        apiClient.quiz.submit(webinarId, answers),
    });

  const useRegisterViewer = (webinarId: string) =>
    useMutation({
      mutationFn: (data: {
        name: string;
        email: string;
        segment?: string;
        source?: string;
        campaign?: string;
      }) => apiClient.viewers.register(webinarId, data),
    });

  const useLandingPage = (webinarId: string, segment?: string) =>
    useQuery({
      queryKey: ['landing', webinarId, segment],
      queryFn: () => apiClient.webinars.getLanding(webinarId, segment),
      enabled: !!webinarId,
    });

  const useStreamUrl = (webinarId: string, viewerId?: string) =>
    useQuery({
      queryKey: ['stream-url', webinarId, viewerId],
      queryFn: () => apiClient.webinars.getStreamUrl(webinarId, viewerId),
      enabled: !!webinarId,
      staleTime: 50 * 60 * 1000,
    });

  const useScheduleViewer = (webinarId: string, viewerId: string) =>
    useMutation({
      mutationFn: (data: {
        choice: 'WATCH_NOW' | 'WATCH_LATER';
        scheduledAt?: string;
        timezone?: string;
      }) => apiClient.viewers.schedule(webinarId, viewerId, data),
    });

  return { useQuiz, useSubmitQuiz, useRegisterViewer, useLandingPage, useStreamUrl, useScheduleViewer };
}
