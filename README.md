# Nest Wallet

A dual-theme multi-chain **Vault Simulator** and **Crypto Investor Hub** built for research, portfolio discipline, and pre-sign transaction risk walkthroughs.

> **Simulation Notice:** All wallet balances, transactions, token approvals, staking positions, charts, and account toggles run locally in browser `localStorage` for demonstration and research. No real private keys, live signing, or on-chain broadcasts are performed.

## Tech Stack
- **Frontend:** React 18, TypeScript 5.6, Vite 5, Tailwind CSS 3, Framer Motion, Lucide React
- **QR Generation:** `qrcode` (ISO/IEC 18004 scannable EIP-681 payment URIs)
- **Backend Proxy:** Express 5 (`tsx server.ts`) with `@google/genai` server-side proxy at `POST /api/explain-risk`
- **Tooling:** ESLint 9 flat config, strict TypeScript (`tsconfig.json` + `tsconfig.server.json`), Vitest, Docker (`oven/bun:1-alpine` + `node:22-alpine`)

## Environment Variables
Copy `.env.example` to `.env` and configure only what you need:

| Variable | Required | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | Optional | Server-side API key powering `POST /api/explain-risk` (never exposed to browser) |
| `GEMINI_MODEL` | Optional | Override default model alias (`gemini-4-hydrogen`) |
| `EXPLAIN_RISK_RATE_LIMIT` | Optional | Per-IP requests per minute limit for `/api/explain-risk` (default `15`) |
| `ALLOWED_ORIGINS` | Optional | Comma-separated extra origins allowed to call `/api/explain-risk` |

## Local Development
```bash
bun install
bun run dev
```
Server listens on `http://localhost:3000`.

## Scripts
- `npm run dev` — Run Express + Vite dev server via `tsx server.ts`
- `npm run build` — Type-check client (`tsconfig.json`) and server (`tsconfig.server.json`), then build production assets to `/dist`
- `npm start` — Run production Express server via `tsx server.ts`
- `npm run lint` — ESLint 9 flat config (`--max-warnings 0`)
- `npm test` — Run unit tests via Vitest

## Docker / Coolify Deployment
The `Dockerfile` uses frozen `bun.lock` dependency stages (`oven/bun:1-alpine`) and a non-root `node:22-alpine` runtime serving `/dist` and `/api/*` on port `3000`:

```bash
docker build -t nest-wallet .
docker run -p 3000:3000 -e GEMINI_API_KEY=your_key_here nest-wallet
```
