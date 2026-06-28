FROM node:20-slim

WORKDIR /app

# Prisma engine uchun OpenSSL kerak (Alpine/musl muammosini oldini olish uchun slim)
RUN apt-get update -y && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*

# Bog'liqliklar (lockfile bo'lsa undan, bo'lmasa package.json dan)
COPY package*.json ./
RUN npm install

# Prisma client generatsiyasi
COPY prisma ./prisma
RUN npx prisma generate

# Qolgan kod
COPY . .

EXPOSE 3000

# Ishga tushganda: schema -> seed -> server
CMD ["sh", "-c", "npx prisma db push --skip-generate && node prisma/seed.js && node src/app.js"]
