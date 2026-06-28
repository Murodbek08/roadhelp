const service = require("./masters.service");
const { ok } = require("../../utils/response");

exports.register = async (req, res, next) => {
  try {
    const data = await service.register(req.user.id, req.body, req.files);
    return ok(res, data, "Usta arizasi qabul qilindi, tasdiq kutilmoqda", 201);
  } catch (e) {
    next(e);
  }
};

exports.nearby = async (req, res, next) => {
  try {
    const data = await service.nearby(req.query);
    return ok(res, data);
  } catch (e) {
    next(e);
  }
};

exports.setOnline = async (req, res, next) => {
  try {
    const data = await service.setOnline(req.user.id, req.body);
    return ok(res, data, data.isOnline ? "Onlayn" : "Oflayn");
  } catch (e) {
    next(e);
  }
};

exports.updateLocation = async (req, res, next) => {
  try {
    const data = await service.updateLocation(req.user.id, req.body);
    return ok(res, { lat: data.lat, lng: data.lng }, "Joylashuv yangilandi");
  } catch (e) {
    next(e);
  }
};

exports.profile = async (req, res, next) => {
  try {
    const data = await service.getProfile(req.user.id);
    return ok(res, data);
  } catch (e) {
    next(e);
  }
};

exports.orders = async (req, res, next) => {
  try {
    const data = await service.getOrders(req.user.id);
    return ok(res, data);
  } catch (e) {
    next(e);
  }
};

exports.setServices = async (req, res, next) => {
  try {
    const data = await service.setServices(req.user.id, req.body.services);
    return ok(res, data, "Xizmatlar yangilandi");
  } catch (e) {
    next(e);
  }
};

// ---------- Admin ----------

exports.adminList = async (req, res, next) => {
  try {
    const data = await service.listMasters(req.query);
    return ok(res, data);
  } catch (e) {
    next(e);
  }
};

exports.adminDetail = async (req, res, next) => {
  try {
    const data = await service.getDetail(req.params.id);
    return ok(res, data);
  } catch (e) {
    next(e);
  }
};

exports.adminVerify = async (req, res, next) => {
  try {
    const data = await service.verify(req.params.id);
    return ok(res, data, "Usta tasdiqlandi");
  } catch (e) {
    next(e);
  }
};

exports.adminBlock = async (req, res, next) => {
  try {
    const data = await service.block(req.params.id);
    return ok(res, data, "Usta bloklandi");
  } catch (e) {
    next(e);
  }
};
