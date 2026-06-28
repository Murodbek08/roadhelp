const service = require("./users.service");
const { ok } = require("../../utils/response");

exports.getMe = async (req, res, next) => {
  try {
    const data = await service.getMe(req.user.id);
    return ok(res, data);
  } catch (e) {
    next(e);
  }
};

exports.updateMe = async (req, res, next) => {
  try {
    const data = await service.updateMe(req.user.id, req.body);
    return ok(res, data, "Profil yangilandi");
  } catch (e) {
    next(e);
  }
};
