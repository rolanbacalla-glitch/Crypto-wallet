# syntax=docker/dockerfile:1

# Reproducible dependency install using bun.lock (frozen lockfile)
FROM oven/bun:1-alpine AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Production-only dependencies from the same frozen lockfile
FROM oven/bun:1-alpine AS prod-deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production

# Build the client bundle into /app/dist and type-check client + server
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Production runtime: Node 22 + Express server + static dist
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

COPY package.json ./
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server.ts ./server.ts

RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 wallet
USER wallet

EXPOSE 3000

CMD ["node_modules/.bin/tsx", "server.ts"]
