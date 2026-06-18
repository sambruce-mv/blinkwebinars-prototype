interface PageHeroProps {
  title: string;
  description?: string;
  tag?: string;
}

export function PageHero({ title, description, tag }: PageHeroProps) {
  return (
    <div className="mb-12 pb-8 border-b border-[var(--border-light)]">
      {tag && (
        <p className="text-xs font-semibold tracking-widest uppercase text-[var(--content-brand-primary)] mb-2">
          {tag}
        </p>
      )}
      <h1 className="title-bold-4 text-[var(--content-primary)] mb-3">{title}</h1>
      {description && (
        <p className="body-medium text-[var(--content-secondary)] max-w-2xl">{description}</p>
      )}
    </div>
  );
}
