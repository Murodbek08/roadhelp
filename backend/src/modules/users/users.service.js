const prisma = require("../../config/prisma");
const { appError } = require("../../utils/response");

async function getMe(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { master: true },
  });
  if (!user) throw appError("Foydalanuvchi topilmadi", "USER_NOT_FOUND", 404);
  return user;
}

async function updateMe(userId, { name, avatarUrl }) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      ...(name !== undefined && { name }),
      ...(avatarUrl !== undefined && { avatarUrl }),
    },
    include: { master: true },
  });
}

module.exports = { getMe, updateMe };
