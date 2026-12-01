import { Router } from "express";
import Product from "../models/Product.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const filter = { available: true };
    if (req.query.category && req.query.category !== "All") filter.category = req.query.category;
    if (req.query.q) filter.name = { $regex: req.query.q, $options: "i" };
    const products = await Product.find(filter).sort({ popular: -1, name: 1 });
    res.json(products);
  } catch (error) { next(error); }
});

export default router;
