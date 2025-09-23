FROM node:22-alpine

# Set working directory
WORKDIR /app

# Install dependencies 
COPY package*.json ./
RUN npm install

# Copy all project files
COPY . .

# Expose Next.js default dev port
EXPOSE 3000

# Default command: run in dev mode
CMD ["npm", "run", "dev"]