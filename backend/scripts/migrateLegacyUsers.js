import "dotenv/config";
import bcrypt from "bcrypt";
import mongoose from "mongoose";

const apply = process.argv.includes("--apply-password-hash");
const confirmBackup = process.argv.includes("--confirm-backup");
const bcryptHashPattern = /^\$2[aby]\$\d\d\$[./A-Za-z0-9]{53}$/;

async function main() {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is required");
  if (apply && !confirmBackup) {
    throw new Error("Applying password hashes also requires --confirm-backup");
  }

  await mongoose.connect(process.env.MONGO_URI, { dbName: "LaptopHub" });
  try {
    const users = await mongoose.connection.db.collection("users")
      .find({}, { projection: { email: 1, password: 1 } }).toArray();
    const emails = new Map();
    let alreadyHashed = 0;
    let plaintext = 0;
    let tooLongToHash = 0;
    let duplicateEmails = 0;

    for (const user of users) {
      const email = typeof user.email === "string" ? user.email.trim().toLowerCase() : "";
      if (email) emails.set(email, (emails.get(email) || 0) + 1);
      if (typeof user.password === "string" && bcryptHashPattern.test(user.password)) {
        alreadyHashed += 1;
        continue;
      }

      if (typeof user.password !== "string" || Buffer.byteLength(user.password, "utf8") > 72) {
        tooLongToHash += 1;
        continue;
      }

      plaintext += 1;
      if (apply) {
        const password = await bcrypt.hash(user.password, 12);
        await mongoose.connection.db.collection("users").updateOne(
          { _id: user._id, password: user.password },
          { $set: { password } },
        );
      }
    }

    duplicateEmails = [...emails.values()].filter((count) => count > 1).length;
    console.log(`User records inspected: ${users.length}`);
    console.log(`Already bcrypt-hashed: ${alreadyHashed}`);
    console.log(`Plaintext passwords${apply ? " migrated" : " requiring explicit migration"}: ${plaintext}`);
    console.log(`Passwords skipped (over 72 UTF-8 bytes or invalid type): ${tooLongToHash}`);
    console.log(`Duplicate normalized-email groups: ${duplicateEmails}`);
    console.log(apply ? "Password hash migration completed." : "Read-only dry run; no database records were changed.");
  } finally {
    await mongoose.disconnect();
  }
}

main().catch(async () => {
  console.error("Legacy user inspection failed. No credentials or database details were printed.");
  if (mongoose.connection.readyState) await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
