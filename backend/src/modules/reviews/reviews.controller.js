const service = require("./reviews.service");
const { ok } = require("../../utils/response");

exports.create = async (req, res, next) => {
  try {
    const data = await service.create(req.user.id, req.body);
    return ok(res, data, "Baho qoldirildi", 201);
  } catch (e) {
    next(e);
  }
};

exports.byMaster = async (req, res, next) => {
  try {
    const data = await service.byMaster(req.params.id);
    return ok(res, data);
  } catch (e) {
    next(e);
  }
};
