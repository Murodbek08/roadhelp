const service = require("./services.service");
const { ok } = require("../../utils/response");

exports.list = async (req, res, next) => {
  try {
    const data = await service.list();
    return ok(res, data);
  } catch (e) {
    next(e);
  }
};

exports.create = async (req, res, next) => {
  try {
    const data = await service.create(req.body);
    return ok(res, data, "Xizmat qo'shildi", 201);
  } catch (e) {
    next(e);
  }
};

exports.update = async (req, res, next) => {
  try {
    const data = await service.update(req.params.id, req.body);
    return ok(res, data, "Xizmat yangilandi");
  } catch (e) {
    next(e);
  }
};
