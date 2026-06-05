# API Endpoints Reference

Base URL: `http://localhost:3001/api/v1`

## Auth
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /auth/login | No | Login with email and password |
| POST | /auth/register | No | Register new user |
| POST | /auth/google | No | Login with Google ID token |
| POST | /auth/refresh | No | Refresh access token |
| GET | /auth/me | Yes | Get current user profile |

## Users (Admin only)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /users | Admin | List all users (paginated) |
| GET | /users/:id | Admin | Get user by ID |
| DELETE | /users/:id | Admin | Delete user |

## Posts
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /posts | No | List posts (paginated) |
| GET | /posts/:id | No | Get post by ID |
| POST | /posts | Yes | Create post |
| PATCH | /posts/:id | Yes | Update post (owner/admin) |
| DELETE | /posts/:id | Yes | Delete post (owner/admin) |

## Documents (Admin only)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /documents | Admin | List documents (paginated) |
| GET | /documents/:id | Admin | Get document by ID |
| POST | /documents/upload | Admin | Upload document (multipart) |
| DELETE | /documents/:id | Admin | Delete document |

## Search
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /search | Yes | Semantic search |

## Health
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /health | No | Health check |
