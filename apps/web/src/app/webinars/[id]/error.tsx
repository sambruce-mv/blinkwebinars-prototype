'use client';

export default function WebinarLandingError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-12 text-center">
      <h2 className="mb-2 text-xl font-semibold">Something went wrong</h2>
      <p className="mb-6 text-gray-500">We couldn&apos;t load this webinar.</p>
      <button
        onClick={reset}
        className="rounded bg-black px-4 py-2 text-sm text-white hover:bg-gray-800"
      >
        Try again
      </button>
    </div>
  );
}
