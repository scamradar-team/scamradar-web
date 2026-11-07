FROM node:24.16.0-alpine AS development
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY . .
CMD ["npm", "run", "dev", "--", "--port", "5173"]

FROM development AS validation
RUN npm run test:coverage && npm run build
