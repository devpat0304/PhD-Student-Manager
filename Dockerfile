# syntax=docker/dockerfile:1

# ---------- Base ----------
FROM node:20-alpine AS base
WORKDIR /app

# Optional OS dependencies for some Node modules
RUN apk add --no-cache libc6-compat

# ---------- Dependencies ----------
FROM base AS deps
WORKDIR /app

# Copy package.json and package-lock.json
COPY phdmanager_fe/package*.json ./

# Install only production dependencies
RUN npm ci --omit=dev

# ---------- Build ----------
FROM base AS build
WORKDIR /app

# Copy installed deps
COPY --from=deps /app/node_modules ./node_modules

# Build args for environment variables
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}

# Copy source code
COPY phdmanager_fe/ .

# Disable Turbopack to avoid CI build crashes
ENV NEXT_DISABLE_TURBOPACK=1

# Build Next.js
RUN npm run build

# ---------- Runtime ----------
FROM node:20-alpine AS runner
WORKDIR /app

# Create non-root user
RUN addgroup -S nodejs && adduser -S nextjs -G nodejs

# Copy only the production output
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public

# Fix file permissions
RUN chown -R nextjs:nodejs /app

# Switch to non-root user
USER nextjs

# Expose port (adjust if needed)
EXPOSE 3000

# Start the app
CMD ["node", "server.js"]
