import { FeaturedWebinar } from '@/components/webinars/featured-webinar';

export default function HomePage() {
  return (
    <div className="-mx-4 -mt-8">
      {/* Hero */}
      <div className="bg-gradient-to-br from-[#00141c] via-[#001f2a] to-[#003a47] px-6 py-28">
        <div className="mx-auto max-w-2xl">
          {/* Badge */}
          <div className="mb-8 flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-white/50">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
              Free Masterclass
            </span>
          </div>

          {/* Dynamic webinar content */}
          <FeaturedWebinar />
        </div>
      </div>

      {/* Trust strip */}
      <div className="border-b bg-[#f9fafb] px-6 py-5">
        <div className="mx-auto flex max-w-2xl flex-wrap justify-center gap-x-10 gap-y-2 text-sm text-gray-500">
          <span className="flex items-center gap-1.5">
            <span className="text-teal-500">✓</span> Personalised to your goals
          </span>
          <span className="flex items-center gap-1.5">
            <span className="text-teal-500">✓</span> Watch on your schedule
          </span>
          <span className="flex items-center gap-1.5">
            <span className="text-teal-500">✓</span> No credit card required
          </span>
        </div>
      </div>
    </div>
  );
}
