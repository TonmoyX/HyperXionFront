# HyperXion — Public Website (`FrontHyp`)

Next.js 15 (App Router) · Tailwind CSS 4. Space-themed, fully data-driven public site. All content comes from the **PostgreSQL database through the backend API** (`BackendHyp`) — this app never connects to the database directly.

## Requirements

- Node.js 20+
- `BackendHyp` running (default http://localhost:4000) with its PostgreSQL database migrated and seeded

## Setup

```bash
cp .env.example .env.local
#   API_INTERNAL_URL=http://localhost:4000/api/v1
#   NEXT_PUBLIC_SITE_URL=http://localhost:3000
#   REVALIDATE_SECRET=<same value as BackendHyp/.env>
npm install
npm run dev            # http://localhost:3000
# production: npm run build && npm start
```

> Run `npm run build` while `BackendHyp` is running. Static pages (home, about, explore…) are pre-rendered from the API at build time; building with the API offline bakes in empty pages until they revalidate (up to 5 minutes).

## Pages

`/` · `/about` · `/explore` · `/solar-system` · `/celestial-bodies/:slug` · `/missions` · `/missions/:slug` · `/missions/:slug/updates` · `/missions/:slug/roadmap` · `/discoveries` · `/articles` · `/articles/:slug` · `/quiz` · `/quiz/:slug` · `/quiz/results/:attemptId` · `/contact` · `/privacy` · `/terms` · `/p/:slug` (extra CMS pages) · `sitemap.xml` · `robots.txt`

## How content updates

Pages are cached and tagged. When published content changes in the Control Center, the backend calls `POST /api/revalidate` (protected by `REVALIDATE_SECRET`) and the affected pages refresh within seconds — no rebuild or deployment.

## Scripts

`npm run dev` · `npm run build` · `npm start` · `npm run typecheck` · `npm run lint` · `npm run test:e2e` (Playwright; run `npx playwright install chromium` once, servers must be running)
# HyperXionFront
