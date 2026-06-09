require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../models/User");
const Course = require("../models/Course");

const seedCourses = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const admin = await User.findOne({ role: "admin" });

    if (!admin) {
      throw new Error("Create an admin first with npm run create-admin.");
    }

    await Course.deleteMany({});

    await Course.insertMany([
      {
        title: "Express.js Authentication",
        description: "Build register, login, logout, cookies, JWT, and protected routes.",
        price: 3999,
        category: "backend",
        level: "beginner",
        duration: "3 weeks",
        isPublished: true,
        createdBy: admin._id,
      },
      {
        title: "MongoDB Aggregation Masterclass",
        description: "Learn grouping, projections, lookups, sorting, and analytics APIs.",
        price: 4999,
        category: "database",
        level: "intermediate",
        duration: "2 weeks",
        isPublished: true,
        createdBy: admin._id,
      },
      {
        title: "REST API Architecture",
        description: "Design clean JSON APIs with validation, errors, filtering, and pagination.",
        price: 5999,
        category: "api",
        level: "intermediate",
        duration: "4 weeks",
        isPublished: false,
        createdBy: admin._id,
      },
    ]);

    console.log("Courses seeded successfully.");
    process.exit(0);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
};

seedCourses();
