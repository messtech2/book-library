FROM node:22-alpine AS dev
WORKDIR /app
COPY yarn.lock package.json ./
RUN yarn install --frozen-lockfile

COPY . .
CMD ["yarn", "run", "dev"]


FROM dev AS build
RUN yarn build

FROM node:22-alpine AS prod
WORKDIR /app
ENV NODE_ENV=production
COPY yarn.lock package.json ./
RUN yarn install --frozen-lockfile --production && yarn cache clean
COPY --from=build /app/dist ./dist
USER node
EXPOSE 4000
CMD ["node", "dist/server.js"]