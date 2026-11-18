FROM node:26.13.1-alpine3.24@sha256:6bd9ab43c0ec0190ca7b2d193906cb8b7edf6e7f4afa43ddeccd6452710bffb5 AS base

WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1

# Apply Alpine security fixes and provide native module compatibility at runtime.
RUN apk upgrade --no-cache && apk add --no-cache gcompat

# Install the exact dependency tree from package-lock.json.
FROM base AS dependencies

COPY package.json package-lock.json ./

RUN npm ci

# Build the Next.js standalone server.
FROM base AS builder

ARG NEXT_PUBLIC_SITE_URL=https://joelbakirel.de

ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL

COPY --from=dependencies /app/node_modules ./node_modules
COPY . .

RUN npm run build

# Keep only files required by the production server.
FROM base AS runner

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# The standalone server needs no npm; omit its bundled dependency tree.
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx \
  && addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# The gallery loader resolves this manifest from process.cwd() at runtime.
COPY --from=builder --chown=nextjs:nodejs /app/lib/generated ./lib/generated

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
