import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@mindvalley-ai-advanced/ui', '@mindvalley-ai-advanced/shared'],
  output: 'standalone',
  typescript: {
    // Type checking is handled by `pnpm typecheck` via tsconfig.typecheck.json.
    // next build uses jsx: "preserve" which conflicts with React 19 + monorepo
    // cross-package type resolution, so we skip it here.
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
