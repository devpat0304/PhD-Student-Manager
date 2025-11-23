FROM node:20-alpine AS build
WORKDIR /app

# Install deps
COPY phdmanager_fe/package*.json ./
RUN npm ci

# Copy source
COPY phdmanager_fe/ .

# Build
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}
RUN NEXT_DISABLE_TURBOPACK=1 npm run build

# Runtime image
FROM node:20-alpine AS runner
WORKDIR /app
RUN addgroup -S nodejs && adduser -S nextjs -G nodejs

# Copy standalone build
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public

USER nextjs
ENV PORT 3000
EXPOSE 3000

CMD ["node", "server.js"]
