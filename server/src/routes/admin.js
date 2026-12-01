import { Router } from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";

const router = Router();
const requireAdmin = (req, res, next) => {
  if (!process.env.ADMIN_KEY || req.headers["x-admin-key"] !== process.env.ADMIN_KEY) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
};

router.get("/orders", requireAdmin, async (_req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(100);
    res.json(orders);
  } catch (error) { next(error); }
});

router.patch("/orders/:id/status", requireAdmin, async (req, res, next) => {
  try {
    const allowed = ["Placed", "Preparing", "Out for delivery", "Delivered", "Cancelled"];
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid order ID." });
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Invalid status." });
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
    if (!order) return res.status(404).json({ message: "Order not found." });
    res.json(order);
  } catch (error) { next(error); }
});

export default router;
