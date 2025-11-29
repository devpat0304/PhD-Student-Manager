FROM node:20-alpine AS builder
WORKDIR /app

# Accept build args
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY

# Make them available to the build
ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY

# Copy dependency definitions
COPY package*.json ./
RUN npm ci

# Copy all files
COPY . .

# Build Next.js production build
RUN npm run build

# Production image
FROM node:20-alpine AS runner
WORKDIR /app

# Copy built output + production dependencies
COPY --from=builder /app ./
RUN npm prune --production   # optional optimization

# Expose port
EXPOSE 3000

# Start Next.js in production mode
CMD ["node", ".next/standalone/server.js"]
