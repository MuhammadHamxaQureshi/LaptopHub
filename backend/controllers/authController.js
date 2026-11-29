import bcrypt from "bcrypt";
import { randomBytes } from "node:crypto";
import User from "../models/User.js";
import { signAccessToken } from "../utils/tokens.js";

const publicAccountTypes = ["Customer", "Shop Owner"];
const bcryptMaximumBytes = 72;
const dummyPasswordHash = bcrypt.hashSync(randomBytes(32).toString("hex"), 12);

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function safeUser(user) {
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
    accountType: user.accountType,
  };
}

export async function registerUser(req, res, next) {
  try {
    const { fullName, email, password, accountType } = req.body || {};
    if (
      typeof fullName !== "string" || fullName.trim().length < 2
      || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      || typeof password !== "string" || password.length < 8
      || Buffer.byteLength(password, "utf8") > bcryptMaximumBytes
      || !publicAccountTypes.includes(accountType)
    ) {
      return res.status(400).json({ error: { message: "Invalid registration details" } });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: new RegExp(`^${escapeRegex(normalizedEmail)}$`, "i") })) {
      return res.status(409).json({ error: { message: "Email already exists" } });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      accountType,
    });

    return res.status(201).json({
      message: "Registration successful",
      data: { user: safeUser(user) },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: { message: "Email already exists" } });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ error: { message: "Invalid registration details" } });
    }
    return next(error);
  }
}

export async function loginUser(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (
      typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      || typeof password !== "string" || Buffer.byteLength(password, "utf8") > bcryptMaximumBytes
    ) {
      return res.status(401).json({ error: { message: "Invalid email or password" } });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    const passwordMatches = user
      ? await bcrypt.compare(password, user.password)
      : await bcrypt.compare(password, dummyPasswordHash);

    if (!user || !passwordMatches) {
      return res.status(401).json({ error: { message: "Invalid email or password" } });
    }

    const accessToken = signAccessToken(user);
    return res.json({
      message: "Login successful",
      data: { accessToken, user: safeUser(user) },
    });
  } catch (error) {
    return next(error);
  }
}
