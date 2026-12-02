FROM node:22-alpine

RUN apk add --no-cache font-dejavu

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

ENV NODE_ENV=production
ENV PORT=3000
ENV TZ=Asia/Tashkent

EXPOSE 3000

CMD ["npm", "start"]
