const prisma = require("../../config/prisma");
const config = require("../../config");
const { sendEmail } = require("../../utils/email");
const { issueTokens, verifyRefreshToken } = require("../../utils/jwt");
const { appError } = require("../../utils/response");

function generateCode() {
  if (config.env === "development") return "123456";
  return String(Math.floor(100000 + Math.random() * 900000));
}

/** OTP yuborish — 1 emailga 1 daqiqada 1 ta */
async function sendOtp(email) {
  const recent = await prisma.otp.findFirst({
    where: {
      email,
      createdAt: { gt: new Date(Date.now() - config.otpCooldownMs) },
    },
    orderBy: { createdAt: "desc" },
  });
  if (recent) {
    throw appError(
      "Iltimos, 1 daqiqadan so'ng qayta urinib ko'ring",
      "OTP_COOLDOWN",
      429
    );
  }

  const code = generateCode();
  await prisma.otp.create({
    data: { email, code, expiresAt: new Date(Date.now() + config.otpTtlMs) },
  });

  await sendEmail(email, code);
  return { sent: true };
}

/** OTP tekshirish — to'g'ri bo'lsa login/register qiladi */
async function verifyOtp(email, code) {
  const otp = await prisma.otp.findFirst({
    where: { email, code, used: false, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  if (!otp) {
    throw appError("Kod noto'g'ri yoki muddati tugagan", "INVALID_OTP", 400);
  }

  await prisma.otp.update({ where: { id: otp.id }, data: { used: true } });

  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    user = await prisma.user.create({ data: { email } });
  }
  if (!user.isActive) {
    throw appError("Foydalanuvchi bloklangan", "USER_BLOCKED", 403);
  }

  return { ...issueTokens(user), user };
}

/** Refresh token orqali yangi access token */
async function refresh(refreshToken) {
  if (!refreshToken) {
    throw appError("Refresh token kerak", "REFRESH_REQUIRED", 400);
  }
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (e) {
    throw appError("Refresh token yaroqsiz", "INVALID_REFRESH", 401);
  }
  const user = await prisma.user.findUnique({ where: { id: payload.id } });
  if (!user) throw appError("Foydalanuvchi topilmadi", "USER_NOT_FOUND", 404);

  return issueTokens(user);
}

module.exports = { sendOtp, verifyOtp, refresh };
