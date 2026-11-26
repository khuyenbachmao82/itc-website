FROM node:22-slim

WORKDIR /app

# Install OpenSSL & CA certificates for Prisma and HTTPS API calls
RUN apt-get update -y && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*

# Copy package files and Prisma schema
COPY package.json package-lock.json ./
COPY prisma ./prisma

# Install dependencies and generate Prisma client
RUN npm ci
RUN npx prisma generate

# Copy application source
COPY . .

# Build Next.js production bundle
RUN npm run build

# Ensure uploads directory exists
RUN mkdir -p /app/public/uploads

EXPOSE 6789

ENV NODE_ENV=production
ENV PORT=6789
ENV HOSTNAME=0.0.0.0

CMD ["npx", "next", "start", "-p", "6789", "-H", "0.0.0.0"]
