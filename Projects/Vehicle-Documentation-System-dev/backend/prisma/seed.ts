import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not defined.");
}

const adapter = new PrismaMariaDb(databaseUrl);

const prisma = new PrismaClient({
  adapter
});

async function main(): Promise<void> {
  const vehicle = await prisma.vehicle.upsert({
    where: {
      vin: "TMAH351AA12345678"
    },
    update: {
      recordCode: "HYU-EXP-2026-000001",
      make: "Hyundai",
      model: "i20",
      modelYear: 2026,
      color: "Atlas White",
      engineType: "1.0 T-GDI",
      productionDate: new Date("2026-07-01"),
      description: "Demo vehicle for the Hyundai export documentation system."
    },
    create: {
      recordCode: "HYU-EXP-2026-000001",
      vin: "TMAH351AA12345678",
      make: "Hyundai",
      model: "i20",
      modelYear: 2026,
      color: "Atlas White",
      engineType: "1.0 T-GDI",
      productionDate: new Date("2026-07-01"),
      description: "Demo vehicle for the Hyundai export documentation system."
    }
  });

  console.log("Seed vehicle created or updated:");
  console.log(vehicle);
}

main()
  .catch((error: unknown) => {
    console.error("Seed operation failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });