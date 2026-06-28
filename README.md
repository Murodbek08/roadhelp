# RoadHelp 🚗🛠️

Yo'lda qolgan yoki baxtsiz hodisaga uchragan avtomobil egalari uchun **on-demand yordam platformasi**. Yandex Go uslubidagi marketplace.

## Monorepo

| Papka | Texnologiya | Port |
|-------|-------------|------|
| [`backend/`](./backend) | Node.js + Express + Prisma + Socket.io | 3000 |
| [`admin/`](./admin) | React (Vite) + Tailwind | 5173 |
| [`mobile/`](./mobile) | React Native + Expo | — |

## Tezkor ishga tushirish

```bash
# 1. PostgreSQL bazasi
createdb roadhelp

# 2. Backend
cd backend
npm install
cp .env.example .env        # .env ni to'ldiring
npx prisma migrate dev --name init
npm run db:seed
npm run dev                 # http://localhost:3000

# 3. Admin
cd ../admin
npm install
cp .env.example .env
npm run dev                 # http://localhost:5173

# 4. Mobile
cd ../mobile
npm install
npx expo start
```

## Seed ma'lumotlari

`npm run db:seed` quyidagilarni yaratadi:
- 6 ta xizmat (shina, akkumulyator, benzin, evakuator, ...)
- Admin: `+998900000000`
- Demo foydalanuvchi: `+998901111111`
- Demo usta (VERIFIED, online, Toshkent markazida): `+998901234567`

> **Dev rejimda OTP doim `123456`** (SMS xarajatini tejash uchun).

## Arxitektura

```
USER  → xizmat tanlaydi → joylashuv → buyurtma
SYSTEM → yaqin ustalarni topadi (Haversine 10km) → socket orqali yuboradi
MASTER → notification → qabul qiladi → keladi
USER  → tracking (real-time) → tugagach to'lov → review
```

Batafsil API va socket hujjatlari uchun [`backend/README.md`](./backend/README.md) ga qarang.
