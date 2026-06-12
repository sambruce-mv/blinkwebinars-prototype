'use client';

import { use, useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@mindvalley-ai-advanced/ui';
import { useWebinarQuiz } from '@/hooks/use-webinar-quiz';
import { apiClient } from '@/lib/api-client';

interface Props {
  params: Promise<{ id: string }>;
}

export default function QuizPage({ params }: Props) {
  const { id: webinarId } = use(params);
  const router = useRouter();
  const { useQuiz, useSubmitQuiz } = useWebinarQuiz();
  const { data, isLoading, error } = useQuiz(webinarId);
  const submitQuiz = useSubmitQuiz(webinarId);

  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const hasTrackedStart = useRef(false);

  useEffect(() => {
    if (data && !hasTrackedStart.current) {
      hasTrackedStart.current = true;
      apiClient.viewerEvents
        .record({ webinarId, eventType: 'QUIZ_START', payload: {} })
        .catch(() => {});
    }
  }, [data, webinarId]);

  function handleOptionSelect(questionId: string, optionId: string) {
    setSelectedOptions((prev) => ({ ...prev, [questionId]: optionId }));
    apiClient.viewerEvents
      .record({
        webinarId,
        eventType: 'ANSWER_SELECTED',
        payload: { questionId, optionId },
      })
      .catch(() => {});
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError('');

    if (!data) return;

    const unanswered = data.questions.filter((q) => !selectedOptions[q.id]);
    if (unanswered.length > 0) {
      setSubmitError('Please answer all questions before continuing.');
      return;
    }

    const answers = Object.entries(selectedOptions).map(([questionId, optionId]) => ({
      questionId,
      optionId,
    }));

    try {
      const result = await submitQuiz.mutateAsync(answers);
      router.push(`/webinars/${webinarId}/register?segment=${encodeURIComponent(result.segment)}`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to submit quiz. Please try again.');
    }
  }

  if (isLoading) return null;

  if (error) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-12 text-center">
        <p className="text-red-500">{error.message}</p>
      </div>
    );
  }

  if (!data || data.questions.length === 0) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-12 text-center">
        <p className="text-gray-500">This webinar does not have a quiz yet.</p>
      </div>
    );
  }

  const allAnswered = data.questions.every((q) => selectedOptions[q.id]);

  return (
    <div className="container mx-auto max-w-2xl px-4 py-12">
      <h1 className="mb-2 text-3xl font-bold tracking-tight">Quick Quiz</h1>
      <p className="mb-8 text-gray-500">
        Answer a few questions so we can personalise your experience.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {data.questions.map((question, idx) => (
          <Card key={question.id}>
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                {idx + 1}. {question.text}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {question.options.map((option) => {
                const isSelected = selectedOptions[question.id] === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleOptionSelect(question.id, option.id)}
                    className={`w-full rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                      isSelected
                        ? 'border-black bg-black text-white'
                        : 'border-gray-200 bg-white hover:border-gray-400'
                    }`}
                  >
                    {option.text}
                  </button>
                );
              })}
            </CardContent>
          </Card>
        ))}

        {submitError && (
          <p className="text-sm text-red-500">{submitError}</p>
        )}

        <Button
          type="submit"
          disabled={!allAnswered || submitQuiz.isPending}
          className="w-full"
        >
          {submitQuiz.isPending ? 'Submitting…' : 'Continue'}
        </Button>
      </form>
    </div>
  );
}
