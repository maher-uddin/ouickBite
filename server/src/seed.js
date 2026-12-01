import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "./models/Product.js";

dotenv.config();
const products = [
  { name: "Classic Margherita", description: "Mozzarella, basil and our slow-cooked tomato sauce.", category: "Pizza", price: 249, image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=900", popular: true },
  { name: "Farmhouse Pizza", description: "Onion, capsicum, mushrooms and golden cheese.", category: "Pizza", price: 329, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900", popular: true },
  { name: "Crispy Chicken Burger", description: "Crunchy chicken, lettuce and house burger sauce.", category: "Burgers", price: 199, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900", popular: true },
  { name: "Veggie Supreme Burger", description: "Grilled veggie patty with fresh, crisp toppings.", category: "Burgers", price: 169, image: "https://images.unsplash.com/photo-1520072959219-c595dc870360?w=900" },
  { name: "Paneer Tikka Bowl", description: "Smoky paneer, fragrant rice and mint yogurt.", category: "Bowls", price: 229, image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=900" },
  { name: "Chicken Rice Bowl", description: "Seasoned chicken, rice and crunchy vegetables.", category: "Bowls", price: 259, image: "https://images.unsplash.com/photo-1547592180-85f173990554?w=900" },
  { name: "Chocolate Brownie", description: "Warm chocolate brownie with a fudgy centre.", category: "Desserts", price: 119, image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=900" },
  { name: "Strawberry Cheesecake", description: "Creamy cheesecake topped with strawberry.", category: "Desserts", price: 149, image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=900" },
  { name: "Iced Lemon Tea", description: "Freshly brewed tea with lemon and ice.", category: "Drinks", price: 79, image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=900" }
];

try {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/quickbite");
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log(`Seeded ${products.length} menu items`);
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
