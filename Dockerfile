# Multi-stage build pour Raspberry Pi 4 (ARM64)

# Stage 1: Build React frontend
FROM node:20-slim AS builder
WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .
RUN npm run build

# Stage 2: Production server
FROM node:20-slim
WORKDIR /app

# better-sqlite3 needs build tools on ARM
RUN apt-get update && apt-get install -y python3 make g++ && rm -rf /var/lib/apt/lists/*

COPY package.json ./
RUN npm install --omit=dev

COPY server/ ./server/
COPY --from=builder /app/dist ./dist/

# Data volume
RUN mkdir -p /app/data
VOLUME /app/data

EXPOSE 3000

ENV NODE_ENV=production
ENV PORT=3000

CMD ["node", "server/index.js"]
