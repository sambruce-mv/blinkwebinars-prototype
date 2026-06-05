# Authentication Flow

## Overview

Authentication is API-mediated via Google Identity Platform. Clients never interact with Identity Platform directly — the API proxies all auth operations and issues its own JWTs.

## Flow

1. **Client** sends credentials to the API (`POST /auth/login`, `/auth/register`, or `/auth/google`)
2. **API** validates credentials against Identity Platform's REST API
3. **API** syncs the user to PostgreSQL (creates on first auth, updates on subsequent)
4. **API** issues its own JWT access token (1h) and refresh token (7d)
5. **Client** stores tokens and sends the access token on each request via `Authorization: Bearer <token>`
6. **AuthGuard** verifies the token signature using `JWT_SECRET` and attaches the user to the request

## Auth Methods

### Email/Password

- **Register** (`POST /auth/register`): API calls Identity Platform `accounts:signUp`, creates DB user, returns API tokens
- **Login** (`POST /auth/login`): API calls Identity Platform `accounts:signInWithPassword`, syncs DB user, returns API tokens

### Google Sign-In (Web only)

- Web app uses `@react-oauth/google` to obtain a Google ID token client-side
- **Login** (`POST /auth/google`): API calls Identity Platform `accounts:signInWithIdp` with the Google token, syncs DB user, returns API tokens

### Admin Login

- Admin app uses email/password only (no Google Sign-In)
- After login, the admin `AuthProvider` calls `GET /auth/me` and verifies `role === 'ADMIN'`
- Tokens are stored separately (`admin_auth_token`, `admin_refresh_token`)

## Token Refresh

- When the access token expires (1h), the client calls `POST /auth/refresh` with the refresh token
- The API verifies the refresh token signature using `JWT_REFRESH_SECRET` and issues a new access token
- Both the web and admin API clients handle this automatically with request interceptors

## Token Verification

The `AuthGuard` calls `TokenService.verifyAccessToken(token)` to validate:
- Token signature (HS256, signed with `JWT_SECRET`)
- Token expiration
- Payload structure (`sub`, `email`, `role`)

## Role-Based Access

The `RolesGuard` checks the user's `role` field in PostgreSQL:
- `USER` — Standard access
- `ADMIN` — Full access including user management, document uploads

The `@Roles('ADMIN')` decorator marks controller methods as admin-only.
