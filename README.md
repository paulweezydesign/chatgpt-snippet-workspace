# ChatGPT Snippet Workspace

A workspace-first coding environment where chats, code artifacts, execution, and saved snippets live inside a single coherent environment.

## Core loop

1. **Chat** — generate code with ChatGPT
2. **Edit** — refine in the tracked editor
3. **Run** — execute and capture results
4. **Save** — promote useful code into reusable snippets

## Tech stack

- **Next.js 16** (App Router, Turbopack)
- **Prisma 7** + SQLite (via `better-sqlite3` adapter)
- **TypeScript** + **Tailwind CSS v4**
- **Vitest** for unit tests
- **Zod v4** for API validation

## Local development

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Copy environment file:
   ```bash
   cp .env.example .env
   ```

3. Generate Prisma client:
   ```bash
   pnpm exec prisma generate
   ```

4. Run migrations:
   ```bash
   pnpm exec prisma migrate dev
   ```

5. Start the app:
   ```bash
   pnpm dev
   ```

6. Run tests:
   ```bash
   pnpm test
   ```

## Project structure

```
src/
  app/
    api/              # REST API routes
      workspaces/     # Workspace CRUD + artifacts + snapshots
      artifacts/      # Artifact details, versions, runs
      runs/           # Run completion
    workspace/        # Workspace UI (editor, chat, runs)
    snippets/         # Snippet browser
  components/
    launcher/         # Universal launcher
    workspace/        # Workspace shell, candidate blocks
  lib/
    db.ts             # Prisma client singleton
    domain/           # Domain logic
      workspaces.ts   # Workspace operations
      artifacts.ts    # Artifact/snippet CRUD
      versions.ts     # Version tracking
      runs.ts         # Run queue and completion
      snapshots.ts    # Workspace snapshots
      project-context.ts  # Project attachment
```

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/workspaces` | List workspaces |
| POST | `/api/workspaces` | Create workspace |
| GET | `/api/workspaces/:id` | Get workspace |
| GET | `/api/workspaces/:id/artifacts` | List artifacts |
| POST | `/api/workspaces/:id/artifacts` | Create artifact |
| GET | `/api/workspaces/:id/snapshots` | List snapshots |
| POST | `/api/workspaces/:id/snapshots` | Create snapshot |
| GET | `/api/artifacts/:id` | Get artifact with versions & runs |
| GET | `/api/artifacts/:id/versions` | Version history |
| POST | `/api/artifacts/:id/versions` | Apply tracked change |
| GET | `/api/artifacts/:id/runs` | List runs |
| POST | `/api/artifacts/:id/runs` | Queue run |
| POST | `/api/runs/:id/complete` | Complete a run |
