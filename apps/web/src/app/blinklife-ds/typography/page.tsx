'use client';
import { PageHero } from '../_components/page-hero';
import { Section } from '../_components/section';

interface TypeRowProps {
  label: string;
  className: string;
  spec: string;
  sample?: string;
}

function TypeRow({ label, className, spec, sample }: TypeRowProps) {
  return (
    <div className="flex items-baseline gap-4 py-3 border-b border-[var(--border-light)] last:border-0">
      <div className="w-40 shrink-0">
        <code className="text-[11px] font-mono text-[var(--content-tertiary)]">.{label}</code>
        <p className="text-[10px] text-[var(--content-quaternary)] mt-0.5 font-mono">{spec}</p>
      </div>
      <p className={`${className} text-[var(--content-primary)] flex-1 min-w-0`}>
        {sample ?? 'The quick brown fox jumps over the lazy dog'}
      </p>
    </div>
  );
}

export default function TypographyPage() {
  return (
    <div>
      <PageHero
        tag="Foundations"
        title="Typography"
        description="The full type scale using Google Sans Flex. All classes are defined as Tailwind utilities in globals.css and respond to the current theme."
      />

      <Section title="Title Bold" description="High-emphasis display and heading styles. Weight 600.">
        <div className="rounded-xl border border-[var(--border-medium)] overflow-hidden bg-[var(--bg-base)] px-4 divide-y divide-[var(--border-light)]">
          <TypeRow label="title-bold-1" className="title-bold-1" spec="72px / 600 / -0.25px" sample="Design System" />
          <TypeRow label="title-bold-2" className="title-bold-2" spec="60px / 600 / -0.25px" sample="Design System" />
          <TypeRow label="title-bold-3" className="title-bold-3" spec="56px / 600 / -0.25px" sample="Design System" />
          <TypeRow label="title-bold-4" className="title-bold-4" spec="36px / 600 / 0px" sample="Design System" />
          <TypeRow label="title-bold-5" className="title-bold-5" spec="30px / 600 / 0px" sample="Design System" />
          <TypeRow label="title-bold-6" className="title-bold-6" spec="28px / 600 / 0px" sample="Design System" />
          <TypeRow label="title-bold-7" className="title-bold-7" spec="24px / 600 / 0px" sample="Design System" />
          <TypeRow label="title-bold-8" className="title-bold-8" spec="20px / 600 / 0.2px" sample="Design System" />
          <TypeRow label="title-bold-9" className="title-bold-9" spec="18px / 600 / 0.2px" sample="Design System" />
          <TypeRow label="title-bold-10" className="title-bold-10" spec="16px / 600 / 0.2px" sample="Design System" />
          <TypeRow label="title-bold-11" className="title-bold-11" spec="14px / 600 / 0.2px" sample="Design System" />
        </div>
      </Section>

      <Section title="Title" description="Medium-emphasis display and heading styles. Weight 500.">
        <div className="rounded-xl border border-[var(--border-medium)] overflow-hidden bg-[var(--bg-base)] px-4 divide-y divide-[var(--border-light)]">
          <TypeRow label="title-1" className="title-1" spec="60px / 500 / -0.25px" sample="Design System" />
          <TypeRow label="title-2" className="title-2" spec="48px / 500 / -0.25px" sample="Design System" />
          <TypeRow label="title-3" className="title-3" spec="40px / 500 / -0.25px" sample="Design System" />
          <TypeRow label="title-4" className="title-4" spec="32px / 500 / 0px" sample="Design System" />
          <TypeRow label="title-5" className="title-5" spec="24px / 500 / 0px" sample="Design System" />
          <TypeRow label="title-6" className="title-6" spec="20px / 500 / 0.2px" sample="Design System" />
          <TypeRow label="title-7" className="title-7" spec="16px / 500 / 0.2px" sample="Design System" />
          <TypeRow label="title-8" className="title-8" spec="14px / 500 / 0.2px" sample="Design System" />
          <TypeRow label="title-9" className="title-9" spec="12px / 500 / 0.2px" sample="Design System" />
          <TypeRow label="title-10" className="title-10" spec="10px / 500 / 0.2px" sample="Design System" />
          <TypeRow label="title-11" className="title-11" spec="8px / 500 / 0.2px" sample="Design System" />
        </div>
      </Section>

      <Section title="Body" description="Reading text styles. Weight 400 (bold variant: 700).">
        <div className="rounded-xl border border-[var(--border-medium)] overflow-hidden bg-[var(--bg-base)] px-4 divide-y divide-[var(--border-light)]">
          <TypeRow label="body-large" className="body-large" spec="20px / 400 / 0.4px" />
          <TypeRow label="body-large-bold" className="body-large-bold" spec="20px / 700 / 0.4px" />
          <TypeRow label="body-medium" className="body-medium" spec="18px / 400 / 0.4px" />
          <TypeRow label="body" className="body" spec="16px / 400 / 0.4px" />
          <TypeRow label="body-bold" className="body-bold" spec="16px / 700 / 0.4px" />
          <TypeRow label="body-small" className="body-small" spec="14px / 400 / 0.4px" />
          <TypeRow label="body-small-bold" className="body-small-bold" spec="14px / 700 / 0.4px" />
          <TypeRow label="body-xs" className="body-xs" spec="12px / 400 / 0.4px" />
          <TypeRow label="body-2xs" className="body-2xs" spec="10px / 400 / 0.4px" />
          <TypeRow label="body-3xs" className="body-3xs" spec="8px / 400 / 0.4px" />
        </div>
      </Section>

      <Section title="Utility" description="Special-purpose styles for buttons, labels, and supporting text.">
        <div className="rounded-xl border border-[var(--border-medium)] overflow-hidden bg-[var(--bg-base)] px-4 divide-y divide-[var(--border-light)]">
          <TypeRow label="button-text" className="button-text" spec="16px / 500 / 0.2px" sample="Register Now" />
          <TypeRow label="button-text-medium" className="button-text-medium" spec="14px / 500 / 0.2px" sample="Register Now" />
          <TypeRow label="button-text-small" className="button-text-small" spec="12px / 500 / 0.2px" sample="Register Now" />
          <TypeRow label="overline-text" className="overline-text" spec="14px / 500 / 0.4px / uppercase" sample="Featured Webinar" />
          <TypeRow label="caption-disclaimer" className="caption-disclaimer" spec="12px / 400 / 0.4px" sample="By signing up, you agree to our terms of service." />
          <TypeRow label="timer-text" className="timer-text" spec="44px / 400 / 0px" sample="02:34" />
          <TypeRow label="timer-text-medium" className="timer-text-medium" spec="36px / 400 / 0px" sample="02:34" />
          <TypeRow label="timer-text-small" className="timer-text-small" spec="28px / 400 / 0px" sample="02:34" />
        </div>
      </Section>
    </div>
  );
}
