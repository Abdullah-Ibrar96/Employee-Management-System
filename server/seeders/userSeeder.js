import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";

import User from "../models/User.js";

dotenv.config();

const users = [
  {
    name: "Employee Five",
    email: "admin@gmail.com",
    role: "admin",
  },
  {
    name: "Employee Four",
    email: "employee4@gmail.com",
    role: "employee",
  },
  {
    name: "Employee Three",
    email: "employee3@gmail.com",
    role: "employee",
  },
  {
    name: "Employee One",
    email: "employee1@gmail.com",
    role: "employee",
  },
  {
    name: "Employee Two",
    email: "employee2@gmail.com",
    role: "employee",
  },
];

const seedUsers = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected");

    // Delete existing users
    await User.deleteMany();

    // Hash password once
    const hashedPassword = await bcrypt.hash("123456", 10);

    // Attach the same hashed password to every user
    const usersWithPassword = users.map((user) => ({
      ...user,
      password: hashedPassword,
    }));

    // Insert all users
    await User.insertMany(usersWithPassword);

    console.log("=================================");
    console.log("Users seeded successfully!");
    console.log("=================================");
    console.log("Login Credentials:");
    console.log("Password: 123456");
    console.log("---------------------------------");

    users.forEach((user) => {
      console.log(`${user.role.toUpperCase()}`);
      console.log(`Email : ${user.email}`);
      console.log("Password : 123456");
      console.log("---------------------------------");
    });

    process.exit(0);
  } catch (error) {
    console.error("Seeder Error:", error.message);
    process.exit(1);
  }
};

seedUsers();