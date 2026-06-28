const service = require("./orders.service");
const mastersService = require("../masters/masters.service");
const { ok, appError } = require("../../utils/response");

/** Buyurtma yaratish + yaqin ustalarga socket orqali yuborish */
exports.create = async (req, res, next) => {
  try {
    const order = await service.create(req.user.id, req.body);

    const io = req.app.get("io");
    if (io) {
      // Yaqin ustalarni topib, har biriga so'rov yuborish
      try {
        const masters = await mastersService.nearby({
          lat: order.lat,
          lng: order.lng,
          serviceId: order.serviceId,
        });
        masters.forEach((m) => {
          io.to(`master:${m.id}`).emit("order:new-request", { order });
        });
      } catch (e) {
        // yaqin usta topilmasa ham buyurtma yaratiladi
      }
      // Admin panel real-time
      io.to("admin").emit("order:new", { order });
    }

    return ok(res, order, "Buyurtma yaratildi", 201);
  } catch (e) {
    next(e);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const data = await service.getById(req.params.id);
    return ok(res, data);
  } catch (e) {
    next(e);
  }
};

exports.my = async (req, res, next) => {
  try {
    const data = await service.getMyOrders(req.user.id);
    return ok(res, data);
  } catch (e) {
    next(e);
  }
};

exports.cancel = async (req, res, next) => {
  try {
    const order = await service.cancel(req.user.id, req.params.id);
    emitStatus(req, order);
    return ok(res, order, "Buyurtma bekor qilindi");
  } catch (e) {
    next(e);
  }
};

exports.accept = async (req, res, next) => {
  try {
    const order = await service.accept(req.user.id, req.params.id);
    emitStatus(req, order);
    return ok(res, order, "Buyurtma qabul qilindi");
  } catch (e) {
    next(e);
  }
};

exports.start = async (req, res, next) => {
  try {
    const order = await service.start(req.user.id, req.params.id);
    emitStatus(req, order);
    return ok(res, order, "Buyurtma boshlandi");
  } catch (e) {
    next(e);
  }
};

exports.complete = async (req, res, next) => {
  try {
    const { price } = req.body;
    if (price == null) throw appError("Narx kerak", "PRICE_REQUIRED");
    const order = await service.complete(req.user.id, req.params.id, price);

    const io = req.app.get("io");
    if (io) {
      io.to(`order:${order.id}`).emit("order:completed", { order });
      io.to(`user:${order.userId}`).emit("order:completed", { order });
      io.to("admin").emit("order:status-changed", { orderId: order.id, status: order.status });
    }
    return ok(res, order, "Buyurtma yakunlandi");
  } catch (e) {
    next(e);
  }
};

// ---------- Admin ----------
/** Usta uchun mavjud (PENDING) yaqin buyurtmalar */
exports.available = async (req, res, next) => {
  try {
    const data = await service.getAvailableForMaster(req.user.id);
    return ok(res, data);
  } catch (e) {
    next(e);
  }
};

exports.adminList = async (req, res, next) => {
  try {
    const data = await service.listAll(req.query);
    return ok(res, data);
  } catch (e) {
    next(e);
  }
};

/** Status o'zgarishini barcha tegishli kanallarga yuborish */
function emitStatus(req, order) {
  const io = req.app.get("io");
  if (!io) return;
  const payload = { orderId: order.id, status: order.status, order };
  io.to(`order:${order.id}`).emit("order:status-changed", payload);
  io.to(`user:${order.userId}`).emit("order:status-changed", payload);
  if (order.masterId) {
    io.to(`master:${order.masterId}`).emit("order:status-changed", payload);
  }
  io.to("admin").emit("order:status-changed", payload);
}
