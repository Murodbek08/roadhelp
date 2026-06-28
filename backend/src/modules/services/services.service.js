const prisma = require("../../config/prisma");

async function list() {
  return prisma.service.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
  });
}

async function create(data) {
  return prisma.service.create({ data });
}

async function update(id, data) {
  return prisma.service.update({ where: { id }, data });
}

module.exports = { list, create, update };
