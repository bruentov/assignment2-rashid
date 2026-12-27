function validate(validatorFn) {
  return (req, res, next) => {
    const details = validatorFn(req.body);
    if (details.length > 0) {
      return res.status(400).json({
        error: {
          status: 400,
          message: 'Validation failed',
          details
        }
      });
    }
    return next();
  };
}

module.exports = validate;