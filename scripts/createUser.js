require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../models/User");

const createUser = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const userData = {
      name: "Study User",
      email: "bipinwaikhom726@gmail.com",
      password: "12345678",
      role: "admin",
    };

    const existingUser = await User.findOne({ email: userData.email });

    if (existingUser) {
      existingUser.name = userData.name;
      existingUser.role = userData.role;
      existingUser.password = userData.password;
      await existingUser.save();
      console.log("User updated successfully.");
    } else {
      await User.create(userData);
      console.log("User created successfully.");
    }

    console.log(`Email: ${userData.email}`);
    console.log(`Password: ${userData.password}`);
    console.log(`Role: ${userData.role}`);

    process.exit(0);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
};

createUser();
