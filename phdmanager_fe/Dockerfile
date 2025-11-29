# ---------- Build Stage ----------
FROM node:20-alpine AS builder
WORKDIR /app

# Accept build args
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY

ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY

# Copy dependency files
COPY package*.json ./
RUN npm ci

# Copy all files **inside phmanager_fe context**
COPY . .      # <-- change from COPY phmanager_fe/ ./

# Build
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

EXPOSE 3000

CMD ["node", "server.js"]
