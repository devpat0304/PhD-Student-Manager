# ---------- Base Stage ----------
    # Use official Node.js 20 Alpine image as the base
FROM node:20-alpine AS base
WORKDIR /app

# Optional OS dependencies
RUN apk add --no-cache libc6-compat

# ---------- Dependencies Stage ----------
FROM base AS deps
WORKDIR /app

# Copy only package files from the frontend
COPY phdmanager_fe/package.json ./package.json
COPY phdmanager_fe/package-lock.json ./package-lock.json

# Install only production dependencies (optional: add --production if you don't need dev deps)
RUN npm install

# ---------- Builder Stage ----------
FROM base AS builder
WORKDIR /app

# Copy node_modules from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Build-time arguments for Supabase
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY

# Make them available as environment variables
ENV NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}

# Copy frontend source code
COPY phdmanager_fe/ .

# Build the Next.js app
RUN npm run build

# ---------- Runner Stage ----------
FROM node:20-alpine AS runner
WORKDIR /app

# Non-root user for security
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

# Copy built standalone app and static files
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

# Switch to non-root user
USER nextjs

# Expose the port
EXPOSE 3000

# Run the app
CMD ["node", "server.js"]
