import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcrypt";

import User from "./src/models/User.js";

dotenv.config();

const seedUser = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const username = "atharva";
    const password = "password123";

    const existingUser = await User.findOne({ username });

    if (existingUser) {
      console.log("User already exists.");
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      username,
      password: hashedPassword,
    });

    console.log("✅ User created successfully");
    console.log("Username:", username);
    console.log("Password:", password);
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

seedUser();
