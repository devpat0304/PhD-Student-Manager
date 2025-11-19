# syntax=docker.io/docker/dockerfile:1

# ---------- Base stage ----------
FROM node:20-alpine AS base

# ---------- Dependencies stage ----------
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy package files from your Next.js app folder
COPY phdmanager_fe/package.json phdmanager_fe/yarn.lock* phdmanager_fe/package-lock.json* phdmanager_fe/pnpm-lock.yaml* phdmanager_fe/.npmrc* ./

# Install dependencies based on the lockfile
RUN \
  if [ -f yarn.lock ]; then yarn --frozen-lockfile; \
  elif [ -f package-lock.json ]; then npm ci; \
  elif [ -f pnpm-lock.yaml ]; then corepack enable pnpm && pnpm i --frozen-lockfile; \
  else echo "Lockfile not found." && exit 1; \
  fi

  
# ---------- Builder stage ----------
FROM base AS builder
WORKDIR /app

# Make build-time env available
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY

# Copy installed dependencies
COPY --from=deps /app/node_modules ./node_modules

# Copy your Next.js app source
COPY phdmanager_fe/ .

# Build the Next.js app
RUN \
  if [ -f yarn.lock ]; then yarn run build; \
  elif [ -f package-lock.json ]; then npm run build; \
  elif [ -f pnpm-lock.yaml ]; then corepack enable pnpm && pnpm run build; \
  else echo "Lockfile not found." && exit 1; \
  fi

# ---------- Runner stage ----------
FROM base AS runner
WORKDIR /app

# Default environment, Dokploy can override at runtime
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Non-root user for security
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy Next.js standalone output for smaller image
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Use non-root user
USER nextjs

# Expose the port
EXPOSE 3000

# Start the Next.js server (standalone mode)
CMD ["node", "server.js"]
