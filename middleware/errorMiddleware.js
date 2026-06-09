const isApiRequest = (req) => {
  return (
    req.originalUrl.startsWith("/api") ||
    req.headers.accept?.includes("application/json")
  );
};

const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Server error";

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((error) => error.message)
      .join(", ");
  }

  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource ID.";
  }

  if (err.code === 11000) {
    statusCode = 400;
    message = `Duplicate value for ${Object.keys(err.keyValue).join(", ")}.`;
  }

  if (isApiRequest(req)) {
    return res.status(statusCode).json({
      success: false,
      message:
        process.env.NODE_ENV === "production" && statusCode === 500
          ? "Something went wrong."
          : message,
    });
  }

  return res.status(statusCode).render("error", {
    title: "Error",
    statusCode,
    message:
      process.env.NODE_ENV === "production" && statusCode === 500
        ? "Something went wrong"
        : message,
  });
};

module.exports = {
  notFound,
  errorHandler,
};
