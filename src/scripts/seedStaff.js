// Loads the official org chart + Governing Council (English + Kannada) without touching any other collection.
// Matches existing rows by (group, order) so uploaded photos are kept; rows beyond the list are removed.
const { connectDb } = require("../config/db");
const { StaffMember } = require("../models");
const { staff } = require("../seed/staffData");

async function main() {
  await connectDb();
  for (const row of staff) {
    await StaffMember.findOneAndUpdate({ group: row.group, order: row.order }, row, { upsert: true, setDefaultsOnInsert: true });
  }
  for (const group of ["org-chart", "governing-council"]) {
    const max = Math.max(...staff.filter((r) => r.group === group).map((r) => r.order));
    const removed = await StaffMember.deleteMany({ group, order: { $gt: max } });
    if (removed.deletedCount) console.log(`${group}: removed ${removed.deletedCount} extra row(s)`);
  }
  console.log(`StaffMember: ${staff.length} rows upserted.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
