# Use Node.js 22 on Alpine for smaller images
FROM node:22-alpine

# Set working directory
WORKDIR /app

# Copy dependency files first (better caching)
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci

# Copy the rest of the project
COPY . .

# Expose Next.js default port
EXPOSE 3000

# Default command for dev mode
CMD ["npm", "run", "dev"]