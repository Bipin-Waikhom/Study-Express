const jwt = require("jsonwebtoken");
const User = require("../models/User");

const loadUser = async (req, res, next) => {
  try {
    const token = req.cookies.token;

    req.user = null;
    res.locals.user = null;

    if (!token) {
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      res.clearCookie("token");
      return next();
    }

    req.user = user;
    res.locals.user = user;

    next();
  } catch (error) {
    req.user = null;
    res.locals.user = null;
    res.clearCookie("token");
    next();
  }
};

const protect = (req, res, next) => {
  if (!req.user) {
    return res.redirect("/login");
  }

  next();
};

const requireGuest = (req, res, next) => {
  if (req.user) {
    return res.redirect("/dashboard");
  }

  next();
};

module.exports = {
  loadUser,
  protect,
  requireGuest,
};
