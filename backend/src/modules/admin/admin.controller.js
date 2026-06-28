const adminService = require("./admin.service");
const servicesService = require("../services/services.service");
const { ok } = require("../../utils/response");

exports.stats = async (req, res, next) => {
  try {
    const data = await adminService.getStats();
    return ok(res, data);
  } catch (e) {
    next(e);
  }
};

// Xizmat boshqaruvi (admin)
exports.createService = async (req, res, next) => {
  try {
    const data = await servicesService.create(req.body);
    return ok(res, data, "Xizmat qo'shildi", 201);
  } catch (e) {
    next(e);
  }
};

exports.updateService = async (req, res, next) => {
  try {
    const data = await servicesService.update(req.params.id, req.body);
    return ok(res, data, "Xizmat yangilandi");
  } catch (e) {
    next(e);
  }
};
