# Derleme bağlamı projenin kökü: konu ve sorular kaynaklar/ klasöründen yüklenir
FROM node:24-alpine
WORKDIR /app/server
ENV NODE_ENV=production
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev
COPY server/migrations ./migrations
COPY server/src ./src
COPY kaynaklar /app/kaynaklar
USER node
EXPOSE 3001
CMD ["node", "src/index.js"]
