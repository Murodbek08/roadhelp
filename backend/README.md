# RoadHelp Backend

Express + Prisma + Socket.io API.

## Ishga tushirish

```bash
npm install
cp .env.example .env
npx prisma migrate dev --name init
npm run db:seed
npm run dev          # http://localhost:3000
```

## Javob formati

```jsonc
// success
{ "success": true, "data": {}, "message": "OK" }
// error
{ "success": false, "error": "Xato matni", "code": "ERROR_CODE" }
```

Himoyalangan yo'llar uchun: `Authorization: Bearer <token>`.

## API

### Auth
| Method | Endpoint | Body |
|--------|----------|------|
| POST | `/api/auth/send-otp` | `{ phone }` |
| POST | `/api/auth/verify-otp` | `{ phone, code }` → `{ token, refreshToken, user }` |
| POST | `/api/auth/refresh` | `{ refreshToken }` |

> Dev rejimda OTP doim `123456`.

### Users
| Method | Endpoint |
|--------|----------|
| GET | `/api/users/me` |
| PUT | `/api/users/me` `{ name, avatarUrl }` |

### Masters
| Method | Endpoint | Izoh |
|--------|----------|------|
| POST | `/api/masters/register` | `{ bio, vehicleInfo }` + fayllar (passport, license) |
| GET | `/api/masters/nearby?lat=&lng=&serviceId=` | yaqin ustalar (10km) |
| PUT | `/api/masters/online` | `{ isOnline, lat, lng }` |
| PUT | `/api/masters/location` | `{ lat, lng }` |
| GET | `/api/masters/profile` | o'z profili |
| GET | `/api/masters/orders` | o'z buyurtmalari |
| PUT | `/api/masters/services` | `{ services: [{ serviceId, price }] }` |

### Orders
| Method | Endpoint | Izoh |
|--------|----------|------|
| POST | `/api/orders` | `{ serviceId, lat, lng, address, description }` |
| GET | `/api/orders/my` | foydalanuvchi buyurtmalari |
| GET | `/api/orders/:id` | detail |
| PUT | `/api/orders/:id/cancel` | bekor qilish |
| PUT | `/api/orders/:id/accept` | (master) qabul qilish |
| PUT | `/api/orders/:id/start` | (master) boshlash |
| PUT | `/api/orders/:id/complete` | (master) `{ price }` |

### Services / Reviews
| Method | Endpoint |
|--------|----------|
| GET | `/api/services` |
| POST | `/api/reviews` `{ orderId, rating, comment }` |
| GET | `/api/reviews/master/:id` |

### Admin (ADMIN roli)
| Method | Endpoint |
|--------|----------|
| GET | `/api/admin/stats` |
| GET | `/api/admin/masters` `?status=&search=` |
| GET | `/api/admin/masters/:id` |
| PUT | `/api/admin/masters/:id/verify` |
| PUT | `/api/admin/masters/:id/block` |
| GET | `/api/admin/orders` `?status=&search=` |
| POST | `/api/admin/services` |
| PUT | `/api/admin/services/:id` |

## Socket.io

Ulanish: `io(SOCKET_URL, { auth: { token } })`

**Client → Server:** `join:order {orderId}`, `master:update-location {lat,lng}`, `order:master-location {orderId,lat,lng}`, `master:toggle-online {isOnline}`

**Server → Client:** `order:new-request {order}` (master), `order:new {order}` (admin), `order:status-changed {orderId,status,order}`, `master:location-updated {masterId,lat,lng}`, `order:completed {order}`

## Modullar

```
src/modules/<name>/  ← <name>.router.js + .controller.js + .service.js
  auth, users, masters, orders, services, reviews, admin
```

> Eslatma: spec'da alohida `stats` moduli ko'rsatilgan edi; soddalik uchun stats `admin` moduliga birlashtirildi.
