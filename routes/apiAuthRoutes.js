const express = require("express");

const {
  registerApiUser,
  loginApiUser,
  getCurrentApiUser,
  updateCurrentApiUser,
  updateCurrentApiPassword,
  logoutApiUser,
} = require("../controllers/apiAuthController");

const { apiProtect } = require("../middleware/apiAuthMiddleware");
const {
  validateApiRegister,
  validateApiLogin,
  validateApiProfile,
  validateApiPassword,
} = require("../middleware/apiValidationMiddleware");

const router = express.Router();

router.post("/register", validateApiRegister, registerApiUser);
router.post("/login", validateApiLogin, loginApiUser);
router.get("/me", apiProtect, getCurrentApiUser);
router.patch("/me", apiProtect, validateApiProfile, updateCurrentApiUser);
router.patch(
  "/password",
  apiProtect,
  validateApiPassword,
  updateCurrentApiPassword,
);
router.post("/logout", apiProtect, logoutApiUser);

module.exports = router;
