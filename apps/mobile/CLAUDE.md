# Mobile App (React Native)

## Overview
Bare React Native app at `apps/mobile/`. Uses NativeWind for styling and React Navigation.

## Rules

See root `CLAUDE.md` for global rules. Additional mobile rules:

1. **Follow existing patterns** — Screens in `src/screens/`. Navigation in `src/navigation/`. Use the same navigator structure.
2. **No shared UI package** — Mobile does not use `@mindvalley-ai-advanced/ui`. Build components locally. Only import `@mindvalley-ai-advanced/shared` for types/schemas.
3. **Styling** — Use NativeWind. Do not use `StyleSheet.create` unless NativeWind cannot express the style.
4. **Metro config** — Do not modify `metro.config.js` without user approval.
5. **Exports** — Screen components use named exports. Navigation components use named exports.
6. **Typing** — Properly type navigation props using React Navigation's typed param lists. Do not use `any` for navigation/route props.
7. **Forms** — Use `useState` for form state. Do not introduce form libraries without user approval.
8. **No database access** — Do not import from `@mindvalley-ai-advanced/database` or `@prisma/client`. All data access must go through the API.

## Commands
```bash
pnpm --filter mobile start      # Start Metro bundler
pnpm --filter mobile ios        # Run on iOS simulator
pnpm --filter mobile android    # Run on Android emulator
pnpm --filter mobile lint       # Run ESLint
pnpm --filter mobile typecheck  # Type check
```

## Structure
- `src/screens/` — LoginScreen, SignupScreen, HomeScreen, PostListScreen, PostDetailScreen, CreatePostScreen, SearchScreen
- `src/navigation/` — RootNavigator, AuthNavigator, MainNavigator
- `src/lib/` — Mobile API client
- `App.tsx` — Root component with SafeAreaProvider + NavigationContainer

## Key Patterns
- React Navigation for routing (native stack navigators)
- Depends on `@mindvalley-ai-advanced/shared` (NOT ui — mobile has own components)
- Metro config with monorepo watchFolders
- NativeWind for Tailwind-like styling on native
