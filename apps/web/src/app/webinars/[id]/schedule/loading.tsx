export default function ScheduleLoading() {
  return (
    <div className="container mx-auto max-w-lg px-4 py-16">
      <div className="animate-pulse space-y-4">
        <div className="mx-auto h-8 w-2/3 rounded bg-gray-200" />
        <div className="mx-auto h-4 w-1/2 rounded bg-gray-200" />
        <div className="h-20 w-full rounded-lg bg-gray-200" />
        <div className="h-32 w-full rounded-lg bg-gray-200" />
      </div>
    </div>
  );
}
