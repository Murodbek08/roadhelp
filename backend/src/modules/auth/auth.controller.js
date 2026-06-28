const service = require("./auth.service");
const { ok, appError } = require("../../utils/response");

exports.sendOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) throw appError("Email manzil kerak", "EMAIL_REQUIRED");
    const data = await service.sendOtp(email.toLowerCase().trim());
    return ok(res, data, "Tasdiqlash kodi emailga yuborildi");
  } catch (e) {
    next(e);
  }
};

exports.verifyOtp = async (req, res, next) => {
  try {
    const { email, code } = req.body;
    if (!email || !code) {
      throw appError("Email va kod kerak", "FIELDS_REQUIRED");
    }
    const data = await service.verifyOtp(email.toLowerCase().trim(), code);
    return ok(res, data, "Tizimga muvaffaqiyatli kirildi");
  } catch (e) {
    next(e);
  }
};

exports.refresh = async (req, res, next) => {
  try {
    const data = await service.refresh(req.body.refreshToken);
    return ok(res, data, "Token yangilandi");
  } catch (e) {
    next(e);
  }
};
