# syntax=docker.io/docker/dockerfile:1

# ---------- Base stage ----------
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat

# ---------- Dependencies stage ----------
FROM base AS deps

# Copy package files
COPY phdmanager_fe/package.json phdmanager_fe/yarn.lock* phdmanager_fe/package-lock.json* phdmanager_fe/pnpm-lock.yaml* phdmanager_fe/.npmrc* ./

# Install dependencies based on lockfile
RUN \
  if [ -f yarn.lock ]; then yarn --frozen-lockfile; \
  elif [ -f package-lock.json ]; then npm ci; \
  elif [ -f pnpm-lock.yaml ]; then corepack enable pnpm && pnpm i --frozen-lockfile; \
  else echo "Lockfile not found." && exit 1; \
  fi

# ---------- Builder stage ----------
FROM base AS builder

# Build-time env
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY

# Copy dependencies
COPY --from=deps /app/node_modules ./node_modules

# Copy app source
COPY phdmanager_fe/ .

# Build Next.js app
RUN \
  if [ -f yarn.lock ]; then yarn build; \
  elif [ -f package-lock.json ]; then npm run build; \
  elif [ -f pnpm-lock.yaml ]; then corepack enable pnpm && pnpm run build; \
  else echo "Lockfile not found." && exit 1; \
  fi

# ---------- Runner stage ----------
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Add non-root user
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy Next.js standalone output including server.js
COPY --from=builder /app/.next/standalone/ ./
# Copy static assets
COPY --from=builder /app/public ./public
# Copy .next folder (needed for app router)
COPY --from=builder /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

# Run the standalone server
CMD ["node", "server.js"]
