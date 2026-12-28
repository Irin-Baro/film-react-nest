FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM alpine:3.22
WORKDIR /app
COPY --from=builder /app/dist ./dist
CMD ["sh", "-c", "rm -rf /static/* && cp -r dist/. /static/"]
