import "dotenv/config";
import mongoose from "mongoose";

const mode = process.argv[2] || "--dry-run";
const mappingPath = process.argv[3];

async function main() {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is required");
  if (!["--dry-run", "--apply"].includes(mode) || !mappingPath) {
    throw new Error("Usage: node scripts/mapLegacyOwnership.js --dry-run|--apply mappings.json");
  }
  if (mode === "--apply" && !process.argv.includes("--confirm-backup")) {
    throw new Error("--apply requires --confirm-backup");
  }

  const { default: fs } = await import("node:fs");
  const mappings = JSON.parse(fs.readFileSync(mappingPath, "utf8"));
  const productMappings = mappings.products || [];
  const orderMappings = mappings.orders || [];
  await mongoose.connect(process.env.MONGO_URI, { dbName: "LaptopHub" });

  try {
    const db = mongoose.connection.db;
    let validProducts = 0;
    let validOrders = 0;

    for (const mapping of productMappings) {
      const owner = await db.collection("users").findOne({
        _id: new mongoose.Types.ObjectId(mapping.ownerId),
        accountType: "Shop Owner",
      });
      const product = await db.collection("products").findOne({
        _id: new mongoose.Types.ObjectId(mapping.productId),
        $or: [{ owner: { $exists: false } }, { owner: null }],
      });
      if (!owner || !product) throw new Error("A product mapping references an invalid owner/product or an already-owned product");
      validProducts += 1;
    }

    for (const mapping of orderMappings) {
      const customer = await db.collection("users").findOne({
        _id: new mongoose.Types.ObjectId(mapping.customerId),
        accountType: "Customer",
      });
      const product = await db.collection("products").findOne({
        _id: new mongoose.Types.ObjectId(mapping.productId),
      });
      const order = await db.collection("orders").findOne({
        _id: new mongoose.Types.ObjectId(mapping.orderId),
        $and: [
          { $or: [{ customer: { $exists: false } }, { customer: null }] },
          { $or: [{ product: { $exists: false } }, { product: null }] },
        ],
      });
      if (!customer || !product || !order) throw new Error("An order mapping references an invalid record or an already-mapped order");
      validOrders += 1;
    }

    if (mode === "--apply") {
      for (const mapping of productMappings) {
        await db.collection("products").updateOne(
          { _id: new mongoose.Types.ObjectId(mapping.productId), $or: [{ owner: { $exists: false } }, { owner: null }] },
          { $set: { owner: new mongoose.Types.ObjectId(mapping.ownerId) } },
        );
      }
      for (const mapping of orderMappings) {
        await db.collection("orders").updateOne(
          {
            _id: new mongoose.Types.ObjectId(mapping.orderId),
            $and: [
              { $or: [{ customer: { $exists: false } }, { customer: null }] },
              { $or: [{ product: { $exists: false } }, { product: null }] },
            ],
          },
          {
            $set: {
              customer: new mongoose.Types.ObjectId(mapping.customerId),
              product: new mongoose.Types.ObjectId(mapping.productId),
            },
          },
        );
      }
    }

    console.log(`Validated product ownership mappings: ${validProducts}`);
    console.log(`Validated order ownership mappings: ${validOrders}`);
    console.log(mode === "--apply" ? "Explicit mappings applied." : "Read-only dry run; no database records were changed.");
  } finally {
    await mongoose.disconnect();
  }
}

main().catch(async () => {
  console.error("Ownership mapping failed. No personal data or database details were printed.");
  if (mongoose.connection.readyState) await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
