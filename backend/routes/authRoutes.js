import express from "express";
import { loginUser, registerUser } from "../controllers/authController.js";
import { authRateLimit } from "../middleware/rateLimits.js";

const router = express.Router();

router.post("/register", authRateLimit, registerUser);
router.post("/login", authRateLimit, loginUser);

export default router;
