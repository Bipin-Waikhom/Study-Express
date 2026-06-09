const express = require("express");

const {
  getHome,
  getProjectGuidelines,
  getRegister,
  registerUser,
  getLogin,
  loginUser,
  getDashboard,
  getProfile,
  updateProfile,
  updatePassword,
  logoutUser,
} = require("../controllers/authController");

const { protect, requireGuest } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getHome);
router.get("/project-guidelines", getProjectGuidelines);

router.get("/register", requireGuest, getRegister);
router.post("/register", requireGuest, registerUser);

router.get("/login", requireGuest, getLogin);
router.post("/login", requireGuest, loginUser);

router.get("/dashboard", protect, getDashboard);

router.get("/profile", protect, getProfile);
router.post("/profile", protect, updateProfile);
router.post("/profile/password", protect, updatePassword);

router.post("/logout", protect, logoutUser);

module.exports = router;
