# syntax=docker/dockerfile:1.7
ARG NODE_IMAGE=mirror.gcr.io/library/node:22-alpine

############################
# 1) deps
############################
FROM ${NODE_IMAGE} AS deps
WORKDIR /app
ENV NPM_CONFIG_UPDATE_NOTIFIER=false NUXT_TELEMETRY_DISABLED=1
COPY package*.json ./
RUN npm ci

############################
# 2) build
############################
FROM deps AS build
WORKDIR /app
COPY . .
RUN npm run build

############################
# 3) prod-deps (fix: npm i вместо npm ci)
############################
FROM ${NODE_IMAGE} AS prod-deps
WORKDIR /app
ENV NPM_CONFIG_UPDATE_NOTIFIER=false
COPY --from=build /app/.output/server/package*.json /app/.output/server/
RUN cd /app/.output/server && npm i --omit=dev --no-audit --no-fund --ignore-scripts

############################
# 4) runner
############################
FROM ${NODE_IMAGE} AS runner
WORKDIR /app
RUN adduser -D -H -u 1001 nodejs
USER 1001

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=8080 \
    NITRO_HOST=0.0.0.0 \
    NITRO_PORT=8080 \
    NUXT_TELEMETRY_DISABLED=1

COPY --from=build /app/.output /app/.output
COPY --from=prod-deps /app/.output/server/node_modules /app/.output/server/node_modules

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/ || exit 1

CMD ["node", ".output/server/index.mjs"]
