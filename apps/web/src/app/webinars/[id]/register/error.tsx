'use client';

export default function RegisterError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container mx-auto max-w-lg px-4 py-16 text-center">
      <h2 className="mb-2 text-xl font-semibold">Something went wrong</h2>
      <p className="mb-6 text-gray-500">{error.message}</p>
      <button
        onClick={reset}
        className="rounded bg-black px-4 py-2 text-sm text-white hover:bg-gray-800"
      >
        Try again
      </button>
    </div>
  );
}
