# ---------- Build Stage ----------
FROM node:20-alpine AS build
WORKDIR /app

# Install dependencies
COPY phdmanager_fe/package*.json ./
RUN npm ci

# Copy source
COPY phdmanager_fe/ .

# Build-time environment variables
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}

# Disable Turbopack and build standalone
ENV NEXT_DISABLE_TURBOPACK=1
RUN npm run build

# ---------- Runtime Stage ----------
FROM node:20-alpine AS runner
WORKDIR /app

# Create non-root user
RUN addgroup -S nodejs && adduser -S nextjs -G nodejs
USER nextjs

# Copy standalone build to /app/.next/standalone
COPY --from=build /app/.next/standalone /app/.next/standalone
COPY --from=build /app/.next/static /app/.next/static
COPY --from=build /app/public /app/public

# Set working directory to standalone folder (this is critical for Dokploy)
WORKDIR /app/.next/standalone

# Expose port
ENV PORT 3000
EXPOSE 3000

# Run the standalone Next.js server
CMD ["node", "server.js"]
