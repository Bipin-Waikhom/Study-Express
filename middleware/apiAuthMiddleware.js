const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { sendError } = require("../utils/apiResponse");

const getTokenFromRequest = (req) => {
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    return req.headers.authorization.split(" ")[1];
  }

  if (req.cookies && req.cookies.token) {
    return req.cookies.token;
  }

  return null;
};

const apiProtect = async (req, res, next) => {
  try {
    const token = getTokenFromRequest(req);

    if (!token) {
      return sendError(res, 401, "Not authorized. Token missing.");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.userId);

    if (!user) {
      return sendError(res, 401, "Not authorized. User not found.");
    }

    req.user = user;

    next();
  } catch (error) {
    return sendError(res, 401, "Not authorized. Invalid or expired token.");
  }
};

const apiLoadUser = async (req, res, next) => {
  try {
    const token = getTokenFromRequest(req);

    req.user = null;

    if (!token) {
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (user) {
      req.user = user;
    }

    next();
  } catch (error) {
    req.user = null;
    next();
  }
};

module.exports = {
  apiProtect,
  apiLoadUser,
};
