FROM oven/bun:1-slim@sha256:e0ee68d16ccb9927bf02aa7dd8fd4bf3369ee6d46da04faa72b05ce8bfd135f6 AS base

WORKDIR /app

# ===== BUILD STAGE =====
FROM base AS builder

# Copy manifest files first for cache optimization
COPY package.json bun.lock ./
COPY app/frontend/package.json ./app/frontend/

# Install ALL dependencies (dev deps are needed for the build)
RUN bun install --frozen-lockfile --filter frontend

# Copy source code
COPY app/frontend ./app/frontend

# Public variables are baked in at build time
ARG NEXT_PUBLIC_API_PREFIX
ENV NEXT_PUBLIC_API_PREFIX=$NEXT_PUBLIC_API_PREFIX
ENV NEXT_TELEMETRY_DISABLED=1

# Build Next.js app (creates .next)
RUN bun run --filter frontend build

# ===== PRODUCTION STAGE =====
FROM base AS prod

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000

# Workspace root manifest and dependencies
COPY --from=builder --chown=bun:bun /app/package.json ./package.json
COPY --from=builder --chown=bun:bun /app/node_modules ./node_modules

# The built frontend (.next, public, next.config, package.json)
COPY --from=builder --chown=bun:bun /app/app/frontend ./app/frontend

WORKDIR /app/app/frontend

# Don't run as root (the bun user ships with the image)
USER bun

EXPOSE 3000

CMD ["bun", "--bun", "run", "start"]
