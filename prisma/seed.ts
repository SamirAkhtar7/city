import "dotenv/config";

import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma-client/client.js";

// ✅ Adapter config (Prisma 7)
const adapter = new PrismaMariaDb({
  host: process.env.DATABASE_HOST!,
  user: process.env.DATABASE_USER!,
  password: process.env.DATABASE_PASSWORD!,
  database: process.env.DATABASE_NAME!,
});

const prisma = new PrismaClient({ adapter });

// 🔥 GST Code Mapping
const gstStateCodes = {
  JK: "01", HP: "02", PB: "03", CH: "04", UK: "05",
  HR: "06", DL: "07", RJ: "08", UP: "09", BR: "10",
  SK: "11", AR: "12", NL: "13", MN: "14", MZ: "15",
  TR: "16", ML: "17", AS: "18", WB: "19", JH: "20",
  OR: "21", CT: "22", MP: "23", GJ: "24", DH: "26",
  MH: "27", KA: "29", GA: "30", LD: "31", KL: "32",
  TN: "33", PY: "34", AN: "35", TG: "36", AP: "37",
  LA: "38",
};

async function main() {
  console.log("🚀 Starting GST-based state & city seed...");

  const countryCode = "IN";

  // 🔹 Fetch States
  const statesRes = await fetch(
    `https://top100movies-5f84e.web.app/city/states-by-countrycode?countrycode=${countryCode}`
  );

  const states = await statesRes.json();
  console.log(`📍 Total States Found: ${states.length}`);

  for (const stateData of states) {
    const gstCode =
      gstStateCodes[stateData.isoCode as keyof typeof gstStateCodes];

    if (!gstCode) {
      console.log(`⚠️ Skipping ${stateData.name} (No GST mapping)`);
      continue;
    }

    console.log(`\n🌍 Processing State: ${stateData.name} (${gstCode})`);

    // ✅ Upsert State
    const state = await prisma.state.upsert({
      where: { stateCode: gstCode },
      update: {
        stateName: stateData.name,
      },
      create: {
        stateName: stateData.name,
        stateCode: gstCode,
      },
    });

    // 🔹 Fetch Cities
    const citiesRes = await fetch(
      `https://top100movies-5f84e.web.app/city/cities-by-countrycode-and-statecode?countrycode=${countryCode}&statecode=${stateData.isoCode}`
    );

    const cities = await citiesRes.json();
    console.log(`   🏙 Cities Found: ${cities.length}`);

    // ✅ Prepare batch data
    const cityData = cities.map((city: any) => ({
      cityName: city.name,
      cityCode: `${gstCode}_${city.name}`
        .toUpperCase()
        .replace(/\s+/g, "_"),
      stateCode: state.stateCode, // 🔥 correct relation
    }));

    // ✅ Batch insert (FAST)
    await prisma.city.createMany({
      data: cityData,
      skipDuplicates: true,
    });

    console.log(`   ✅ Cities inserted for ${stateData.name}`);
  }

  console.log("\n🎉 GST-based seeding completed successfully!");
}

// 🔻 Execute
main()
  .then(async () => {
    await prisma.$disconnect();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error("❌ Seeding failed:", err);
    await prisma.$disconnect();
    process.exit(1);
  });