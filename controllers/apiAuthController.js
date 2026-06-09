const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess, sendError } = require("../utils/apiResponse");

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const clearCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
};

const formatUser = (user) => {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};

const registerApiUser = asyncHandler(async (req, res) => {
  const name = req.body.name?.trim();
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;

  if (!name || !email || !password) {
    return sendError(res, 400, "Name, email, and password are required.");
  }

  if (password.length < 6) {
    return sendError(res, 400, "Password must be at least 6 characters long.");
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    return sendError(res, 400, "Email is already registered.");
  }

  const user = await User.create({
    name,
    email,
    password,
  });

  const token = generateToken(user._id);

  res.cookie("token", token, cookieOptions);

  return sendSuccess(res, 201, "User registered successfully.", {
    user: formatUser(user),
    token,
  });
});

const loginApiUser = asyncHandler(async (req, res) => {
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;

  if (!email || !password) {
    return sendError(res, 400, "Email and password are required.");
  }

  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    return sendError(res, 401, "Invalid email or password.");
  }

  const isMatch = await user.matchPassword(password);

  if (!isMatch) {
    return sendError(res, 401, "Invalid email or password.");
  }

  const token = generateToken(user._id);

  res.cookie("token", token, cookieOptions);

  return sendSuccess(res, 200, "User logged in successfully.", {
    user: formatUser(user),
    token,
  });
});

const getCurrentApiUser = asyncHandler(async (req, res) => {
  return sendSuccess(res, 200, "Current user fetched successfully.", {
    user: formatUser(req.user),
  });
});

const updateCurrentApiUser = asyncHandler(async (req, res) => {
  const name = req.body.name?.trim();
  const email = req.body.email?.trim().toLowerCase();

  if (!name || !email) {
    return sendError(res, 400, "Name and email are required.");
  }

  const existingUser = await User.findOne({
    email,
    _id: { $ne: req.user._id },
  });

  if (existingUser) {
    return sendError(res, 400, "Email is already used by another account.");
  }

  req.user.name = name;
  req.user.email = email;

  await req.user.save();

  return sendSuccess(res, 200, "Profile updated successfully.", {
    user: formatUser(req.user),
  });
});

const updateCurrentApiPassword = asyncHandler(async (req, res) => {
  const currentPassword = req.body.currentPassword;
  const newPassword = req.body.newPassword;
  const confirmPassword = req.body.confirmPassword;

  if (!currentPassword || !newPassword || !confirmPassword) {
    return sendError(res, 400, "All password fields are required.");
  }

  if (newPassword.length < 6) {
    return sendError(res, 400, "New password must be at least 6 characters long.");
  }

  if (newPassword !== confirmPassword) {
    return sendError(res, 400, "New password and confirm password must match.");
  }

  const user = await User.findById(req.user._id).select("+password");
  const isMatch = await user.matchPassword(currentPassword);

  if (!isMatch) {
    return sendError(res, 400, "Current password is incorrect.");
  }

  user.password = newPassword;
  await user.save();

  return sendSuccess(res, 200, "Password updated successfully.");
});

const logoutApiUser = asyncHandler(async (req, res) => {
  res.clearCookie("token", clearCookieOptions);

  return sendSuccess(res, 200, "User logged out successfully.");
});

module.exports = {
  registerApiUser,
  loginApiUser,
  getCurrentApiUser,
  updateCurrentApiUser,
  updateCurrentApiPassword,
  logoutApiUser,
};
