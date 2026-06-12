'use client';

interface Props {
  error: Error;
  reset: () => void;
}

export default function ScheduleError({ error, reset }: Props) {
  return (
    <div className="container mx-auto max-w-lg px-4 py-16 text-center">
      <p className="mb-4 text-gray-500">{error.message || 'Something went wrong.'}</p>
      <button
        onClick={reset}
        className="rounded-md bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-700"
      >
        Try again
      </button>
    </div>
  );
}
