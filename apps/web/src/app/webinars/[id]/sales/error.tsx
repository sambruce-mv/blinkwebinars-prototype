'use client';

export default function SalesError({ error }: { error: Error }) {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-16 text-center">
      <p className="text-gray-500">{error.message || 'Something went wrong. Please try again.'}</p>
    </div>
  );
}
