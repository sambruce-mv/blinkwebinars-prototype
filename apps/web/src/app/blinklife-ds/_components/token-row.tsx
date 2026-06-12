'use client';
import { useState } from 'react';
import { cn } from '@mindvalley-ai-advanced/ui';
import { useDsTheme } from '../_lib/theme';
import type { TokenData, TokenSection } from '../_lib/token-data';

function hasTransparency(hex: string): boolean {
  return hex.length === 9;
}

function TokenSwatch({ cssVar, value }: { cssVar: string; value?: string }) {
  const isAlpha = value ? hasTransparency(value) : false;
  return (
    <div
      className={cn(
        'w-7 h-7 rounded-md border border-[var(--border-medium)] shrink-0',
        isAlpha && 'relative overflow-hidden'
      )}
      style={
        isAlpha
          ? {
              backgroundImage:
                'repeating-conic-gradient(#ccc 0% 25%, white 0% 50%)',
              backgroundSize: '8px 8px',
            }
          : undefined
      }
    >
      {isAlpha && (
        <div
          className="absolute inset-0 rounded-md"
          style={{ background: `var(${cssVar})` }}
        />
      )}
      {!isAlpha && (
        <div
          className="w-full h-full rounded-md"
          style={{ background: `var(${cssVar})` }}
        />
      )}
    </div>
  );
}

function TokenRowItem({ token }: { token: TokenData }) {
  const { isDark } = useDsTheme();
  const [copied, setCopied] = useState(false);
  const currentValue = isDark ? token.darkValue : token.lightValue;

  function handleCopy() {
    navigator.clipboard.writeText(token.name).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    });
  }

  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-[var(--border-light)] last:border-b-0 group">
      <TokenSwatch cssVar={token.name} value={currentValue} />
      <div className="flex-1 min-w-0">
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 cursor-copy"
          title="Copy token name"
        >
          <code className="text-xs font-mono text-[var(--content-primary)] group-hover:text-[var(--content-brand-primary)] transition-colors">
            {token.name}
          </code>
          {copied && (
            <span className="text-[10px] text-[var(--content-brand-primary)] font-medium">
              copied!
            </span>
          )}
        </button>
        {token.description && (
          <p className="text-xs text-[var(--content-tertiary)] mt-0.5">{token.description}</p>
        )}
      </div>
      {currentValue && (
        <code className="text-[11px] font-mono text-[var(--content-quaternary)] shrink-0">
          {currentValue}
        </code>
      )}
    </div>
  );
}

export function TokenSectionBlock({ section }: { section: TokenSection }) {
  return (
    <div className="mb-10">
      <div className="mb-3">
        <h3 className="title-bold-10 text-[var(--content-primary)]">{section.title}</h3>
        {section.description && (
          <p className="body-xs text-[var(--content-tertiary)] mt-0.5">{section.description}</p>
        )}
      </div>
      <div className="rounded-xl border border-[var(--border-medium)] overflow-hidden bg-[var(--bg-base)] divide-y divide-[var(--border-light)] px-4">
        {section.tokens.map(token => (
          <TokenRowItem key={token.name} token={token} />
        ))}
      </div>
    </div>
  );
}
