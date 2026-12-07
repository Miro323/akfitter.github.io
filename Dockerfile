# Etap 1: budowanie statycznego bundle'a Astro
FROM node:20-alpine AS builder
WORKDIR /app

ENV ASTRO_TELEMETRY_DISABLED=1

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# Etap 2: lekki, nieuprzywilejowany obraz serwujący pliki statyczne przez Caddy
FROM caddy:2-alpine AS runner

ENV XDG_CONFIG_HOME=/tmp/caddy/config \
    XDG_DATA_HOME=/tmp/caddy/data

RUN addgroup -S appgroup && adduser -S -G appgroup -H appuser

COPY --chown=root:root deploy/Caddyfile.web /etc/caddy/Caddyfile
COPY --chown=root:root --from=builder /app/dist /srv

USER appuser

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
