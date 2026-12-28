# syntax=docker/dockerfile:1
FROM node:26-alpine AS build
WORKDIR /workspace
# Dependencies change rarely, so they come first and stay cached.
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json tsconfig.build.json ./
COPY src src
RUN npm run build && npm prune --omit=dev

FROM node:26-alpine
ENV NODE_ENV=production
WORKDIR /application
COPY --from=build /workspace/package.json ./
COPY --from=build /workspace/node_modules node_modules
COPY --from=build /workspace/dist dist
COPY public public
USER node
EXPOSE 8080
# Node.js itself, not npm: npm would not pass SIGTERM on. OpenTelemetry loads before the application.
CMD ["node", "--enable-source-maps", "--experimental-loader=@opentelemetry/instrumentation/hook.mjs", "--import", "./dist/telemetry/register.js", "dist/main.js"]
