const prisma = require("../../config/prisma");
const config = require("../../config");
const { appError } = require("../../utils/response");
const { getMasterByUser } = require("../masters/masters.service");

const ORDER_INCLUDE = {
  service: true,
  user: { select: { id: true, name: true, email: true, avatarUrl: true } },
  master: {
    include: { user: { select: { id: true, name: true, email: true, avatarUrl: true } } },
  },
  review: true,
  payment: true,
};

/** Foydalanuvchi buyurtma yaratadi (PENDING) */
async function create(userId, { serviceId, lat, lng, address, description }) {
  if (!serviceId || lat == null || lng == null) {
    throw appError("serviceId, lat va lng kerak", "PARAMS_REQUIRED");
  }
  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service || !service.isActive) {
    throw appError("Xizmat topilmadi", "SERVICE_NOT_FOUND", 404);
  }

  // Faol (tugamagan) buyurtma bo'lsa yangisini yaratmaymiz
  const active = await prisma.order.findFirst({
    where: { userId, status: { in: ["PENDING", "ACCEPTED", "ONGOING"] } },
  });
  if (active) {
    throw appError("Sizda faol buyurtma mavjud", "ACTIVE_ORDER_EXISTS", 409);
  }

  return prisma.order.create({
    data: { userId, serviceId, lat, lng, address, description },
    include: ORDER_INCLUDE,
  });
}

async function getById(id) {
  const order = await prisma.order.findUnique({
    where: { id },
    include: ORDER_INCLUDE,
  });
  if (!order) throw appError("Buyurtma topilmadi", "ORDER_NOT_FOUND", 404);
  return order;
}

async function getMyOrders(userId) {
  return prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: ORDER_INCLUDE,
  });
}

/** Foydalanuvchi buyurtmani bekor qiladi */
async function cancel(userId, id) {
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) throw appError("Buyurtma topilmadi", "ORDER_NOT_FOUND", 404);
  if (order.userId !== userId) throw appError("Ruxsat yo'q", "FORBIDDEN", 403);
  if (!["PENDING", "ACCEPTED"].includes(order.status)) {
    throw appError("Bu buyurtmani bekor qilib bo'lmaydi", "CANNOT_CANCEL");
  }
  return prisma.order.update({
    where: { id },
    data: { status: "CANCELLED", cancelledAt: new Date() },
    include: ORDER_INCLUDE,
  });
}

/** Usta buyurtmani qabul qiladi */
async function accept(userId, id) {
  const master = await getMasterByUser(userId);
  if (master.status !== "VERIFIED") {
    throw appError("Profilingiz tasdiqlanmagan", "NOT_VERIFIED", 403);
  }

  // Poyga holatidan himoya: faqat PENDING bo'lsa yangilanadi
  const result = await prisma.order.updateMany({
    where: { id, status: "PENDING" },
    data: { masterId: master.id, status: "ACCEPTED", acceptedAt: new Date() },
  });
  if (result.count === 0) {
    throw appError("Buyurtma allaqachon qabul qilingan yoki mavjud emas", "ALREADY_TAKEN", 409);
  }
  return getById(id);
}

/** Usta ishni boshlaydi (ONGOING) */
async function start(userId, id) {
  const master = await getMasterByUser(userId);
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) throw appError("Buyurtma topilmadi", "ORDER_NOT_FOUND", 404);
  if (order.masterId !== master.id) throw appError("Ruxsat yo'q", "FORBIDDEN", 403);
  if (order.status !== "ACCEPTED") {
    throw appError("Buyurtmani boshlab bo'lmaydi", "INVALID_STATUS");
  }
  await prisma.order.update({ where: { id }, data: { status: "ONGOING" } });
  return getById(id);
}

/** Usta buyurtmani tugatadi + narx + komissiya + payment */
async function complete(userId, id, price) {
  const master = await getMasterByUser(userId);
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) throw appError("Buyurtma topilmadi", "ORDER_NOT_FOUND", 404);
  if (order.masterId !== master.id) throw appError("Ruxsat yo'q", "FORBIDDEN", 403);
  if (!["ACCEPTED", "ONGOING"].includes(order.status)) {
    throw appError("Buyurtmani tugatib bo'lmaydi", "INVALID_STATUS");
  }
  const priceNum = parseInt(price, 10);
  if (Number.isNaN(priceNum) || priceNum <= 0) {
    throw appError("To'g'ri narx kiriting", "INVALID_PRICE");
  }

  const commission = Math.round(priceNum * config.commissionRate);

  await prisma.$transaction([
    prisma.order.update({
      where: { id },
      data: { status: "COMPLETED", price: priceNum, commission, completedAt: new Date() },
    }),
    prisma.payment.create({
      data: { orderId: id, amount: priceNum, status: "pending" },
    }),
  ]);

  return getById(id);
}

/**
 * Usta uchun mavjud (PENDING) yaqin buyurtmalarni qaytaradi.
 * Faqat ustaning xizmatlariga mos va radius ichidagi buyurtmalar.
 */
async function getAvailableForMaster(userId) {
  const master = await prisma.master.findUnique({
    where: { userId },
    include: { masterServices: true },
  });
  if (!master) throw appError("Usta topilmadi", "NOT_MASTER", 404);

  const serviceIds = master.masterServices.map((ms) => ms.serviceId);

  // Joylashuv yo'q bo'lsa — faqat xizmat bo'yicha filtr
  const pendingOrders = await prisma.order.findMany({
    where: {
      status: "PENDING",
      serviceId: serviceIds.length ? { in: serviceIds } : undefined,
    },
    orderBy: { createdAt: "desc" },
    include: ORDER_INCLUDE,
  });

  // Usta onlayn va joylashuvi bor bo'lsa — radius filtr qo'llaymiz
  // Aks holda (oflayn, joylashuv yangilanmagan) — barcha PENDING buyurtmalar
  if (master.isOnline && master.lat != null && master.lng != null) {
    const R = 6371;
    const toRad = (d) => (d * Math.PI) / 180;
    const filtered = pendingOrders.filter((o) => {
      const dLat = toRad(o.lat - master.lat);
      const dLng = toRad(o.lng - master.lng);
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(master.lat)) * Math.cos(toRad(o.lat)) * Math.sin(dLng / 2) ** 2;
      const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return dist <= config.nearbyRadiusKm;
    });
    // Yaqinda hech narsa yo'q bo'lsa — barcha xizmat bo'yicha buyurtmalarni ko'rsatish
    return filtered.length > 0 ? filtered : pendingOrders;
  }

  return pendingOrders;
}

// ---------- Admin ----------

async function listAll({ status, search } = {}) {
  return prisma.order.findMany({
    where: {
      ...(status && { status }),
      ...(search && {
        OR: [
          { address: { contains: search, mode: "insensitive" } },
          { user: { name: { contains: search, mode: "insensitive" } } },
          { user: { email: { contains: search } } },
        ],
      }),
    },
    orderBy: { createdAt: "desc" },
    include: ORDER_INCLUDE,
  });
}

module.exports = {
  create,
  getById,
  getMyOrders,
  getAvailableForMaster,
  cancel,
  accept,
  start,
  complete,
  listAll,
};
