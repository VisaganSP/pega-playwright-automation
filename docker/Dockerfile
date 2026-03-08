FROM mcr.microsoft.com/playwright:v1.45.0-focal
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --prefer-offline
RUN npx playwright install --with-deps chromium
COPY . .
ENV CI=true ENV=dev
RUN mkdir -p reports/screenshots
CMD ["npm", "run", "test:sanity"]
