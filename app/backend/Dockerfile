FROM oven/bun:1-slim@sha256:e0ee68d16ccb9927bf02aa7dd8fd4bf3369ee6d46da04faa72b05ce8bfd135f6 AS base

USER root
WORKDIR /app

# ===== BUILD STAGE =====
FROM base AS builder

# Install dependencies (this context is the backend package itself)
COPY package.json ./
RUN bun install

# Copy source code
COPY . .

# Build backend app & generate database client
RUN bun run db:generate
RUN bun run build


# ===== PRODUCTION STAGE =====
FROM base AS prod

# Install production dependencies only, reusing the resolved lockfile
COPY --from=builder /app/package.json ./
COPY --from=builder /app/bun.lock ./
RUN bun install --frozen-lockfile --production

# Compiled build from builder
COPY --from=builder /app/dist ./dist

EXPOSE 8000
CMD ["bun", "dist/main.js"]
