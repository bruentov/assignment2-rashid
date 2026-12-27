function errorHandler(err, req, res, next) {
  const requestId = req.id || null;

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: {
        status: 400,
        message: 'Invalid JSON in request body'
      }
    });
  }

  const status = Number.isInteger(err.status) ? err.status : 500;
  if (status >= 400 && status < 500) {
    return res.status(status).json({
      error: {
        status,
        message: err.message || 'Request error'
      }
    });
  }

  console.error(`[${requestId}]`, err);

  return res.status(500).json({
    error: {
      status: 500,
      message: 'Internal server error',
      requestId
    }
  });
}

module.exports = errorHandler;