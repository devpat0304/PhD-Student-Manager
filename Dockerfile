# ---------- Base Stage ----------
FROM node:20-alpine AS base
WORKDIR /app

# Install any OS deps (optional)
RUN apk add --no-cache libc6-compat

# ---------- Dependencies Stage ----------
FROM base AS deps
COPY package*.json ./
# Install dependencies (yarn or npm)
RUN npm install

# ---------- Builder Stage ----------
FROM base AS builder
WORKDIR /app

# Copy installed node_modules from deps
COPY --from=deps /app/node_modules ./node_modules

# Accept build-time arguments
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY

# Make them available as environment variables
ENV NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}

# Copy the source code
COPY . .

# Build the app
RUN npm run build

# ---------- Runner Stage ----------
FROM node:20-alpine AS runner
WORKDIR /app

# Create a non-root user
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

# Copy built app and node_modules
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
COPY --from=deps /app/node_modules ./node_modules

# Switch to non-root user
USER nextjs

# Expose default port
EXPOSE 3000

# Command to run
CMD ["node", "server.js"]
