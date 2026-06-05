# Database Schema Reference

## User
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK, auto-generated |
| email | String | Unique |
| displayName | String? | Nullable |
| photoUrl | String? | Nullable |
| role | Enum (USER, ADMIN) | Default: USER |
| authProvider | Enum (EMAIL, GOOGLE, APPLE) | Default: EMAIL |
| firebaseUid | String | Unique |
| createdAt | DateTime | Auto |
| updatedAt | DateTime | Auto |

## Post
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK, auto-generated |
| title | String | Required |
| content | String | Required |
| status | Enum (DRAFT, PUBLISHED, ARCHIVED, FLAGGED) | Default: DRAFT |
| authorId | UUID | FK -> User, cascade delete |
| createdAt | DateTime | Auto |
| updatedAt | DateTime | Auto |

## Document
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK, auto-generated |
| title | String | Required |
| fileName | String | Required |
| fileUrl | String | Required |
| mimeType | String | Required |
| status | Enum (PENDING, PROCESSING, READY, FAILED) | Default: PENDING |
| pineconeIds | String[] | Array |
| uploadedById | UUID | FK -> User, cascade delete |
| createdAt | DateTime | Auto |
| updatedAt | DateTime | Auto |
