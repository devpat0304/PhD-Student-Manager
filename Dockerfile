# Stage 1: Install dependencies
FROM node:20-alpine AS deps
WORKDIR /app

# Install necessary Alpine packages
RUN apk add --no-cache libc6-compat

# Copy package files
COPY phdmanager_fe/package.json phdmanager_fe/yarn.lock* ./

# Install dependencies
RUN if [ -f yarn.lock ]; then yarn install --frozen-lockfile; \
    elif [ -f package-lock.json ]; then npm ci; \
    else echo "Lockfile not found." && exit 1; \
    fi

# Stage 2: Build app
FROM node:20-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY phdmanager_fe/ ./

# Force Webpack build (no Turbopack)
RUN npx next build --no-turbo

# Stage 3: Production image
FROM node:20-alpine AS runner
WORKDIR /app

# Only copy necessary files
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules

EXPOSE 3000

CMD ["npx", "next", "start"]
