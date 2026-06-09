require("dotenv").config();

const path = require("path");
const express = require("express");
const cookieParser = require("cookie-parser");

const authRoutes = require("./routes/authRoutes");
const apiAuthRoutes = require("./routes/apiAuthRoutes");
const apiCourseRoutes = require("./routes/apiCourseRoutes");
const adminRoutes = require("./routes/adminRoutes");
const coursePageRoutes = require("./routes/coursePageRoutes");
const docsRoutes = require("./routes/docsRoutes");

const { loadUser } = require("./middleware/authMiddleware");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");
const requestLogger = require("./middleware/requestLogger");
const {
  securityHeaders,
  cors,
  createRateLimiter,
} = require("./middleware/securityMiddleware");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cookieParser());
app.use(requestLogger);
app.use(securityHeaders);
app.use(cors);

app.use(loadUser);

app.use("/api", createRateLimiter({ max: 120 }));
app.use("/api/auth", apiAuthRoutes);
app.use("/api/courses", apiCourseRoutes);

app.use(adminRoutes);
app.use(docsRoutes);
app.use(coursePageRoutes);
app.use("/", authRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
