const { verifyAccessToken } = require("../utils/jwt");
const prisma = require("../config/prisma");

/**
 * Socket roomlar:
 *  - user:<userId>     — foydalanuvchiga statuslar
 *  - master:<masterId> — ustaga yangi so'rovlar
 *  - order:<orderId>   — buyurtma ishtirokchilari (tracking)
 *  - admin             — admin panel real-time
 */
function initSocket(io) {
  // JWT autentifikatsiya (ixtiyoriy, lekin roomlar uchun kerak)
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (token) {
      try {
        socket.user = verifyAccessToken(token);
      } catch (e) {
        // yaroqsiz token — anonim ulanish sifatida davom etadi
      }
    }
    next();
  });

  io.on("connection", async (socket) => {
    const user = socket.user;

    if (user) {
      socket.join(`user:${user.id}`);
      if (user.role === "ADMIN") socket.join("admin");
      if (user.role === "MASTER") {
        const master = await prisma.master.findUnique({ where: { userId: user.id } });
        if (master) {
          socket.data.masterId = master.id;
          socket.join(`master:${master.id}`);
        }
      }
    }

    // Buyurtma xonasiga qo'shilish (tracking uchun)
    socket.on("join:order", async ({ orderId }) => {
      if (!orderId) return;
      socket.join(`order:${orderId}`);

      // Usta allaqachon harakatda bo'lsa — DB'dagi so'nggi joylashuvni darhol yuborish
      try {
        const order = await prisma.order.findUnique({
          where: { id: orderId },
          include: { master: { select: { id: true, lat: true, lng: true } } },
        });
        if (order?.master?.lat != null && order.master.lng != null) {
          socket.emit("master:location-updated", {
            orderId,
            masterId: order.master.id,
            lat: order.master.lat,
            lng: order.master.lng,
          });
        }
      } catch { /* ignore */ }
    });
    socket.on("leave:order", ({ orderId }) => {
      if (orderId) socket.leave(`order:${orderId}`);
    });

    // Usta joylashuvini yangilash (faol buyurtma bo'lganda DB ga saqlash)
    socket.on("master:update-location", async ({ lat, lng }) => {
      const masterId = socket.data.masterId;
      if (!masterId || lat == null || lng == null) return;
      try {
        await prisma.master.update({ where: { id: masterId }, data: { lat, lng } });
        io.emit("master:location-updated", { masterId, lat, lng });
      } catch (e) {
        /* ignore */
      }
    });

    // Faol buyurtma davomida ustaning joyini buyurtma xonasiga yuborish
    socket.on("order:master-location", ({ orderId, lat, lng }) => {
      if (!orderId) return;
      io.to(`order:${orderId}`).emit("master:location-updated", {
        orderId,
        masterId: socket.data.masterId,
        lat,
        lng,
      });
    });

    // Onlayn holatni almashtirish
    socket.on("master:toggle-online", async ({ isOnline }) => {
      const masterId = socket.data.masterId;
      if (!masterId) return;
      try {
        await prisma.master.update({
          where: { id: masterId },
          data: { isOnline: !!isOnline },
        });
        io.to("admin").emit("master:online-changed", { masterId, isOnline: !!isOnline });
      } catch (e) {
        /* ignore */
      }
    });

    // In-app chat (order xonasida)
    socket.on("chat:send", ({ orderId, text }) => {
      if (!orderId || !text?.trim() || !user) return;
      const msg = {
        id: require("crypto").randomUUID(),
        orderId,
        senderId: user.id,
        senderName: user.name || user.email || "Foydalanuvchi",
        text: text.trim(),
        createdAt: new Date().toISOString(),
      };
      io.to(`order:${orderId}`).emit("chat:message", msg);
    });

    socket.on("disconnect", () => {});
  });
}

module.exports = { initSocket };
