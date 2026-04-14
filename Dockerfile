FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --registry=https://registry.npmjs.org/ || npm install --package-lock=false --registry=https://registry.npmjs.org/

COPY docker-entrypoint.sh /usr/local/bin/
RUN sed -i 's/\r$//' /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

COPY . .

EXPOSE 5173

ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]
