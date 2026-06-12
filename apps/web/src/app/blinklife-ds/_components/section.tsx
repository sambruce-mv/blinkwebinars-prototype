import type { ReactNode } from 'react';

interface SectionProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function Section({ title, description, children, className }: SectionProps) {
  return (
    <section className={`mb-14 ${className ?? ''}`}>
      <div className="mb-5">
        <h2 className="title-bold-9 text-[var(--content-primary)]">{title}</h2>
        {description && (
          <p className="body-small text-[var(--content-secondary)] mt-1 max-w-xl">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}
