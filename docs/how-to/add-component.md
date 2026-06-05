# How to Add a UI Component

1. **Create component** in `packages/ui/src/components/my-component.tsx`:
   ```tsx
   import * as React from 'react';
   import { cn } from '../lib/utils';

   interface MyComponentProps {
     className?: string;
     children: React.ReactNode;
   }

   export function MyComponent({ className, children }: MyComponentProps) {
     return <div className={cn('...', className)}>{children}</div>;
   }
   ```

2. **Export** from `packages/ui/src/index.ts`:
   ```tsx
   export { MyComponent } from './components/my-component';
   ```

3. **Use** in any Next.js app:
   ```tsx
   import { MyComponent } from '@mindvalley-ai-advanced/ui';
   ```
