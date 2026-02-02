# ---------- Builder Stage ----------
FROM node:20-alpine AS builder
WORKDIR /app

ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY


# Copy dependency definitions first (better caching)
COPY package*.json ./

# Install all dependencies
RUN npm install

# Copy source code
COPY . ./

# Build Next.js production build
RUN npm run build

# ---------- Runner Stage ----------
FROM node:20-alpine AS runner
WORKDIR /app

# Copy built assets and package.json
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./package.json

# Copy node_modules from builder
COPY --from=builder /app/node_modules ./node_modules

# Install only production dependencies
RUN npm install --production

# Expose port for Dokploy
EXPOSE 3000

# Start Next.js built-in server
CMD ["npx", "next", "start", "-p", "3000"]
