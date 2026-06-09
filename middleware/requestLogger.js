const requestLogger = (req, res, next) => {
  const startedAt = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - startedAt;
    const status = res.statusCode;
    const method = req.method;
    const url = req.originalUrl;

    console.log(`${method} ${url} ${status} ${duration}ms`);
  });

  next();
};

module.exports = requestLogger;
