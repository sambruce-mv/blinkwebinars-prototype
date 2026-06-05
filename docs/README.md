# Documentation

This documentation follows the [Diataxis](https://diataxis.fr/) framework, organized into four categories based on how you'll use it.

## Tutorials

Step-by-step lessons that guide you through completing a task for the first time.

- [Getting Started](tutorials/getting-started.md) — Set up the project and run all services locally
- [Your First CRUD Feature](tutorials/first-crud.md) — Add a new resource end-to-end (database → API → frontend)
- [Adding an API Endpoint](tutorials/adding-endpoint.md) — Add endpoints to an existing domain

## How-to Guides

Practical instructions for solving specific problems. Assumes you already know the basics.

- [Run Locally](how-to/run-locally.md) — Start services with or without Docker
- [Add a Database Migration](how-to/add-migration.md) — Create and run Prisma migrations
- [Deploy](how-to/deploy.md) — Deploy to staging and production
- [Add a UI Component](how-to/add-component.md) — Create shared components in the UI package
- [Configure Authentication](how-to/configure-auth.md) — Set up Google Identity Platform for all clients
- [Set Up Mobile App](how-to/setup-mobile.md) — iOS and Android development setup
- [E2E Testing](how-to/e2e-testing.md) — Run and write Playwright end-to-end tests

## Reference

Technical descriptions of the system. Look things up here.

- [API Endpoints](reference/api-endpoints.md) — All REST endpoints with methods, paths, and auth requirements
- [Environment Variables](reference/env-vars.md) — Required and optional env vars for each app
- [Database Schema](reference/db-schema.md) — Tables, columns, types, and constraints
- [Folder Structure](reference/folder-structure.md) — Project directory layout
- [Turbo Pipeline](reference/turbo-pipeline.md) — Task definitions and build order
- [Skills](reference/skills.md) — `/prd` and `/build` slash commands: usage, subcommands, phases, and code placement rules
- [Guardrails](reference/guardrails.md) — All rules for AI agents and contributors (consolidated from CLAUDE.md files)

## Explanation

Background and context for understanding the architecture and design decisions.

- [Architecture](explanation/architecture.md) — Monorepo structure, design principles, technology choices
- [Auth Flow](explanation/auth-flow.md) — API-mediated authentication and role-based access
- [RAG Pipeline](explanation/rag-pipeline.md) — Document upload, embedding, and semantic search
- [Conventions](explanation/conventions.md) — Code style, naming, domain structure, git workflow
- [Docker Architecture](explanation/docker-architecture.md) — Compose setup, multi-stage builds, environments
