import "dotenv/config";
import bcrypt from "bcrypt";
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import mongoose from "mongoose";
import User from "../models/User.js";

function readHidden(prompt) {
  return new Promise((resolve, reject) => {
    if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
      reject(new Error("Run this command in an interactive terminal"));
      return;
    }

    stdout.write(prompt);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    let value = "";

    function finish(error) {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.removeListener("data", onData);
      stdout.write("\n");
      if (error) reject(error);
      else resolve(value);
    }

    function onData(chunk) {
      for (const character of chunk) {
        if (character === "\u0003") return finish(new Error("Cancelled"));
        if (character === "\r" || character === "\n") return finish();
        if (character === "\u007f" || character === "\b") value = value.slice(0, -1);
        else if (character >= " ") value += character;
      }
    }

    stdin.on("data", onData);
  });
}

async function main() {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is required");

  const prompt = readline.createInterface({ input: stdin, output: stdout });
  const email = (await prompt.question("Admin email: ")).trim().toLowerCase();
  prompt.close();

  const password = await readHidden("New admin password (hidden): ");
  const confirmation = await readHidden("Confirm new password (hidden): ");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address");
  if (password !== confirmation) throw new Error("Passwords do not match");
  if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("Password must be at least 8 characters and no more than 72 UTF-8 bytes");
  }

  await mongoose.connect(process.env.MONGO_URI, { dbName: "LaptopHub" });
  try {
    const user = await User.findOne({ email, accountType: "Admin" });
    if (!user) throw new Error("No Admin account exists with that email");
    user.password = await bcrypt.hash(password, 12);
    await user.save();
    console.log("Admin password updated. Password was not displayed or logged.");
  } finally {
    await mongoose.disconnect();
  }
}

main().catch(async () => {
  console.error("Admin password reset failed. Check input, environment configuration, and database access.");
  if (mongoose.connection.readyState) await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
