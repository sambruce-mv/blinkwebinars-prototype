'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApiClient } from '@/lib/api-client';
import type { QuizQuestionWithOptions } from '@mindvalley-ai-advanced/shared';

interface QuizBuilderProps {
  webinarId: string;
}

interface DraftOption {
  text: string;
  segmentTag: string;
}

interface DraftQuestion {
  text: string;
  options: DraftOption[];
}

const EMPTY_OPTION: DraftOption = { text: '', segmentTag: '' };
const EMPTY_QUESTION: DraftQuestion = {
  text: '',
  options: [{ ...EMPTY_OPTION }, { ...EMPTY_OPTION }],
};

function toDraft(questions: QuizQuestionWithOptions[]): DraftQuestion[] {
  return questions.map((q) => ({
    text: q.text,
    options: q.options.map((o) => ({ text: o.text, segmentTag: o.segmentTag })),
  }));
}

export function QuizBuilder({ webinarId }: QuizBuilderProps) {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['quiz', webinarId],
    queryFn: () => adminApiClient.quiz.get(webinarId),
  });

  const [draft, setDraft] = useState<DraftQuestion[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (data) {
      setDraft(data.questions.length > 0 ? toDraft(data.questions) : [{ ...EMPTY_QUESTION, options: [{ ...EMPTY_OPTION }, { ...EMPTY_OPTION }] }]);
    }
  }, [data]);

  const upsert = useMutation({
    mutationFn: () =>
      adminApiClient.quiz.upsert(webinarId, {
        questions: draft.map((q, qi) => ({
          text: q.text,
          displayOrder: qi,
          options: q.options.map((o, oi) => ({
            text: o.text,
            segmentTag: o.segmentTag,
            displayOrder: oi,
          })),
        })),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quiz', webinarId] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      setError(null);
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : 'Failed to save quiz.');
    },
  });

  function validate(): string | null {
    if (draft.length < 3) return 'Quiz must have at least 3 questions.';
    if (draft.length > 5) return 'Quiz can have at most 5 questions.';
    for (let qi = 0; qi < draft.length; qi++) {
      if (!draft[qi].text.trim()) return `Question ${qi + 1} needs text.`;
      if (draft[qi].options.length < 2) return `Question ${qi + 1} needs at least 2 options.`;
      if (draft[qi].options.length > 6) return `Question ${qi + 1} can have at most 6 options.`;
      for (let oi = 0; oi < draft[qi].options.length; oi++) {
        if (!draft[qi].options[oi].text.trim()) return `Question ${qi + 1}, option ${oi + 1} needs text.`;
        if (!draft[qi].options[oi].segmentTag.trim()) return `Question ${qi + 1}, option ${oi + 1} needs a segment tag.`;
      }
    }
    return null;
  }

  function handleSave() {
    const err = validate();
    if (err) { setError(err); return; }
    setError(null);
    upsert.mutate();
  }

  function updateQuestion(qi: number, text: string) {
    setDraft((d) => d.map((q, i) => i === qi ? { ...q, text } : q));
  }

  function updateOption(qi: number, oi: number, field: keyof DraftOption, value: string) {
    setDraft((d) =>
      d.map((q, i) =>
        i === qi
          ? { ...q, options: q.options.map((o, j) => j === oi ? { ...o, [field]: value } : o) }
          : q,
      ),
    );
  }

  function addOption(qi: number) {
    setDraft((d) =>
      d.map((q, i) => i === qi ? { ...q, options: [...q.options, { ...EMPTY_OPTION }] } : q),
    );
  }

  function removeOption(qi: number, oi: number) {
    setDraft((d) =>
      d.map((q, i) => i === qi ? { ...q, options: q.options.filter((_, j) => j !== oi) } : q),
    );
  }

  function addQuestion() {
    setDraft((d) => [...d, { text: '', options: [{ ...EMPTY_OPTION }, { ...EMPTY_OPTION }] }]);
  }

  function removeQuestion(qi: number) {
    setDraft((d) => d.filter((_, i) => i !== qi));
  }

  if (isLoading) {
    return <p className="body-sm text-content-secondary">Loading quiz…</p>;
  }

  const busy = upsert.isPending;

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <p className="body-sm text-content-tertiary">
          {draft.length}/5 questions · Each question needs 2–6 options with a segment tag.
        </p>
        <div className="flex items-center gap-3">
          {saved && <span className="body-sm text-primary">Saved</span>}
          <button
            onClick={handleSave}
            disabled={busy}
            className="rounded-sm px-4 py-2 title-8 bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {busy ? 'Saving…' : 'Save quiz'}
          </button>
        </div>
      </div>

      {error && <p className="body-sm text-destructive">{error}</p>}

      <div className="space-y-5">
        {draft.map((question, qi) => (
          <div key={qi} className="rounded-md border border-stroke-light bg-card-base p-5 space-y-4">
            <div className="flex items-start gap-3">
              <span className="title-8 text-content-quaternary mt-2.5 shrink-0">Q{qi + 1}</span>
              <input
                type="text"
                value={question.text}
                onChange={(e) => updateQuestion(qi, e.target.value)}
                placeholder="Question text"
                disabled={busy}
                className="flex-1 h-10 rounded-sm border border-stroke-light bg-background px-3 body-sm text-content-primary placeholder:text-content-quaternary focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
              />
              {draft.length > 3 && (
                <button
                  onClick={() => removeQuestion(qi)}
                  disabled={busy}
                  className="mt-1.5 body-sm text-content-quaternary hover:text-destructive transition-colors disabled:opacity-50"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="ml-7 space-y-2">
              {question.options.map((option, oi) => (
                <div key={oi} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={option.text}
                    onChange={(e) => updateOption(qi, oi, 'text', e.target.value)}
                    placeholder={`Option ${oi + 1}`}
                    disabled={busy}
                    className="flex-1 h-9 rounded-sm border border-stroke-light bg-background px-3 body-sm text-content-primary placeholder:text-content-quaternary focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
                  />
                  <input
                    type="text"
                    value={option.segmentTag}
                    onChange={(e) => updateOption(qi, oi, 'segmentTag', e.target.value)}
                    placeholder="Segment tag"
                    disabled={busy}
                    className="w-36 h-9 rounded-sm border border-stroke-light bg-background px-3 body-sm text-content-primary placeholder:text-content-quaternary focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
                  />
                  {question.options.length > 2 && (
                    <button
                      onClick={() => removeOption(qi, oi)}
                      disabled={busy}
                      className="body-sm text-content-quaternary hover:text-destructive transition-colors disabled:opacity-50"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}

              {question.options.length < 6 && (
                <button
                  onClick={() => addOption(qi)}
                  disabled={busy}
                  className="body-sm text-content-tertiary hover:text-content-secondary transition-colors disabled:opacity-50"
                >
                  + Add option
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {draft.length < 5 && (
        <button
          onClick={addQuestion}
          disabled={busy}
          className="rounded-sm px-4 py-2 title-8 border border-stroke-light text-content-secondary hover:bg-alpha-faint transition-colors disabled:opacity-50"
        >
          + Add question
        </button>
      )}
    </div>
  );
}
