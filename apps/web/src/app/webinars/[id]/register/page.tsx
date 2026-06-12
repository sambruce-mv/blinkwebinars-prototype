'use client';

import { use, useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Input,
} from '@mindvalley-ai-advanced/ui';
import { useWebinarQuiz } from '@/hooks/use-webinar-quiz';
import { apiClient } from '@/lib/api-client';

interface Props {
  params: Promise<{ id: string }>;
}

export default function RegisterPage({ params }: Props) {
  const { id: webinarId } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();

  const segment = searchParams.get('segment') ?? undefined;
  const source = searchParams.get('utm_source') ?? searchParams.get('source') ?? undefined;
  const campaign = searchParams.get('utm_campaign') ?? searchParams.get('campaign') ?? undefined;

  const { useLandingPage, useRegisterViewer } = useWebinarQuiz();
  const { data: landingData, isLoading } = useLandingPage(webinarId, segment);
  const registerViewer = useRegisterViewer(webinarId);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [formError, setFormError] = useState('');
  const hasTrackedPageView = useRef(false);
  const hasTrackedFormFocus = useRef(false);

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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');

    if (!name.trim()) {
      setFormError('Please enter your name.');
      return;
    }
    if (!email.trim()) {
      setFormError('Please enter your email address.');
      return;
    }

    try {
      const result = await registerViewer.mutateAsync({
        name: name.trim(),
        email: email.trim(),
        segment,
        source,
        campaign,
      });
      router.push(`/webinars/${webinarId}/schedule?viewerId=${result.viewer.id}`);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Registration failed. Please try again.',
      );
    }
  }

  const landing = landingData?.landing;
  const webinar = landingData?.webinar;

  return (
    <div className="container mx-auto max-w-lg px-4 py-16">
      {isLoading ? (
        <div className="animate-pulse space-y-4">
          <div className="h-10 w-3/4 rounded bg-gray-200" />
          <div className="h-5 w-full rounded bg-gray-200" />
        </div>
      ) : (
        <div className="mb-10">
          <h1 className="mb-3 text-4xl font-bold tracking-tight leading-tight">
            {landing?.headline ?? webinar?.title ?? 'Reserve Your Spot'}
          </h1>
          {landing?.promise && (
            <p className="text-lg text-gray-600">{landing.promise}</p>
          )}
          {webinar && !landing?.promise && (
            <p className="text-lg text-gray-600">
              Hosted by {webinar.hostName}
            </p>
          )}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Get instant access</CardTitle>
          <CardDescription>Free — no credit card required.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="mb-1 block text-sm font-medium">
                Your name
              </label>
              <Input
                id="name"
                type="text"
                placeholder="Jane Smith"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onFocus={handleFirstFocus}
                required
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium">
                Email address
              </label>
              <Input
                id="email"
                type="email"
                placeholder="jane@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={handleFirstFocus}
                required
              />
            </div>

            {formError && (
              <p className="text-sm text-red-500">{formError}</p>
            )}

            <Button
              type="submit"
              disabled={registerViewer.isPending}
              className="w-full"
            >
              {registerViewer.isPending ? 'Reserving your spot…' : 'Watch now — it\'s free'}
            </Button>

            <p className="text-center text-xs text-gray-400">
              No spam. Unsubscribe at any time.
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
