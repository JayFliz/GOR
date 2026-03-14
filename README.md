# Global Orientation Ritual

A Next.js 15 + PostgreSQL scaffold for capturing tactical, strategic, and structural signals, reviewing them in a signal inbox, and running a weekly orientation ritual.

## Stack
- Next.js 15 (App Router)
- React 19
- PostgreSQL
- Prisma
- Zod
- Model-agnostic AI service adapters

## Features in scaffold
- Manual signal capture
- Auto-captured signal inbox
- Weekly ritual summaries
- Pattern tracking
- Route handlers for CRUD-style flows
- Prisma schema and seed file
- Model-agnostic AI service interface
- RSS ingestion stub

## Quick start
1. Copy `.env.example` to `.env`
2. Install dependencies: `npm install`
3. Local development defaults to SQLite via `DATABASE_PROVIDER="sqlite"` and `DATABASE_URL="file:./dev.db"`
4. Generate the Prisma client: `npm run db:generate`
5. Create the schema: `npm run db:push`
6. Seed demo data: `npm run seed`
7. Start app: `npm run dev`

## Deploy on Vercel
1. Provision a PostgreSQL database. Vercel Postgres is the shortest path, but Neon, Supabase, and Railway also work.
2. In Vercel project settings, set `DATABASE_PROVIDER="postgresql"` and add `DATABASE_URL` plus any AI provider keys you plan to use.
3. Import the repo with the default Next.js framework preset.
4. Deploy. [`vercel.json`](/Users/jay/work/spikes/global-orientation-scaffold/vercel.json) runs `prisma migrate deploy` before `next build`.
5. Seed production once against the deployed database: `npx prisma db seed`

Important: the app expects the demo user from [`prisma/seed.ts`](/Users/jay/work/spikes/global-orientation-scaffold/prisma/seed.ts). If you skip seeding, the dashboard routes will throw `Demo user not found. Run seed first.`

Prisma cannot switch database providers inside one schema file, so this repo uses [`schema.sqlite.prisma`](/Users/jay/work/spikes/global-orientation-scaffold/prisma/schema.sqlite.prisma) for local dev and [`schema.prisma`](/Users/jay/work/spikes/global-orientation-scaffold/prisma/schema.prisma) for PostgreSQL deployments.

## Ingestion
- Run the ingestion endpoint with `POST /api/ingestion/rss`
- Current adapters pull real public data from arXiv, World Bank, selected OECD and IMF pages, plus configured RSS feeds
- Configure source URLs and query terms in `.env`

## Notes
This scaffold is intentionally conservative. It gives you a clean base for:
- real auth
- background jobs
- scheduled ingestion jobs
- AI prompt orchestration
- richer dashboard and visualizations
