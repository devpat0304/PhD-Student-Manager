# syntax=docker.io/docker/dockerfile:1

# ---------- Base stage ----------
FROM node:20-alpine AS base
WORKDIR /app

# Install system deps
RUN apk add --no-cache libc6-compat

# ---------- Dependencies stage ----------
FROM base AS deps

# Copy package files
COPY phdmanager_fe/package.json phdmanager_fe/yarn.lock* ./ 

# Install dependencies
RUN if [ -f yarn.lock ]; then yarn --frozen-lockfile; \
    elif [ -f package-lock.json ]; then npm ci; \
    else echo "Lockfile not found." && exit 1; \
    fi

# ---------- Builder stage ----------
FROM base AS builder

# Copy installed deps
COPY --from=deps /app/node_modules ./node_modules

# Copy source code
COPY phdmanager_fe/ .

# Build Next.js app
RUN if [ -f yarn.lock ]; then yarn run build; \
    elif [ -f package-lock.json ]; then npm run build; \
    else echo "Lockfile not found." && exit 1; \
    fi

# ---------- Runner stage ----------
FROM node:20-alpine AS runner
WORKDIR /app

# Set production env
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy app and dependencies
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./package.json

# Expose port
EXPOSE 3000

# Use non-root user
USER nextjs

# Start Next.js server
CMD ["npx", "next", "start", "-p", "3000"]
