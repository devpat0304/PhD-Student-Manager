FROM node:20-alpine AS builder
WORKDIR /app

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
CMD ["npm", "run", "start"]
