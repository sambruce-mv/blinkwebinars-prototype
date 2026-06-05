# Conventions

## Code Style

- **Prettier** for formatting (see `.prettierrc`)
- **ESLint** for linting (shared configs in `packages/eslint-config/`)
- **TypeScript strict mode** everywhere

## Naming

- Files: `kebab-case` (e.g., `create-post.dto.ts`)
- Classes: `PascalCase` (e.g., `PostsService`)
- Interfaces/Types: `PascalCase` (e.g., `CreatePostInput`)
- Constants: `UPPER_SNAKE_CASE` (e.g., `POSTS_ROUTES`)
- Functions/variables: `camelCase`

## API Domain Structure

Each domain folder contains subfolders for separation of concerns:
```
domain/
├── domain.module.ts        NestJS module (at domain root)
├── controllers/
│   └── domain.controller.ts    REST endpoints
├── services/
│   └── domain.service.ts       Business logic
├── repositories/
│   └── domain.repository.ts    Database queries
├── routes/
│   └── domain.routes.ts        Route path constants
├── models/                     DTOs and entities
└── __tests__/                  Co-located tests
```

## Git

- Branch naming: `feature/`, `fix/`, `chore/`
- Conventional commits recommended
- PRs require review (see CODEOWNERS)
