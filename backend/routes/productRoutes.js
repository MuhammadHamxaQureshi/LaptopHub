import express from "express";
import {
  addProduct,
  deleteProduct,
  getAdminProducts,
  getMyProducts,
  getProducts,
  searchProducts,
  updateProduct,
} from "../controllers/productController.js";
import { authenticate, optionalAuthenticate } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/authorizeMiddleware.js";
import { uploadProductImage } from "../middleware/productImageUpload.js";

const router = express.Router();

function handleProductImageUpload(req, res, next) {
  uploadProductImage(req, res, (error) => {
    if (!error) return next();
    const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    return res.status(status).json({ error: { message: error.message } });
  });
}

router.get("/", getProducts);
router.get("/admin", authenticate, authorize("Admin"), getAdminProducts);
router.get("/mine", authenticate, authorize("Shop Owner"), getMyProducts);
router.post("/search", optionalAuthenticate, searchProducts);
router.post(
  "/add",
  authenticate,
  authorize("Admin", "Shop Owner"),
  handleProductImageUpload,
  addProduct,
);
router.post("/update", authenticate, authorize("Admin", "Shop Owner"), updateProduct);
router.post("/delete", authenticate, authorize("Admin", "Shop Owner"), deleteProduct);

export default router;
