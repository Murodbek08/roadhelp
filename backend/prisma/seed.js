const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const services = [
  { name: "Shina almashtirish", nameUz: "Shina almashtirish", icon: "🔧", minPrice: 30000, maxPrice: 80000 },
  { name: "Akkumulyator zaryadlash", nameUz: "Akkumulyator zaryadlash", icon: "⚡", minPrice: 20000, maxPrice: 50000 },
  { name: "Benzin yetkazish", nameUz: "Benzin yetkazish", icon: "⛽", minPrice: 15000, maxPrice: 30000 },
  { name: "Evakuator", nameUz: "Evakuator", icon: "🚛", minPrice: 100000, maxPrice: 500000 },
  { name: "Yo'lda tuzatish", nameUz: "Yo'lda tuzatish", icon: "🔩", minPrice: 50000, maxPrice: 300000 },
  { name: "Qulf ochish", nameUz: "Qulf ochish", icon: "🔑", minPrice: 30000, maxPrice: 60000 },
];

async function main() {
  console.log("🌱 Seed boshlandi...");

  // 1. Xizmatlar
  for (const s of services) {
    const exists = await prisma.service.findFirst({ where: { name: s.name } });
    if (!exists) await prisma.service.create({ data: s });
  }
  const allServices = await prisma.service.findMany();
  console.log(`   ${allServices.length} ta xizmat`);

  // 2. Admin
  await prisma.user.upsert({
    where: { email: "admin@roadhelp.uz" },
    update: { role: "ADMIN" },
    create: { email: "admin@roadhelp.uz", name: "Admin", role: "ADMIN" },
  });
  console.log("   Admin: admin@roadhelp.uz");

  // 3. Demo foydalanuvchi
  await prisma.user.upsert({
    where: { email: "user@roadhelp.uz" },
    update: {},
    create: { email: "user@roadhelp.uz", name: "Demo Foydalanuvchi", role: "USER" },
  });
  console.log("   Foydalanuvchi: user@roadhelp.uz");

  // 4. Demo usta (VERIFIED, online, Toshkent markazi)
  const masterUser = await prisma.user.upsert({
    where: { email: "master@roadhelp.uz" },
    update: { role: "MASTER" },
    create: { email: "master@roadhelp.uz", name: "Usta Akmal", role: "MASTER" },
  });

  let master = await prisma.master.findUnique({ where: { userId: masterUser.id } });
  if (!master) {
    master = await prisma.master.create({
      data: {
        userId: masterUser.id,
        status: "VERIFIED",
        isOnline: true,
        lat: 41.311081,
        lng: 69.240562,
        rating: 4.8,
        totalOrders: 0,
        vehicleInfo: "Gazelle 2020 oq",
        bio: "10 yillik tajriba. Tez va sifatli.",
      },
    });
  }

  // Ustaga 3 ta xizmat biriktirish
  for (const svc of allServices.slice(0, 3)) {
    const ms = await prisma.masterService.findUnique({
      where: { masterId_serviceId: { masterId: master.id, serviceId: svc.id } },
    });
    if (!ms) {
      await prisma.masterService.create({
        data: { masterId: master.id, serviceId: svc.id, price: svc.minPrice },
      });
    }
  }
  console.log("   Usta: master@roadhelp.uz (VERIFIED, online)");

  console.log("✅ Seed yakunlandi");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
