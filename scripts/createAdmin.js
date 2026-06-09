require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../models/User");

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const adminData = {
      name: "Study Admin",
      email: "admin@Study.com",
      password: "123456",
      role: "admin",
    };

    const existingAdmin = await User.findOne({
      email: adminData.email,
    }).select("+password");

    if (existingAdmin) {
      existingAdmin.name = adminData.name;
      existingAdmin.role = "admin";

      if (!existingAdmin.password) {
        existingAdmin.password = adminData.password;
      }

      await existingAdmin.save();

      console.log("Admin user updated successfully.");
    } else {
      await User.create(adminData);

      console.log("Admin user created successfully.");
    }

    console.log("Email: admin@Study.com");
    console.log("Password: 123456");

    process.exit(0);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
};

createAdmin();

