function logger(req, res, next) {
  const start = Date.now();

  // The status code is known only after the response has been sent.
  res.on('finish', () => {
    const timestamp = new Date().toISOString();
    const shortId = req.id.slice(0, 8);
    const duration = Date.now() - start;
    console.log(
      `[${timestamp}] ${shortId} ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`
    );
  });

  next();
}

module.exports = logger;
