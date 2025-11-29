# ---------- Build Stage ----------
FROM node:20-alpine AS builder
WORKDIR /app

# Accept build args for Supabase
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY

ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY

# Copy only dependency files first (better caching)
COPY phdmanager_fe/package*.json ./

# Install dependencies
RUN npm ci

# Copy all app files
COPY phdmanager_fe/ ./

# Build Next.js production build
RUN npm run build

# ---------- Runner Stage ----------
FROM node:20-alpine AS runner
WORKDIR /app

# Copy built output from builder
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./public/_next/static
COPY --from=builder /app/public ./public

# Expose Next.js default port
EXPOSE 3000

# Start Next.js standalone server
CMD ["node", "server.js"]
