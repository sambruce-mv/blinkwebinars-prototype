export default function RegisterLoading() {
  return (
    <div className="container mx-auto max-w-lg px-4 py-16">
      <div className="animate-pulse space-y-6">
        <div className="h-10 w-3/4 rounded bg-gray-200" />
        <div className="h-5 w-full rounded bg-gray-200" />
        <div className="h-5 w-5/6 rounded bg-gray-200" />
        <div className="space-y-3 pt-4">
          <div className="h-10 rounded bg-gray-100" />
          <div className="h-10 rounded bg-gray-100" />
          <div className="h-12 rounded bg-gray-200" />
        </div>
      </div>
    </div>
  );
}
