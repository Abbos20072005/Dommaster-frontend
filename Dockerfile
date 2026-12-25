# NEXT_PUBLIC_*, API_URL and the map keys go into the code at build time: one image per environment.
# The build asks the API (product sitemaps), so the API must answer while the image is built.
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ARG API_URL
ARG YANDEX_KEY
ARG SUGGEST_KEY
ARG NEXT_PUBLIC_GTM_ID
ARG NEXT_PUBLIC_PURCHASE_PHONE
ENV DOCKER=1 NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/maintenance ./maintenance
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=5s --start-period=20s CMD wget -q -O /dev/null http://127.0.0.1:3000/robots.txt || exit 1
CMD ["node", "server.js"]
