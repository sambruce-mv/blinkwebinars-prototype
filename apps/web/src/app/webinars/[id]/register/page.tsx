'use client';

import { use, useState, useEffect, useRef, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useWebinarQuiz } from '@/hooks/use-webinar-quiz';
import { apiClient } from '@/lib/api-client';

interface Props {
  params: Promise<{ id: string }>;
}

type Step = 'form' | 'slots' | 'confirmed';

function generateSlots(): Date[] {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  const result: Date[] = [];

  const tonight = new Date(y, m, d, 20, 0, 0);
  if (tonight.getTime() - now.getTime() > 60 * 60 * 1000) {
    result.push(tonight);
  }

  result.push(new Date(y, m, d + 1, 7, 30, 0));
  result.push(new Date(y, m, d + 2, 10, 0, 0));

  return result.slice(0, 3);
}

function formatSlot(date: Date): string {
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrowMidnight = new Date(todayMidnight.getTime() + 86400000);
  const slotMidnight = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const time = date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

  if (slotMidnight.getTime() === todayMidnight.getTime()) return `Tonight, ${time}`;
  if (slotMidnight.getTime() === tomorrowMidnight.getTime()) return `Tomorrow, ${time}`;
  return `${date.toLocaleDateString(undefined, { weekday: 'long' })}, ${time}`;
}

const INPUT_CLASS =
  'w-full rounded-2xl border border-gray-200 bg-white px-4 py-3.5 text-sm outline-none transition-colors focus:border-[#009691] focus:ring-2 focus:ring-[#009691]/20';

