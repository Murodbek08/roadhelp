const { verifyAccessToken } = require("../utils/jwt");
const { fail } = require("../utils/response");

/** JWT tekshiruvchi middleware. req.user = { id, role, email } */
function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return fail(res, "Avtorizatsiya talab qilinadi", "UNAUTHORIZED", 401);
  }

  try {
    req.user = verifyAccessToken(token);
    next();
  } catch (e) {
    return fail(res, "Token yaroqsiz yoki muddati tugagan", "INVALID_TOKEN", 401);
  }
}

/** Faqat berilgan rollarga ruxsat (auth dan keyin ishlatiladi) */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return fail(res, "Ushbu amalga ruxsat yo'q", "FORBIDDEN", 403);
    }
    next();
  };
}

module.exports = { auth, requireRole };
