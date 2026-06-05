# Your First CRUD Feature

This tutorial walks through adding a new CRUD resource to the API.

## Overview

We'll create a "Comments" feature end-to-end:
1. Database model
2. Shared types and schemas
3. API domain (controller, service, repository)
4. Frontend integration

## Step 1: Add Database Model

Edit `packages/database/prisma/schema.prisma`:

```prisma
model Comment {
  id        String   @id @default(uuid())
  content   String
  postId    String
  authorId  String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  post   Post @relation(fields: [postId], references: [id], onDelete: Cascade)
  author User @relation(fields: [authorId], references: [id], onDelete: Cascade)

  @@index([postId])
  @@map("comments")
}
```

Run migration:
```bash
pnpm --filter @mindvalley-ai-advanced/database db:migrate
```

## Step 2: Add Shared Types

Add types in `packages/shared/src/types/comment.ts` and Zod schemas in `packages/shared/src/schemas/comment.schema.ts`.

## Step 3: Create API Domain

Create `apps/api/src/domains/comments/` with the following structure:

```
comments/
├── comments.module.ts
├── controllers/
│   └── comments.controller.ts
├── services/
│   └── comments.service.ts
├── repositories/
│   └── comments.repository.ts
├── routes/
│   └── comments.routes.ts
├── models/
│   └── create-comment.dto.ts
└── __tests__/
    ├── comments.controller.spec.ts
    └── comments.service.spec.ts
```

Import the module in `apps/api/src/app.module.ts`.

## Step 4: Add Frontend

Use the API client to create hooks and components for displaying and creating comments.