export default function RegisterPage({ params }: Props) {
  const { id: webinarId } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();

  const segment = searchParams.get('segment') ?? undefined;
  const source = searchParams.get('utm_source') ?? searchParams.get('source') ?? undefined;
  const campaign = searchParams.get('utm_campaign') ?? searchParams.get('campaign') ?? undefined;

  const { useLandingPage, useRegisterViewer } = useWebinarQuiz();
  const { data: landingData } = useLandingPage(webinarId, segment);
  const registerViewer = useRegisterViewer(webinarId);

  const [step, setStep] = useState<Step>('form');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [formError, setFormError] = useState('');
  const [viewerId, setViewerId] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<Date | null>(null);
  const [confirmedSlot, setConfirmedSlot] = useState<Date | null>(null);
  const [pendingChoice, setPendingChoice] = useState<'now' | 'later' | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  const hasTrackedPageView = useRef(false);
  const hasTrackedFormFocus = useRef(false);
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const slots = useMemo(() => generateSlots(), []);

  useEffect(() => {
    if (!hasTrackedPageView.current) {
      hasTrackedPageView.current = true;
      apiClient.viewerEvents
        .record({
          webinarId,
          eventType: 'PAGE_VIEW',
          payload: { segment: segment ?? null, source: source ?? null },
        })
        .catch(() => {});
    }
  }, [webinarId, segment, source]);

  function handleFirstFocus() {
    if (!hasTrackedFormFocus.current) {
      hasTrackedFormFocus.current = true;
      apiClient.viewerEvents
        .record({ webinarId, eventType: 'FORM_FOCUS', payload: {} })
        .catch(() => {});
    }
  }

  async function handleWatch(choice: 'now' | 'later') {
    setFormError('');
    if (!name.trim()) { setFormError('Please enter your name.'); return; }
    if (!email.trim()) { setFormError('Please enter your email address.'); return; }

    setPendingChoice(choice);
    try {
      const result = await registerViewer.mutateAsync({
        name: name.trim(),
        email: email.trim(),
        segment,
        source,
        campaign,
      });
      const id = result.viewer.id;
      setViewerId(id);

      if (choice === 'now') {
        await apiClient.viewers.schedule(webinarId, id, { choice: 'WATCH_NOW' });
        router.push(`/webinars/${webinarId}/watch?viewerId=${id}`);
      } else {
        setStep('slots');
        setPendingChoice(null);
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setPendingChoice(null);
    }
  }

  async function handleConfirmSlot() {
    if (!selectedSlot || !viewerId) return;
    setIsConfirming(true);
    setFormError('');
    try {
      await apiClient.viewers.schedule(webinarId, viewerId, {
        choice: 'WATCH_LATER',
        scheduledAt: selectedSlot.toISOString(),
        timezone,
      });
      setConfirmedSlot(selectedSlot);
      setStep('confirmed');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setIsConfirming(false);
    }
  }

  const landing = landingData?.landing;
  const webinar = landingData?.webinar;

  if (step === 'confirmed' && confirmedSlot) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#e5f4f4] px-6">
        <div className="w-full max-w-lg text-center">
          <div className="mb-6 text-5xl">🎉</div>
          <h2 className="mb-3 text-2xl font-bold">You&apos;re all set!</h2>
          <p className="mb-2 text-gray-600">We&apos;ll remind you twice so you don&apos;t miss it.</p>
          <p className="font-semibold text-gray-900">{formatSlot(confirmedSlot)}</p>
          <p className="mt-1 text-sm text-gray-400">{timezone}</p>
        </div>
      </div>
    );
  }

  if (step === 'slots') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#e5f4f4] px-6">
        <div className="w-full max-w-lg">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#009691]">
            You chose: Watch later
          </p>
          <h2 className="mb-2 text-2xl font-bold leading-tight tracking-tight">
            When should we hold your seat?
          </h2>
          <p className="mb-8 text-sm text-gray-500">
            We will remind you twice, so you do not miss it.
          </p>

          <div className="space-y-3">
            {slots.map((slot, i) => {
              const isSelected = selectedSlot?.getTime() === slot.getTime();
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  className={`flex w-full items-center justify-between rounded-2xl px-4 py-3.5 text-sm font-medium transition-all ${
                    isSelected
                      ? 'border-2 border-[#009691] bg-white'
                      : 'border border-transparent bg-white/80 hover:bg-white'
                  }`}
                >
                  <span>{formatSlot(slot)}</span>
                  <span
                    className={`ml-4 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      isSelected ? 'border-[#009691]' : 'border-gray-300'
                    }`}
                  >
                    {isSelected && <span className="h-2.5 w-2.5 rounded-full bg-[#009691]" />}
                  </span>
                </button>
              );
            })}
          </div>

          {formError && <p className="mt-4 text-sm text-red-500">{formError}</p>}

          <button
            type="button"
            onClick={handleConfirmSlot}
            disabled={!selectedSlot || isConfirming}
            className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#009691] py-4 text-sm font-bold text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isConfirming && <Loader2 className="h-4 w-4 animate-spin" />}
            Confirm my seat
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#e5f4f4] px-6">
      <div className="w-full max-w-lg">
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#009691]">
          Free Masterclass
        </p>

        <h2 className="mb-2 text-2xl font-bold leading-tight tracking-tight">
          {landing?.headline ?? webinar?.title ?? 'Reserve Your Spot'}
        </h2>

        {(landing?.promise || webinar?.hostName) && (
          <p className="mb-8 text-sm text-gray-500">
            {landing?.promise ?? `Hosted by ${webinar?.hostName}`}
          </p>
        )}

        <div className="space-y-3">
          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onFocus={handleFirstFocus}
            className={INPUT_CLASS}
          />
          <input
            type="email"
            placeholder="Your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onFocus={handleFirstFocus}
            className={INPUT_CLASS}
          />
        </div>

        {formError && <p className="mt-3 text-sm text-red-500">{formError}</p>}

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={() => handleWatch('now')}
            disabled={pendingChoice !== null}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#009691] py-3.5 text-sm font-bold text-white transition-opacity disabled:opacity-60"
          >
            {pendingChoice === 'now' && <Loader2 className="h-4 w-4 animate-spin" />}
            Watch now
          </button>
          <button
            type="button"
            onClick={() => handleWatch('later')}
            disabled={pendingChoice !== null}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-gray-200 bg-white py-3.5 text-sm font-bold text-gray-800 transition-colors hover:border-gray-400 disabled:opacity-60"
          >
            {pendingChoice === 'later' && <Loader2 className="h-4 w-4 animate-spin" />}
            Watch later
          </button>
        </div>

        <p className="mt-4 text-center text-xs text-gray-400">No spam. Unsubscribe at any time.</p>
      </div>
    </div>
  );
}
