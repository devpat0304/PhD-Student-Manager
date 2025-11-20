# syntax=docker.io/docker/dockerfile:1

# ---------- Base stage ----------
FROM node:20-alpine AS base

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Add non-root user
RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 nextjs

# Install OS dependencies
RUN apk add --no-cache libc6-compat

# ---------- Dependencies stage ----------
FROM base AS deps

WORKDIR /app

# Copy package files from your app
COPY phdmanager_fe/package.json phdmanager_fe/yarn.lock* phdmanager_fe/package-lock.json* ./

# Install dependencies
# Build Next.js app with Webpack (safer in Docker)
RUN if [ -f yarn.lock ]; then yarn build --webpack; \
    elif [ -f package-lock.json ]; then npm run build -- --webpack; \
    fi


# ---------- Builder stage ----------
FROM base AS builder

WORKDIR /app

# Copy installed dependencies
COPY --from=deps /app/node_modules ./node_modules

# Copy source code
COPY phdmanager_fe/ ./

# Set build-time env vars (adjust if needed)
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY

# Build Next.js app
RUN if [ -f yarn.lock ]; then yarn build; \
    elif [ -f package-lock.json ]; then npm run build; \
    fi

# ---------- Runner stage ----------
FROM base AS runner

WORKDIR /app

# Copy production build
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./package.json

# Use non-root user
USER nextjs

# Expose port
EXPOSE 3000

# Start Next.js server
CMD ["node", ".next/standalone/server.js"]
