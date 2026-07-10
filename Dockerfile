# Barakah — image de production (serveur autoritaire + clients statiques)
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY shared ./shared
COPY server ./server
EXPOSE 3000
CMD ["node", "server/server.js"]
