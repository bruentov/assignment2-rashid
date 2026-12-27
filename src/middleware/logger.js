function logger(req, res, next) {
  const start = Date.now();
  const shortId = (req.id || '00000000').slice(0, 8);

  res.on('finish', () => {
    const duration = Date.now() - start;
    const timestamp = new Date().toISOString();
    console.log(
      `[${timestamp}] ${shortId} ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`
    );
  });

  next();
}

module.exports = logger;