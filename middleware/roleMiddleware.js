const { sendError } = require("../utils/apiResponse");

const adminOnly = (req, res, next) => {
  if (!req.user) {
    return res.redirect("/login");
  }

  if (req.user.role !== "admin") {
    const error = new Error("Access denied. Admins only.");
    error.statusCode = 403;
    return next(error);
  }

  next();
};

const apiAdminOnly = (req, res, next) => {
  if (!req.user) {
    return sendError(res, 401, "Not authorized. User missing.");
  }

  if (req.user.role !== "admin") {
    return sendError(res, 403, "Access denied. Admins only.");
  }

  next();
};

module.exports = {
  adminOnly,
  apiAdminOnly,
};
