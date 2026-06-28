// Standart javob formati

/**
 * Muvaffaqiyatli javob
 * { success: true, data: {...}, message: "OK" }
 */
function ok(res, data = null, message = "OK", status = 200) {
  return res.status(status).json({ success: true, data, message });
}

/**
 * Xato javobi
 * { success: false, error: "...", code: "ERROR_CODE" }
 */
function fail(res, error = "Xatolik yuz berdi", code = "ERROR", status = 400) {
  return res.status(status).json({ success: false, error, code });
}

/**
 * Service qatlamida xato yaratish uchun yordamchi.
 * controllerda next(err) ga uzatiladi, errorHandler ushlaydi.
 */
function appError(message, code = "ERROR", status = 400) {
  const err = new Error(message);
  err.code = code;
  err.status = status;
  return err;
}

module.exports = { ok, fail, appError };
