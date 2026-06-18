'use client';

import { use, useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Loader2 } from 'lucide-react';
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

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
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
      .record({ webinarId, eventType: 'ANSWER_SELECTED', payload: { questionId, optionId } })
      .catch(() => {});
  }

  function handlePrev() {
    if (currentIndex > 0) setCurrentIndex((prev) => prev - 1);
  }

  async function handleNext() {
    if (!data || isSubmitting) return;

    const isLastQuestion = currentIndex === data.questions.length - 1;

    if (isLastQuestion) {
      setIsSubmitting(true);
      const answers = Object.entries(selectedOptions).map(([questionId, optionId]) => ({
        questionId,
        optionId,
      }));
      try {
        const result = await submitQuiz.mutateAsync(answers);
        router.push(`/webinars/${webinarId}/register?segment=${encodeURIComponent(result.segment)}`);
      } catch {
        setIsSubmitting(false);
      }
    } else {
      setCurrentIndex((prev) => prev + 1);
    }
  }

  if (isLoading) return null;

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#e5f4f4] px-6">
        <p className="text-red-500">{error.message}</p>
      </div>
    );
  }

  if (!data || data.questions.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#e5f4f4] px-6">
        <p className="text-gray-500">This webinar does not have a quiz yet.</p>
      </div>
    );
  }

  const question = data.questions[currentIndex];
  const total = data.questions.length;
  const hasAnswer = !!selectedOptions[question.id];

  return (
    <div className="relative min-h-screen bg-[#e5f4f4]">
      {/* Progress bars — pinned to top */}
      <div className="fixed left-0 right-0 top-0 z-10 flex gap-1.5 px-6 pt-5">
        {data.questions.map((_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
              i <= currentIndex ? 'bg-[#009691]' : 'bg-[#cceae9]'
            }`}
          />
        ))}
      </div>

      {/* Vertically centered content */}
      <div className="flex min-h-screen items-center justify-center px-6 pb-16 pt-14">
        <div className="w-full max-w-lg">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#009691]">
            Question {currentIndex + 1} of {total}
          </p>

          <h2 className="mb-8 text-2xl font-bold leading-tight tracking-tight">{question.text}</h2>

          <div className="space-y-3">
            {question.options.map((option) => {
              const isSelected = selectedOptions[question.id] === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleOptionSelect(question.id, option.id)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left text-sm font-medium transition-all ${
                    isSelected
                      ? 'border-2 border-[#009691] bg-white'
                      : 'border border-transparent bg-white/80 hover:bg-white'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      isSelected ? 'border-[#009691]' : 'border-gray-300'
                    }`}
                  >
                    {isSelected && (
                      <span className="h-2.5 w-2.5 rounded-full bg-[#009691]" />
                    )}
                  </span>
                  <span>{option.text}</span>
                </button>
              );
            })}
          </div>

          {/* OK button */}
          <button
            type="button"
            onClick={handleNext}
            disabled={!hasAnswer || isSubmitting}
            className="mt-8 flex items-center gap-2 rounded-full bg-[#009691] px-10 py-3.5 text-sm font-bold text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Next
          </button>
        </div>
      </div>

      {/* Floating prev */}
      <div className="fixed bottom-6 right-6">
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-md transition-opacity disabled:opacity-30"
        >
          <ChevronLeft className="h-5 w-5 text-gray-700" />
        </button>
      </div>
    </div>
  );
}
