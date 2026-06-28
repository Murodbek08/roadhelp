const prisma = require("../../config/prisma");
const { appError } = require("../../utils/response");

/**
 * Review qoldirish. Buyurtma tugagach (COMPLETED) ruxsat etiladi.
 * Yangi review qo'shilganda usta reytingi qayta hisoblanadi.
 */
async function create(userId, { orderId, rating, comment }) {
  if (!rating || rating < 1 || rating > 5) {
    throw appError("Reyting 1 dan 5 gacha bo'lishi kerak", "INVALID_RATING");
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw appError("Buyurtma topilmadi", "ORDER_NOT_FOUND", 404);
  if (order.userId !== userId) {
    throw appError("Bu buyurtma sizga tegishli emas", "FORBIDDEN", 403);
  }
  if (order.status !== "COMPLETED") {
    throw appError("Faqat tugatilgan buyurtmaga baho berish mumkin", "ORDER_NOT_COMPLETED");
  }
  if (!order.masterId) {
    throw appError("Buyurtmada usta yo'q", "NO_MASTER");
  }

  const existing = await prisma.review.findUnique({ where: { orderId } });
  if (existing) throw appError("Siz allaqachon baho qoldirgansiz", "ALREADY_REVIEWED", 409);

  const review = await prisma.$transaction(async (tx) => {
    const r = await tx.review.create({
      data: { orderId, userId, masterId: order.masterId, rating, comment },
    });

    // Usta reytingini qayta hisoblash + totalOrders +1
    const agg = await tx.review.aggregate({
      where: { masterId: order.masterId },
      _avg: { rating: true },
    });
    await tx.master.update({
      where: { id: order.masterId },
      data: {
        rating: Number((agg._avg.rating || 0).toFixed(2)),
        totalOrders: { increment: 1 },
      },
    });
    return r;
  });

  return review;
}

async function byMaster(masterId) {
  return prisma.review.findMany({
    where: { masterId },
    include: { user: { select: { name: true, avatarUrl: true } } },
    orderBy: { createdAt: "desc" },
  });
}

module.exports = { create, byMaster };
