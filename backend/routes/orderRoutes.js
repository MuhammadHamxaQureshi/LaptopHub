import express from "express";
import { addOrder, cancelOrder, getMyOrders } from "../controllers/orderController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/authorizeMiddleware.js";

const router = express.Router();

router.use(authenticate, authorize("Customer"));
router.get("/mine", getMyOrders);
router.post("/place", addOrder);
router.post("/cancel", cancelOrder);

export default router;
