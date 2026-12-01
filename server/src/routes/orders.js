import { Router } from "express";
import mongoose from "mongoose";
import Product from "../models/Product.js";
import Order from "../models/Order.js";

const router = Router();

router.post("/", async (req, res, next) => {
  try {
    const { customer, items } = req.body;
    if (!customer?.name?.trim() || !/^\+?[0-9\s-]{8,15}$/.test(customer.phone || "") || !customer.address?.trim()) {
      return res.status(400).json({ message: "Enter a valid name, phone number and delivery address." });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty." });
    }

    // Never trust prices sent by the browser: look up current prices in MongoDB.
    const ids = items.map(item => item.productId);
    if (ids.some(id => !mongoose.isValidObjectId(id))) {
      return res.status(400).json({ message: "Invalid product in cart." });
    }
    const products = await Product.find({ _id: { $in: ids }, available: true });
    const productMap = new Map(products.map(product => [String(product._id), product]));
    const normalized = [];
    for (const item of items) {
      const product = productMap.get(String(item.productId));
      const quantity = Number(item.quantity);
      if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        return res.status(400).json({ message: "One or more cart items are unavailable or invalid." });
      }
      normalized.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity
      });
    }
    const subtotal = normalized.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const deliveryFee = subtotal >= 499 ? 0 : 30;
    const order = await Order.create({
      customer: {
        name: customer.name.trim(),
        phone: customer.phone.trim(),
        address: customer.address.trim()
      },
      items: normalized,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee
    });
    res.status(201).json({ message: "Order placed successfully", order });
  } catch (error) { next(error); }
});

router.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid order ID." });
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found." });
    res.json(order);
  } catch (error) { next(error); }
});

export default router;
