# ---------- Base ----------
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat

# ---------- Install Dependencies ----------
FROM base AS deps
WORKDIR /app
COPY phdmanager_fe/package*.json ./
RUN npm ci

# ---------- Build ----------
FROM base AS build
WORKDIR /app

# Copy installed deps
COPY --from=deps /app/node_modules ./node_modules

# Build args for env (required for static generation)
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}

# Disable Turbopack
ENV NEXT_DISABLE_TURBOPACK=1

# Copy source
COPY phdmanager_fe/ .

# Build Next.js (force Webpack)
RUN NEXT_DISABLE_TURBOPACK=1 npm run build

# ---------- Runtime ----------
FROM node:20-alpine AS runner
WORKDIR /app

# Use non-root for security
RUN addgroup -S nodejs && adduser -S nextjs -G nodejs

# Copy standalone output only
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public

# Fix file permissions
RUN chown -R nextjs:nodejs /app

USER nextjs

ENV PORT 3000
EXPOSE 3000
CMD ["npx", "next", "start", "-p", "3000", "-H", "0.0.0.0"]

