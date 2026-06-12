export default function QuizLoading() {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-12">
      <div className="animate-pulse space-y-6">
        <div className="h-8 w-1/2 rounded bg-gray-200" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-lg border p-6">
              <div className="mb-4 h-5 w-3/4 rounded bg-gray-200" />
              <div className="space-y-2">
                {[1, 2].map((j) => (
                  <div key={j} className="h-10 rounded bg-gray-100" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
