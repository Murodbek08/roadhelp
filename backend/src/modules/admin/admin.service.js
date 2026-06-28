const prisma = require("../../config/prisma");

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

async function getStats() {
  const [totalOrders, totalMasters, revenueAgg, todayOrders, ratingAgg, statusGroups] =
    await Promise.all([
      prisma.order.count(),
      prisma.master.count(),
      prisma.order.aggregate({
        where: { status: "COMPLETED" },
        _sum: { commission: true },
      }),
      prisma.order.count({ where: { createdAt: { gte: startOfToday() } } }),
      prisma.master.aggregate({ _avg: { rating: true } }),
      prisma.order.groupBy({ by: ["status"], _count: true }),
    ]);

  return {
    totalOrders,
    totalMasters,
    totalRevenue: revenueAgg._sum.commission || 0,
    todayOrders,
    avgRating: Number((ratingAgg._avg.rating || 0).toFixed(2)),
    byStatus: statusGroups.reduce((acc, g) => {
      acc[g.status] = g._count;
      return acc;
    }, {}),
  };
}

module.exports = { getStats };
