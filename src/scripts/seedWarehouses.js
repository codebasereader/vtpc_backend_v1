// Loads the client's warehouse list (and the taluks it needs) without touching any other collection.
// Safe to re-run: warehouses are matched by name, taluks by name + district.
const { connectDb } = require("../config/db");
const { Warehouse, Taluk, District } = require("../models");
const { warehouses } = require("../seed/warehouseData");

async function main() {
  await connectDb();

  const knownDistricts = new Set((await District.find().select("slug")).map((d) => d.slug));
  const taluksByKey = new Map();
  for (const row of warehouses) {
    if (!knownDistricts.has(row.district)) throw new Error(`Unknown district slug "${row.district}" for ${row.name}`);
    const key = `${row.district}|${row.taluk}`;
    if (taluksByKey.has(key)) continue;
    const taluk = await Taluk.findOneAndUpdate(
      { name: row.taluk, district: row.district },
      { name: row.taluk, district: row.district },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    taluksByKey.set(key, taluk);
  }

  for (const row of warehouses) {
    const taluk = taluksByKey.get(`${row.district}|${row.taluk}`);
    await Warehouse.findOneAndUpdate(
      { name: row.name },
      { name: row.name, type: row.type, district: row.district, taluk: String(taluk.id), address: row.address },
      { upsert: true, setDefaultsOnInsert: true }
    );
  }
  console.log(`Warehouse: ${warehouses.length} rows upserted, ${taluksByKey.size} taluks ensured.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
