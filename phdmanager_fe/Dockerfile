# ---------- Build Stage ----------
FROM node:20-alpine AS builder
WORKDIR /app

# Build args
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY

# Copy dependency files
COPY phmanager_fe/package*.json ./
RUN npm ci

# Copy full project
COPY phmanager_fe/ .

# Build Next.js
RUN npm run build

# ---------- Runner Stage ----------
FROM node:20-alpine AS runner
WORKDIR /app

# Copy standalone server output
COPY --from=builder /app/.next/standalone ./

# Copy static assets
COPY --from=builder /app/.next/static ./public/_next/static

# Copy public directory
COPY --from=builder /app/public ./public

# Expose public port
EXPOSE 3000

# Run Next.js standalone server
CMD ["node", "server.js"]
