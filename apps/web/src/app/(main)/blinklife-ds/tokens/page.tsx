'use client';
import { PageHero } from '../_components/page-hero';
import { TokenSectionBlock } from '../_components/token-row';
import { TOKEN_SECTIONS } from '../_lib/token-data';

export default function TokensPage() {
  return (
    <div>
      <PageHero
        tag="Foundations"
        title="Tokens"
        description="T2 semantic tokens — contextual color roles that adapt to light and dark mode. Toggle the theme in the top-right to see both states. Click any token name to copy it."
      />
      {TOKEN_SECTIONS.map(section => (
        <TokenSectionBlock key={section.title} section={section} />
      ))}
    </div>
  );
}
