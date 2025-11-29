# ---------- Build Stage ----------
FROM node:20-alpine AS builder
WORKDIR /app

# Accept build args
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY

# Copy dependency definitions
COPY package*.json ./
RUN npm ci

# Copy app source
COPY . .

# Build Next.js production build
RUN npm run build

# ---------- Runner Stage ----------
FROM node:20-alpine AS runner
WORKDIR /app

# Copy built standalone output
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/public ./public

# Expose port
EXPOSE 3000

# Run standalone server
CMD ["node", "server.js"]
