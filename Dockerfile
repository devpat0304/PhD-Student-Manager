# ---------- Base image ----------
FROM node:20-alpine AS base

# Create app directory
WORKDIR /app

# Install any OS dependencies
RUN apk add --no-cache libc6-compat bash

# ---------- Install dependencies ----------
FROM base AS deps

# Copy package.json and package-lock.json
COPY phdmanager_fe/package.json ./ 
COPY phdmanager_fe/package-lock.json ./ 

# Install npm dependencies
RUN npm ci

# ---------- Build stage ----------
FROM base AS builder

# Copy node_modules from deps
COPY --from=deps /app/node_modules ./node_modules

# Copy frontend source code
COPY phdmanager_fe/ ./

# Build Next.js app
RUN npm run build

# ---------- Production image ----------
FROM base AS prod

# Set NODE_ENV to production
ENV NODE_ENV=production

# Copy built frontend and node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

# Expose default Next.js port
EXPOSE 3000

# Start the app
CMD ["npm", "start"]
