export default function WatchLoading() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-10">
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-2/3 rounded bg-gray-200" />
        <div className="h-4 w-1/3 rounded bg-gray-200" />
        <div className="aspect-video w-full rounded-lg bg-gray-200" />
      </div>
    </div>
  );
}
