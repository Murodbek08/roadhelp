const prisma = require("../../config/prisma");
const config = require("../../config");
const { appError } = require("../../utils/response");

/** userId orqali ustani topish (yo'q bo'lsa xato) */
async function getMasterByUser(userId) {
  const master = await prisma.master.findUnique({ where: { userId } });
  if (!master) throw appError("Siz usta sifatida ro'yxatdan o'tmagansiz", "NOT_MASTER", 403);
  return master;
}

/** Usta bo'lib ro'yxatdan o'tish (passport/license fayllari bilan) */
async function register(userId, { bio, vehicleInfo }, files) {
  const existing = await prisma.master.findUnique({ where: { userId } });
  if (existing) {
    throw appError("Siz allaqachon usta sifatida ro'yxatdan o'tgansiz", "ALREADY_MASTER", 409);
  }

  const passportUrl = files?.passport?.[0] ? `/uploads/${files.passport[0].filename}` : null;
  const licenseUrl = files?.license?.[0] ? `/uploads/${files.license[0].filename}` : null;

  return prisma.$transaction(async (tx) => {
    const master = await tx.master.create({
      data: { userId, bio, vehicleInfo, passportUrl, licenseUrl },
    });
    await tx.user.update({ where: { id: userId }, data: { role: "MASTER" } });
    return master;
  });
}

/**
 * Eng yaqin ustalarni topish (Haversine formula, PostgreSQL raw query).
 * Faqat: VERIFIED + isOnline + shu serviceId ga ega. Radius 10km, max 10 ta.
 */
async function nearby({ lat, lng, serviceId }) {
  const latNum = parseFloat(lat);
  const lngNum = parseFloat(lng);
  if (Number.isNaN(latNum) || Number.isNaN(lngNum) || !serviceId) {
    throw appError("lat, lng va serviceId kerak", "PARAMS_REQUIRED");
  }

  const rows = await prisma.$queryRaw`
    SELECT * FROM (
      SELECT
        m.id, m."userId", m.lat, m.lng, m.rating, m."totalOrders", m."vehicleInfo",
        u.name, u."avatarUrl",
        ms.price,
        (6371 * acos(
          LEAST(1, cos(radians(${latNum})) * cos(radians(m.lat)) *
          cos(radians(m.lng) - radians(${lngNum})) +
          sin(radians(${latNum})) * sin(radians(m.lat)))
        )) AS distance
      FROM "Master" m
      JOIN "User" u ON u.id = m."userId"
      JOIN "MasterService" ms ON ms."masterId" = m.id AND ms."serviceId" = ${serviceId}
      WHERE m.status = 'VERIFIED'
        AND m."isOnline" = true
        AND m.lat IS NOT NULL
        AND m.lng IS NOT NULL
    ) sub
    WHERE sub.distance <= ${config.nearbyRadiusKm}
    ORDER BY sub.distance ASC
    LIMIT ${config.nearbyMaxMasters};
  `;

  // distance ni number ga keltirib, yaxlitlash
  return rows.map((r) => ({ ...r, distance: Number(Number(r.distance).toFixed(2)) }));
}

/** Onlayn holatni yoqish/o'chirish */
async function setOnline(userId, { isOnline, lat, lng }) {
  const master = await getMasterByUser(userId);
  if (master.status !== "VERIFIED") {
    throw appError("Profilingiz hali tasdiqlanmagan", "NOT_VERIFIED", 403);
  }
  const data = { isOnline: !!isOnline };
  if (isOnline && lat != null && lng != null) {
    data.lat = lat;
    data.lng = lng;
  }
  return prisma.master.update({ where: { id: master.id }, data });
}

/** Joylashuvni yangilash (onlayn/oflayn bo'lmasa ham saqlanadi) */
async function updateLocation(userId, { lat, lng }) {
  const master = await getMasterByUser(userId);
  return prisma.master.update({ where: { id: master.id }, data: { lat, lng } });
}

/** Ustaning o'z profili */
async function getProfile(userId) {
  const master = await prisma.master.findUnique({
    where: { userId },
    include: {
      user: { select: { name: true, email: true, avatarUrl: true } },
      masterServices: { include: { service: true } },
    },
  });
  if (!master) throw appError("Usta profili topilmadi", "NOT_MASTER", 404);
  return master;
}

/** Ustaning buyurtmalari */
async function getOrders(userId) {
  const master = await getMasterByUser(userId);
  return prisma.order.findMany({
    where: { masterId: master.id },
    orderBy: { createdAt: "desc" },
    include: {
      service: true,
      user: { select: { name: true, email: true } },
      review: true,
    },
  });
}

/** Usta o'z xizmatlari va narxlarini belgilaydi */
async function setServices(userId, services) {
  const master = await getMasterByUser(userId);
  if (!Array.isArray(services)) {
    throw appError("services massiv bo'lishi kerak", "INVALID_SERVICES");
  }
  await prisma.$transaction([
    prisma.masterService.deleteMany({ where: { masterId: master.id } }),
    ...services.map((s) =>
      prisma.masterService.create({
        data: { masterId: master.id, serviceId: s.serviceId, price: s.price },
      })
    ),
  ]);
  return prisma.masterService.findMany({
    where: { masterId: master.id },
    include: { service: true },
  });
}

// ---------- Admin ----------

async function listMasters({ status, search } = {}) {
  return prisma.master.findMany({
    where: {
      ...(status && { status }),
      ...(search && {
        user: {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search } },
          ],
        },
      }),
    },
    include: {
      user: { select: { name: true, email: true, avatarUrl: true } },
      masterServices: { include: { service: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

async function getDetail(id) {
  const master = await prisma.master.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, email: true, avatarUrl: true } },
      masterServices: { include: { service: true } },
      reviews: { include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
      orders: { include: { service: true }, orderBy: { createdAt: "desc" }, take: 20 },
    },
  });
  if (!master) throw appError("Usta topilmadi", "MASTER_NOT_FOUND", 404);
  return master;
}

async function verify(id) {
  const master = await prisma.master.findUnique({ where: { id } });
  if (!master) throw appError("Usta topilmadi", "MASTER_NOT_FOUND", 404);
  return prisma.$transaction(async (tx) => {
    await tx.master.update({ where: { id }, data: { status: "VERIFIED" } });
    await tx.user.update({ where: { id: master.userId }, data: { role: "MASTER" } });
    return tx.master.findUnique({ where: { id } });
  });
}

async function block(id) {
  return prisma.master.update({
    where: { id },
    data: { status: "BLOCKED", isOnline: false },
  });
}

module.exports = {
  getMasterByUser,
  register,
  nearby,
  setOnline,
  updateLocation,
  getProfile,
  getOrders,
  setServices,
  listMasters,
  getDetail,
  verify,
  block,
};
