# How to Configure Authentication

This guide walks you through setting up Google Identity Platform for the API, Web, and Admin apps. You will create a Google Cloud project, enable Identity Platform, create credentials, and configure each app with the correct environment variables.

## Step 1: Create a Google Cloud Project

1. Go to the [Google Cloud Console](https://console.cloud.google.com)
2. Click **Select a project** > **New Project**
3. Enter a project name (e.g., `mindvalley-ai-advanced`) and click **Create**
4. Select the newly created project

## Step 2: Enable Identity Platform

1. In the Cloud Console, go to **APIs & Services > Library**
2. Search for **Identity Toolkit API** and click **Enable**
3. Go to **Identity Platform** in the sidebar (or search for it)
4. Click **Get Started** if prompted
5. Under **Providers**, enable **Email/Password**:
   - Click **Add a provider**
   - Select **Email/Password**
   - Toggle **Enabled** on
   - Click **Save**
6. Enable **Google** sign-in:
   - Click **Add a provider**
   - Select **Google**
   - Toggle **Enabled** on
   - Select a support email
   - Click **Save**

## Step 3: Configure Service Account Credentials (for API)

The API uses a service account to call all Identity Platform REST endpoints (sign-up, sign-in, user lookup, deletion). There are two ways to provide credentials:

### Option A: Application Default Credentials (recommended for local dev)

Run once — no key files needed:

```bash
gcloud auth application-default login
```

This stores credentials in `~/.config/gcloud/application_default_credentials.json` and the API picks them up automatically via `GoogleAuth`.

Set only the project ID in `apps/api/.env.local`:

```
GCP_PROJECT_ID=mv-dev-ai-identity
```

`GCP_SERVICE_ACCOUNT_EMAIL` and `GCP_PRIVATE_KEY` can be omitted.

### Option B: Explicit service account key (CI / production)

1. Go to **IAM & Admin > Service Accounts**
2. Click on the service account (e.g., `firebase-adminsdk-fbsvc@mv-dev-ai-identity.iam.gserviceaccount.com`)
3. Go to the **Keys** tab > **Add Key** > **Create new key**
4. Select **JSON** and click **Create**
5. Map these fields to environment variables:

   | JSON Field | Environment Variable |
   |------------|---------------------|
   | `project_id` | `GCP_PROJECT_ID` |
   | `client_email` | `GCP_SERVICE_ACCOUNT_EMAIL` |
   | `private_key` | `GCP_PRIVATE_KEY` |

Set them in `apps/api/.env.local`:

```
GCP_PROJECT_ID=mv-dev-ai-identity
GCP_SERVICE_ACCOUNT_EMAIL=firebase-adminsdk-fbsvc@mv-dev-ai-identity.iam.gserviceaccount.com
GCP_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBg...<full key>...\n-----END PRIVATE KEY-----\n"
```

> **Important**: The `GCP_PRIVATE_KEY` value must be wrapped in double quotes. The `\n` sequences in the key must remain as literal `\n` characters (not actual newlines). Paste the value as-is from the downloaded JSON.

## Step 4: Set JWT Secrets (for API)

The API issues its own JWTs (not Identity Platform tokens). You need two secrets — one for access tokens (1h expiry) and one for refresh tokens (7d expiry).

The setup script and `.env.local.example` include shared dev secrets that work out of the box. **No action needed for local development.**

For production, generate random secrets and set them in your environment:

```bash
openssl rand -base64 32   # → JWT_SECRET
openssl rand -base64 32   # → JWT_REFRESH_SECRET
```

## Step 5: Create an OAuth Client ID (for Web)

The Web app uses Google Sign-In via `@react-oauth/google`, which requires an OAuth 2.0 Client ID.

1. Go to **APIs & Services > Credentials**
2. Click **Create Credentials** > **OAuth client ID**
3. If prompted, configure the **OAuth consent screen** first:
   - Choose **External** (or **Internal** for a Google Workspace org)
   - Fill in the required fields (app name, support email)
   - Add `http://localhost:3000` to **Authorized domains** for local development
   - Click **Save and Continue** through the remaining steps
4. Back in **Create OAuth client ID**:
   - Application type: **Web application**
   - Name: `mindvalley-web` (any name)
   - Authorized JavaScript origins: `http://localhost:3000`
   - Click **Create**
5. Copy the **Client ID**

Set it in `apps/web/.env.local`:

```
NEXT_PUBLIC_GOOGLE_CLIENT_ID=123456789-abcdefg.apps.googleusercontent.com
```

> **Note**: The Admin app uses email/password login only and does not need this variable.

## Summary of Environment Variables

| App | Variable | Source |
|-----|----------|--------|
| API | `GCP_PROJECT_ID` | Service account JSON `project_id` |
| API | `GCP_SERVICE_ACCOUNT_EMAIL` | Service account JSON `client_email` (optional with ADC) |
| API | `GCP_PRIVATE_KEY` | Service account JSON `private_key` (optional with ADC) |
| API | `JWT_SECRET` | Self-generated (Step 4) |
| API | `JWT_REFRESH_SECRET` | Self-generated (Step 4) |
| Web | `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | APIs & Services > Credentials > OAuth Client ID |
| Admin | *(none)* | Admin uses email/password only |

## Verification

After configuring all credentials:

1. Start the API:
   ```bash
   pnpm --filter api dev
   ```
2. Check the health endpoint (no auth required):
   ```bash
   curl http://localhost:3001/api/v1/health
   # Expected: {"data":{"status":"ok",...}}
   ```
3. Confirm protected endpoints require auth:
   ```bash
   curl http://localhost:3001/api/v1/users/me
   # Expected: 401 Unauthorized
   ```

If you get a 500 error instead of 401, check that:
- `GCP_PROJECT_ID` matches the project you created
- You have run `gcloud auth application-default login`, or `GCP_SERVICE_ACCOUNT_EMAIL` and `GCP_PRIVATE_KEY` are set
- If using explicit credentials, `GCP_PRIVATE_KEY` is double-quoted with `\n` newlines intact
- `JWT_SECRET` and `JWT_REFRESH_SECRET` are set (any random 32+ character strings)

## How Auth Works

The API acts as a proxy to Identity Platform. Clients never interact with Identity Platform directly:

1. **Client** sends credentials (email/password or Google ID token) to the API
2. **API** validates credentials against Identity Platform's REST API
3. **API** syncs the user to PostgreSQL and issues its own JWT access + refresh tokens
4. **Client** stores the API-issued tokens and sends the access token on each request via `Authorization: Bearer <token>`
5. **AuthGuard** verifies the token using the API's `JWT_SECRET`

For a deeper explanation, see [Auth Flow](../explanation/auth-flow.md).
