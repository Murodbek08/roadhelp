const { fail } = require("../utils/response");

/** 404 — manzil topilmadi */
function notFound(req, res) {
  return fail(res, "Manzil topilmadi", "NOT_FOUND", 404);
}

/** Global xato ishlovchi */
function errorHandler(err, req, res, next) {
  // eslint-disable-next-line no-console
  console.error("[ERROR]", err.message);

  // Multer fayl hajmi xatosi
  if (err.code === "LIMIT_FILE_SIZE") {
    return fail(res, "Fayl hajmi juda katta (maksimum 5MB)", "FILE_TOO_LARGE", 400);
  }

  // Prisma noyob (unique) cheklov xatosi
  if (err.code === "P2002") {
    return fail(res, "Bunday yozuv allaqachon mavjud", "DUPLICATE", 409);
  }
  // Prisma yozuv topilmadi
  if (err.code === "P2025") {
    return fail(res, "Yozuv topilmadi", "NOT_FOUND", 404);
  }

  const status = err.status || 500;
  const code = err.code || "SERVER_ERROR";
  const message = status === 500 ? "Server xatosi" : err.message;

  return fail(res, message, code, status);
}

module.exports = { notFound, errorHandler };
