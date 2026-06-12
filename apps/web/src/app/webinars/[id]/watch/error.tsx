'use client';

interface Props {
  error: Error;
  reset: () => void;
}

export default function WatchError({ error, reset }: Props) {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-10 text-center">
      <p className="mb-4 text-gray-500">{error.message || 'Something went wrong loading the video.'}</p>
      <button
        onClick={reset}
        className="rounded-md bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-700"
      >
        Try again
      </button>
    </div>
  );
}
