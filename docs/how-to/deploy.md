# How to Deploy

## Staging

Push to the `develop` branch to trigger staging deployment:
```bash
git push origin develop
```

## Production

Push to the `main` branch to trigger production deployment:
```bash
git push origin main
```

## Manual Docker Deployment

```bash
# Build images
cd docker
docker compose -f docker-compose.yml -f docker-compose.production.yml build

# Deploy
docker compose -f docker-compose.yml -f docker-compose.production.yml up -d
```

## Database Migrations in Production

```bash
pnpm --filter @mindvalley-ai-advanced/database db:migrate:deploy
```
