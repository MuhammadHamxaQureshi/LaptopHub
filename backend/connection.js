import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";

dotenv.config();

const backendDirectory = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const clientOrigins = [clientOrigin];
const parsedClientOrigin = new URL(clientOrigin);
if (parsedClientOrigin.hostname === "localhost" || parsedClientOrigin.hostname === "127.0.0.1") {
  parsedClientOrigin.hostname = parsedClientOrigin.hostname === "localhost" ? "127.0.0.1" : "localhost";
  clientOrigins.push(parsedClientOrigin.origin);
}

app.use(cors({ origin: clientOrigins }));
app.use(express.json({ limit: "1mb" }));
app.use("/uploads", express.static(path.join(backendDirectory, "uploads")));

app.use("/auth", authRoutes);
app.use("/products", productRoutes);
app.use("/orders", orderRoutes);
app.use("/profile", profileRoutes);

app.use((req, res) => {
  res.status(404).json({ error: { message: "Route not found" } });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: { message: "Invalid JSON request body" } });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: { message: "Request body is too large" } });
  }
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ error: { message: "Invalid request data" } });
  }

  console.error("Request failed:", error.name || "Error");
  return res.status(500).json({ error: { message: "Unexpected server error" } });
});

export async function startServer() {
  const { MONGO_URI, JWT_SECRET, CLIENT_ORIGIN, PORT = "3000" } = process.env;
  if (!MONGO_URI || !JWT_SECRET || !CLIENT_ORIGIN) {
    throw new Error("MONGO_URI, JWT_SECRET, and CLIENT_ORIGIN must be configured");
  }
  if (Buffer.byteLength(JWT_SECRET) < 32) {
    throw new Error("JWT_SECRET must be at least 32 bytes");
  }

  await mongoose.connect(MONGO_URI, { dbName: "LaptopHub" });
  const server = app.listen(Number(PORT), () => {
    console.log(`LaptopHub API listening on port ${PORT}`);
  });
  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  startServer().catch((error) => {
    console.error("Server startup failed. Check required environment configuration.");
    if (process.env.NODE_ENV !== "production") console.error(error.message);
    process.exitCode = 1;
  });
}

export default app;
