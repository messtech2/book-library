FROM node:22-alpine AS dev
WORKDIR /app
# Install dependencies based on the preferred package manager
COPY yarn.lock package.json ./
RUN yarn install --frozen-lockfile

COPY . .
CMD ["yarn", "run", "dev", "--", "--host", "0.0.0.0"]

FROM dev AS build
ARG VITE_DEMO_MODE=false
ENV VITE_DEMO_MODE=$VITE_DEMO_MODE
RUN yarn build

FROM nginx:alpine AS prod
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80