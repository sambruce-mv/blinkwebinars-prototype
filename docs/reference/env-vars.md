# Environment Variables Reference

## API (`apps/api/.env.local`)

| Variable | Required | Description |
|----------|----------|-------------|
| DATABASE_URL | Yes | PostgreSQL connection string (e.g., `postgresql://postgres:postgres@localhost:5432/mindvalley_ai_advanced?schema=public`) |
| REDIS_URL | No | Redis connection string (default: `redis://localhost:6379`) |
| PORT | No | API port (default: `3001`) |
| NODE_ENV | No | Environment: `development`, `staging`, or `production` |
| GCP_PROJECT_ID | Yes | Google Cloud project ID |
| GCP_SERVICE_ACCOUNT_EMAIL | No | Service account email for Identity Platform. Optional when using ADC (`gcloud auth application-default login`) |
| GCP_PRIVATE_KEY | No | Service account private key. Optional when using ADC for local dev. Required in CI/production. Must be double-quoted with literal `\n` for newlines |
| JWT_SECRET | Yes | Secret for signing access tokens (min 32 chars) |
| JWT_REFRESH_SECRET | Yes | Secret for signing refresh tokens (min 32 chars) |
| PINECONE_API_KEY | Conditional | Pinecone API key — required for document search and RAG features |
| PINECONE_INDEX | Conditional | Pinecone index name (use `mindvalley-ai-advanced`) |
| OPENAI_API_KEY | Conditional | OpenAI API key — required for generating embeddings |
| ANTHROPIC_API_KEY | Conditional | Anthropic API key — required for AI chat features |
| DEEPGRAM_API_KEY | Conditional | Deepgram API key — required for speech-to-text and text-to-speech |

## Web (`apps/web/.env.local`)

| Variable | Required | Description |
|----------|----------|-------------|
| NEXT_PUBLIC_API_URL | Yes | API base URL (default: `http://localhost:3001/api/v1`) |
| NEXT_PUBLIC_GOOGLE_CLIENT_ID | Yes | Google OAuth 2.0 Client ID for Google Sign-In |

## Admin (`apps/admin/.env.local`)

Admin uses email/password login only (no Google Sign-In).

| Variable | Required | Description |
|----------|----------|-------------|
| NEXT_PUBLIC_API_URL | Yes | API base URL (default: `http://localhost:3001/api/v1`) |

## Mobile (`apps/mobile`)

Mobile does **not** use `.env.local` files. The API URL is configured in `apps/mobile/src/lib/api-client.ts`. Auth is not yet implemented in the mobile app. See [Set Up Mobile App](../how-to/setup-mobile.md).

## When Conditional Variables Become Required

The API starts without Pinecone, OpenAI, Anthropic, and Deepgram keys, but certain features will fail at runtime:

| Feature | Required Variables | What Breaks Without Them |
|---------|-------------------|--------------------------|
| Document upload & processing | `PINECONE_API_KEY`, `PINECONE_INDEX`, `OPENAI_API_KEY` | `POST /api/v1/documents` returns 500 |
| Semantic search | `PINECONE_API_KEY`, `PINECONE_INDEX`, `OPENAI_API_KEY` | `GET /api/v1/search` returns 500 |
| AI chat features | `ANTHROPIC_API_KEY` | Anthropic-powered features unavailable |
| Speech-to-text / text-to-speech | `DEEPGRAM_API_KEY` | Deepgram-powered features unavailable |
| All other endpoints | None beyond the required set | Fully functional |

If you only work on posts, users, or auth, you do not need Pinecone, OpenAI, Anthropic, or Deepgram keys.

## Setting Up Pinecone (Free Tier)

1. Sign up at [pinecone.io](https://www.pinecone.io/) — the free Starter plan includes 1 index
2. Create an index:
   - **Name**: `mindvalley-ai-advanced`
   - **Dimensions**: `1536` (matches OpenAI `text-embedding-3-small`)
   - **Metric**: `cosine`
3. Copy your API key from the Pinecone dashboard
4. Set in `apps/api/.env.local`:
   ```
   PINECONE_API_KEY=pcsk_xxxxxxx
   PINECONE_INDEX=mindvalley-ai-advanced
   ```

## Setting Up OpenAI

1. Sign up at [platform.openai.com](https://platform.openai.com/)
2. Go to API keys and create a new secret key
3. Set in `apps/api/.env.local`:
   ```
   OPENAI_API_KEY=sk-xxxxxxx
   ```

This project uses the `text-embedding-3-small` model for generating embeddings. Cost is approximately $0.02 per 1M tokens — typical development usage costs a few cents.
