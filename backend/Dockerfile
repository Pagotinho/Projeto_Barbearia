FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY backend/ ./backend/
RUN ./node_modules/.bin/tsc -p backend && npm prune --omit=dev

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production API_HOST=0.0.0.0 PORT=3001
COPY package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/backend/dist ./backend/dist
USER node
EXPOSE 3001
CMD ["node", "backend/dist/server.js"]
