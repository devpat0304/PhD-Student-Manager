# ===== Stage 1: Install dependencies =====
FROM node:20 AS deps
WORKDIR /app
# Copy only package files first for caching
COPY phdmanager_fe/package.json phdmanager_fe/yarn.lock* ./
# Install dependencies
RUN yarn install --frozen-lockfile

# ===== Stage 2: Build Next.js app =====
FROM node:20 AS builder
WORKDIR /app
# Copy dependencies from previous stage
COPY --from=deps /app/node_modules ./node_modules
# Copy source code
COPY phdmanager_fe/ ./
# Build Next.js app
RUN yarn build

# ===== Stage 3: Prepare runtime image =====
FROM node:20 AS runner
WORKDIR /app
# Copy built files and dependencies
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules

# Expose port and start app
EXPOSE 3000
CMD ["yarn", "start"]
