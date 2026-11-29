import mongoose from "mongoose";
import Product from "../models/Product.js";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function productFilter(req, body = {}) {
  const query = {};

  if (req.user?.accountType === "Admin") {
    if (body.status && body.status !== "All products") query.status = body.status;
  } else if (req.user?.accountType === "Shop Owner") {
    query.owner = req.user.id;
  } else {
    query.status = "Approved";
  }

  if (body.searchLaptop) query.laptopName = new RegExp(escapeRegex(body.searchLaptop), "i");
  if (body.searchProduct) {
    query.$or = [
      { laptopName: new RegExp(escapeRegex(body.searchProduct), "i") },
      { shopName: new RegExp(escapeRegex(body.searchProduct), "i") },
    ];
  }
  if (body.maximumBudget && Number.isFinite(Number(body.maximumBudget))) {
    query.price = { $lte: Number(body.maximumBudget) };
  }
  if (body.location && body.location !== "All locations") query.location = body.location;
  return query;
}

export async function addProduct(req, res, next) {
  try {
    const { laptopName, shopName, price, quantity, stock, condition, location } = req.body;
    if (!laptopName?.trim() || !Number.isFinite(Number(price)) || Number(price) <= 0) {
      return res.status(400).json({ error: { message: "Laptop name and a valid price are required" } });
    }

    const productData = {
      laptopName: laptopName.trim(),
      price: Number(price),
      status: req.user.accountType === "Admin" ? "Approved" : "Pending",
    };

    if (req.user.accountType === "Shop Owner") {
      productData.owner = req.user.id;
      if (quantity !== undefined) productData.quantity = Number(quantity);
      if (condition) productData.condition = condition;
    } else {
      if (shopName) productData.shopName = shopName.trim();
      if (location) productData.location = location;
      if (quantity !== undefined) productData.quantity = Number(quantity);
      if (stock !== undefined) productData.stock = Number(stock);
      if (condition) productData.condition = condition;
    }
    if (req.file) {
      productData.image = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
    }

    const product = await Product.create(productData);
    return res.status(201).json({ message: "Product added successfully", data: { product } });
  } catch (error) {
    return next(error);
  }
}

export async function getProducts(req, res, next) {
  try {
    const products = await Product.find({ status: "Approved" });
    return res.json(products);
  } catch (error) {
    return next(error);
  }
}

export async function getAdminProducts(req, res, next) {
  try {
    return res.json(await Product.find({}));
  } catch (error) {
    return next(error);
  }
}

export async function getMyProducts(req, res, next) {
  try {
    return res.json(await Product.find({ owner: req.user.id }));
  } catch (error) {
    return next(error);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const { productId, price, stock, status } = req.body || {};
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ error: { message: "A valid product ID is required" } });
    }

    const updates = {};
    if (price !== undefined) {
      if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
        return res.status(400).json({ error: { message: "A valid price is required" } });
      }
      updates.price = Number(price);
    }

    if (req.user.accountType === "Admin") {
      if (status !== undefined) {
        if (!["Approved", "Pending", "Suspended"].includes(status)) {
          return res.status(400).json({ error: { message: "Invalid product status" } });
        }
        updates.status = status;
      }
      if (stock !== undefined && Number.isFinite(Number(stock))) updates.stock = Number(stock);
    } else if (stock !== undefined) {
      if (!Number.isFinite(Number(stock)) || Number(stock) < 0) {
        return res.status(400).json({ error: { message: "A valid stock value is required" } });
      }
      updates.stock = Number(stock);
    }

    if (!Object.keys(updates).length) {
      return res.status(400).json({ error: { message: "No valid product changes were provided" } });
    }

    const filter = { _id: productId };
    if (req.user.accountType === "Shop Owner") filter.owner = req.user.id;
    const product = await Product.findOneAndUpdate(filter, updates, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ error: { message: "Product not found" } });
    return res.json({ message: "Product updated successfully", data: { product } });
  } catch (error) {
    return next(error);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const { productId } = req.body || {};
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ error: { message: "A valid product ID is required" } });
    }

    const filter = { _id: productId };
    if (req.user.accountType === "Shop Owner") filter.owner = req.user.id;
    const result = await Product.deleteOne(filter);
    if (!result.deletedCount) return res.status(404).json({ error: { message: "Product not found" } });
    return res.json({ message: "Product deleted successfully" });
  } catch (error) {
    return next(error);
  }
}

export async function searchProducts(req, res, next) {
  try {
    const products = await Product.find(productFilter(req, req.body));
    return res.json(products);
  } catch (error) {
    return next(error);
  }
}
