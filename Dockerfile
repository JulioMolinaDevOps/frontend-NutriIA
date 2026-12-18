# ─────────────────────────────────────────────────────────────────────────────
# NutriAI Frontend — Dockerfile
# React 19 + Vite + TailwindCSS → Nginx Alpine
# Multi-stage: build Vite → imagen Nginx mínima sin root
# ─────────────────────────────────────────────────────────────────────────────

# ── Stage 1: Build de Vite ───────────────────────────────────────────────────
FROM node:24.19.0-alpine3.24 AS builder
WORKDIR /app

# Vacío por defecto: la SPA llama a /api en su mismo origen (ALB o nginx)
ARG VITE_API_URL=
ENV VITE_API_URL=$VITE_API_URL

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# ── Stage 2: Nginx para servir la SPA ───────────────────────────────────────
FROM nginx:1.30.5-alpine3.24 AS production

LABEL maintainer="NutriAI Team"
LABEL app="nutriai-frontend"

# Upstream del proxy /api (en Kubernetes, el Service del backend). Solo las
# variables NUTRIAI_* se sustituyen en la plantilla.
ENV NUTRIAI_API_UPSTREAM=http://nutriai-backend-svc.nutriai.svc.cluster.local:5000
ENV NGINX_ENVSUBST_FILTER=NUTRIAI_

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf

# Parches del sistema y permisos para ejecutar como el usuario nginx (UID 101):
# el entrypoint renderiza la plantilla en /etc/nginx/conf.d al arrancar.
RUN apk upgrade --no-cache \
 && rm -f /etc/nginx/conf.d/default.conf \
 && chown -R 101:101 /usr/share/nginx/html /var/cache/nginx /var/log/nginx /etc/nginx/conf.d \
 && touch /run/nginx.pid \
 && chown 101:101 /run/nginx.pid

USER 101:101

EXPOSE 80

# 127.0.0.1 y no localhost: en el contenedor localhost resuelve a ::1 y nginx
# escucha solo en IPv4 (un listen IPv6 fallaría en clústeres sin IPv6).
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD ["sh", "-c", "wget -qO- http://127.0.0.1:80/health || exit 1"]

CMD ["nginx", "-g", "daemon off;"]
