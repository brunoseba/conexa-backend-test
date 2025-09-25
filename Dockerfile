FROM public.ecr.aws/docker/library/node:20-alpine AS base
WORKDIR /app
ENV CHOKIDAR_USEPOLLING=true \
    WATCHPACK_POLLING=true

FROM base AS deps
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

FROM base AS build-deps
COPY package*.json ./
RUN npm ci

FROM base AS build
COPY --from=build-deps /app/node_modules /app/node_modules
COPY . .
RUN npm run build && npm prune --production

FROM base AS dev
COPY --from=build-deps /app/node_modules /app/node_modules
COPY . .
EXPOSE 3000 9229
ENV NODE_ENV=development
CMD ["npm","run","start:dev"]

FROM public.ecr.aws/docker/library/node:20-alpine AS production
WORKDIR /app
RUN addgroup -g 1001 -S nodejs && adduser -S nestjs -u 1001
COPY --from=deps /app/node_modules /app/node_modules
COPY --from=build /app/dist /app/dist
COPY --from=build /app/package*.json ./
RUN chown -R nestjs:nodejs /app
USER nestjs
EXPOSE 3000
ENV NODE_ENV=production
CMD ["npm","run","start:prod"]