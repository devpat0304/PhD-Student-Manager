# ===== Stage 1: Install dependencies =====
FROM node:20-alpine AS deps

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apk add --no-cache libc6-compat

# Copy package.json and lock files
COPY phdmanager_fe/package.json phdmanager_fe/yarn.lock* phdmanager_fe/package-lock.json* ./

# Install dependencies
RUN if [ -f yarn.lock ]; then yarn --frozen-lockfile; \
    elif [ -f package-lock.json ]; then npm ci; \
    else echo "Lockfile not found." && exit 1; \
    fi

# ===== Stage 2: Build app =====
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependencies from previous stage
COPY --from=deps /app/node_modules ./node_modules

# Copy app source code
COPY phdmanager_fe/ ./

# Build Next.js app using Webpack (safer for Docker/Alpine)
RUN if [ -f yarn.lock ]; then yarn build --webpack; \
    elif [ -f package-lock.json ]; then npm run build -- --webpack; \
    fi

# ===== Stage 3: Production image =====
FROM node:20-alpine AS runner

WORKDIR /app

# Install runtime dependencies
RUN apk add --no-cache libc6-compat

# Copy built files and node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules

# Expose the port Next.js will run on
EXPOSE 3000

# Start the app
CMD ["node_modules/.bin/next", "start"]
