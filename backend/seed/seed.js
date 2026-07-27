// Seeds an initial admin user and a few categories.
// Run with: npm run seed  (after setting MONGO_URI in .env)
import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";
import Category from "../models/Category.js";

dotenv.config();

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const adminEmail = "admin@example.com";
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: "Admin",
      email: adminEmail,
      password: "admin123",
      role: "admin",
    });
    console.log(`Admin created: ${adminEmail} / admin123`);
  } else {
    console.log("Admin already exists, skipping");
  }

  const categories = ["Conference", "Workshop", "Concert", "Sports", "Networking", "Webinar"];
  for (const name of categories) {
    const exists = await Category.findOne({ name });
    if (!exists) await Category.create({ name });
  }
  console.log("Categories seeded");

  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
