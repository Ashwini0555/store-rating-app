require("dotenv").config();

const bcrypt = require("bcryptjs");
const prisma = require("./utils/prisma");

const seed = async () => {
  try {
    // -------------------------
    // ADMIN
    // -------------------------
    const adminPassword = await bcrypt.hash("Admin@123", 10);

    const admin = await prisma.user.upsert({
      where: {
        email: "admin@ratingapp.com",
      },
      update: {},
      create: {
        name: "System Administrator Rating App",
        email: "admin@ratingapp.com",
        password: adminPassword,
        address: "Mumbai, Maharashtra, India",
        role: "ADMIN",
      },
    });

    // -------------------------
    // STORE OWNER
    // -------------------------
    const ownerPassword = await bcrypt.hash("Owner@123", 10);

    const owner = await prisma.user.upsert({
      where: {
        email: "owner@ratingapp.com",
      },
      update: {},
      create: {
        name: "ABC Store Owner Rating App",
        email: "owner@ratingapp.com",
        password: ownerPassword,
        address: "Pune, Maharashtra, India",
        role: "STORE_OWNER",
      },
    });

    // -------------------------
    // STORE
    // -------------------------
    const store = await prisma.store.upsert({
      where: {
        ownerId: owner.id,
      },
      update: {},
      create: {
        name: "ABC Rating Store",
        email: "store@ratingapp.com",
        address: "FC Road, Pune, Maharashtra",
        ownerId: owner.id,
      },
    });

    console.log("\n✅ Seed completed successfully!\n");

    console.log("ADMIN");
    console.log("Email: admin@ratingapp.com");
    console.log("Password: Admin@123\n");

    console.log("STORE OWNER");
    console.log("Email: owner@ratingapp.com");
    console.log("Password: Owner@123\n");

    console.log("STORE");
    console.log(`Name: ${store.name}`);
    console.log(`ID: ${store.id}\n`);

  } catch (error) {
    console.error("❌ Seed failed:", error);
  } finally {
    await prisma.$disconnect();
  }
};

seed();