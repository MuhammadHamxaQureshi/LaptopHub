import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

export async function addOrder(req, res, next) {
  try {
    const { productId, fullName, phoneNumber, deliveryAddress } = req.body || {};
    if (
      !mongoose.isValidObjectId(productId)
      || typeof fullName !== "string" || fullName.trim().length < 2
      || typeof phoneNumber !== "string" || phoneNumber.trim().length < 10
      || typeof deliveryAddress !== "string" || deliveryAddress.trim().length < 10
    ) {
      return res.status(400).json({ error: { message: "Invalid order details" } });
    }

    const product = await Product.findOne({ _id: productId, status: "Approved" });
    if (!product) return res.status(404).json({ error: { message: "Product not found or unavailable" } });

    const order = await Order.create({
      laptop: product.laptopName,
      product: product._id,
      customer: req.user.id,
      fullName: fullName.trim(),
      phoneNumber: phoneNumber.trim(),
      deliveryAddress: deliveryAddress.trim(),
    });

    return res.status(201).json({
      message: "Order placed successfully",
      data: { orderNumber: order.orderNumber },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getMyOrders(req, res, next) {
  try {
    const orders = await Order.find({ customer: req.user.id });
    return res.json(orders);
  } catch (error) {
    return next(error);
  }
}

export async function cancelOrder(req, res, next) {
  try {
    const orderNumber = typeof req.body?.orderNumber === "string"
      ? req.body.orderNumber.trim().toUpperCase()
      : "";
    if (!/^ORD-\d{4}$/.test(orderNumber)) {
      return res.status(400).json({ error: { message: "Invalid order number" } });
    }

    const result = await Order.deleteOne({ orderNumber, customer: req.user.id });
    if (!result.deletedCount) return res.status(404).json({ error: { message: "Order not found" } });
    return res.json({ message: "Order cancelled successfully" });
  } catch (error) {
    return next(error);
  }
}
