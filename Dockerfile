# ---------- Base ----------
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat

# ---------- Install Dependencies ----------
FROM base AS deps
WORKDIR /app
COPY phdmanager_fe/package*.json ./
RUN npm ci --omit=dev

# ---------- Build ----------
FROM base AS build
WORKDIR /app

# Copy installed dependencies
COPY --from=deps /app/node_modules ./node_modules

# Build args for env (used at build time for SSG)
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}

# Disable Turbopack
ENV NEXT_DISABLE_TURBOPACK=1

# Copy source code
COPY phdmanager_fe/ .

# Build Next.js
RUN npm run build

# ---------- Runtime ----------
FROM node:20-alpine AS runner
WORKDIR /app

# Use non-root user
RUN addgroup -S nodejs && adduser -S nextjs -G nodejs

# Copy standalone output
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public

# Runtime env vars (Dokploy injects these)
ENV PORT=3000
ENV NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}

# Fix file permissions
RUN chown -R nextjs:nodejs /app
USER nextjs

EXPOSE 3000

# Start Next.js server (serves all routes)
CMD ["node", "server.js"]
