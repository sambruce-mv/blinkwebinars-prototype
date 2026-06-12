'use client';

import { use, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button, Card, CardContent, CardHeader, CardTitle, CardDescription } from '@mindvalley-ai-advanced/ui';
import { apiClient } from '@/lib/api-client';

interface Props {
  params: Promise<{ id: string }>;
}

type Step = 'choice' | 'pick-time' | 'confirmed';

export default function SchedulePage({ params }: Props) {
  const { id: webinarId } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const viewerId = searchParams.get('viewerId') ?? '';

  const [step, setStep] = useState<Step>('choice');
  const [scheduledAt, setScheduledAt] = useState('');
  const [confirmedTime, setConfirmedTime] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  async function handleWatchNow() {
    if (!viewerId) {
      router.push(`/webinars/${webinarId}/watch`);
      return;
    }
    setIsSubmitting(true);
    setError('');
    try {
      await apiClient.viewers.schedule(webinarId, viewerId, { choice: 'WATCH_NOW' });
      router.push(`/webinars/${webinarId}/watch?viewerId=${viewerId}`);
    } catch {
      setError('Something went wrong. Please try again.');
      setIsSubmitting(false);
    }
  }

  async function handleConfirmLater() {
    if (!scheduledAt) {
      setError('Please pick a date and time.');
      return;
    }
    setIsSubmitting(true);
    setError('');
    try {
      await apiClient.viewers.schedule(webinarId, viewerId, {
        choice: 'WATCH_LATER',
        scheduledAt: new Date(scheduledAt).toISOString(),
        timezone,
      });
      setConfirmedTime(scheduledAt);
      setStep('confirmed');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  const minDateTime = new Date(Date.now() + 5 * 60 * 1000)
    .toISOString()
    .slice(0, 16);

  if (step === 'confirmed') {
    const display = new Date(confirmedTime).toLocaleString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short',
    });

    return (
      <div className="container mx-auto max-w-lg px-4 py-16 text-center">
        <div className="mb-6 text-5xl">🎉</div>
        <h1 className="mb-3 text-2xl font-bold">You&apos;re all set!</h1>
        <p className="mb-2 text-gray-600">We&apos;ll send you a reminder before the masterclass.</p>
        <p className="font-medium text-gray-900">{display}</p>
        <p className="mt-1 text-sm text-gray-400">{timezone}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-lg px-4 py-16">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight">When would you like to watch?</h1>
        <p className="mt-2 text-gray-500">Your spot is reserved. Choose a time that works for you.</p>
      </div>

      <div className="space-y-4">
        <Card>
          <CardContent className="pt-6">
            <Button
              onClick={handleWatchNow}
              disabled={isSubmitting}
              className="w-full text-base py-6"
            >
              Watch now
            </Button>
            <p className="mt-2 text-center text-xs text-gray-400">
              Start the masterclass immediately
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Watch later</CardTitle>
            <CardDescription>Pick a date and time — we&apos;ll send a reminder.</CardDescription>
          </CardHeader>
          <CardContent>
            {step === 'choice' ? (
              <Button
                variant="outline"
                onClick={() => setStep('pick-time')}
                className="w-full"
              >
                Choose a time
              </Button>
            ) : (
              <div className="space-y-3">
                <input
                  type="datetime-local"
                  value={scheduledAt}
                  min={minDateTime}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
                />
                <p className="text-xs text-gray-400">Timezone: {timezone}</p>
                <Button
                  onClick={handleConfirmLater}
                  disabled={isSubmitting || !scheduledAt}
                  className="w-full"
                >
                  {isSubmitting ? 'Saving…' : 'Confirm time'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {error && <p className="mt-4 text-center text-sm text-red-500">{error}</p>}
    </div>
  );
}
