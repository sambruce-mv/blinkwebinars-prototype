export default function SalesLoading() {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-16">
      <div className="animate-pulse space-y-6 text-center">
        <div className="mx-auto h-8 w-2/3 rounded bg-gray-200" />
        <div className="rounded-2xl border border-gray-200 bg-white p-8">
          <div className="space-y-3">
            <div className="h-4 w-full rounded bg-gray-200" />
            <div className="h-4 w-5/6 rounded bg-gray-200" />
            <div className="h-4 w-4/6 rounded bg-gray-200" />
          </div>
          <div className="mt-8 h-14 rounded-lg bg-gray-200" />
        </div>
      </div>
    </div>
  );
}
