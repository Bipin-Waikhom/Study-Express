const { sendError } = require("../utils/apiResponse");
const { validateCourseData } = require("../utils/courseUtils");

const isBlank = (value) => {
  return value === undefined || value === null || String(value).trim() === "";
};

const validateApiRegister = (req, res, next) => {
  const errors = [];

  req.body.name = req.body.name?.trim();
  req.body.email = req.body.email?.trim().toLowerCase();

  if (isBlank(req.body.name)) {
    errors.push("Name is required.");
  }

  if (isBlank(req.body.email)) {
    errors.push("Email is required.");
  }

  if (isBlank(req.body.password)) {
    errors.push("Password is required.");
  } else if (req.body.password.length < 6) {
    errors.push("Password must be at least 6 characters long.");
  }

  if (errors.length > 0) {
    return sendError(res, 400, "Validation failed.", errors);
  }

  next();
};

const validateApiLogin = (req, res, next) => {
  const errors = [];

  req.body.email = req.body.email?.trim().toLowerCase();

  if (isBlank(req.body.email)) {
    errors.push("Email is required.");
  }

  if (isBlank(req.body.password)) {
    errors.push("Password is required.");
  }

  if (errors.length > 0) {
    return sendError(res, 400, "Validation failed.", errors);
  }

  next();
};

const validateApiProfile = (req, res, next) => {
  const errors = [];

  req.body.name = req.body.name?.trim();
  req.body.email = req.body.email?.trim().toLowerCase();

  if (isBlank(req.body.name)) {
    errors.push("Name is required.");
  }

  if (isBlank(req.body.email)) {
    errors.push("Email is required.");
  }

  if (errors.length > 0) {
    return sendError(res, 400, "Validation failed.", errors);
  }

  next();
};

const validateApiPassword = (req, res, next) => {
  const errors = [];

  if (isBlank(req.body.currentPassword)) {
    errors.push("Current password is required.");
  }

  if (isBlank(req.body.newPassword)) {
    errors.push("New password is required.");
  } else if (req.body.newPassword.length < 6) {
    errors.push("New password must be at least 6 characters long.");
  }

  if (isBlank(req.body.confirmPassword)) {
    errors.push("Confirm password is required.");
  }

  if (
    req.body.newPassword &&
    req.body.confirmPassword &&
    req.body.newPassword !== req.body.confirmPassword
  ) {
    errors.push("New password and confirm password must match.");
  }

  if (errors.length > 0) {
    return sendError(res, 400, "Validation failed.", errors);
  }

  next();
};

const validateApiCourseCreate = (req, res, next) => {
  const errors = validateCourseData(req.body);

  if (errors.length > 0) {
    return sendError(res, 400, "Course validation failed.", errors);
  }

  next();
};

const validateApiCourseUpdate = (req, res, next) => {
  const errors = validateCourseData(req.body, { partial: true });

  if (errors.length > 0) {
    return sendError(res, 400, "Course validation failed.", errors);
  }

  next();
};

module.exports = {
  validateApiRegister,
  validateApiLogin,
  validateApiProfile,
  validateApiPassword,
  validateApiCourseCreate,
  validateApiCourseUpdate,
};
