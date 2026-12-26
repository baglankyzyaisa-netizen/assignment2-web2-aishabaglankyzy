// Works with any model function that takes (data, isPartial) and returns { errors, clean }.
function validate(validator, { partial = false } = {}) {
  return (req, res, next) => {
    const { errors, clean } = validator(req.body, partial);

    if (errors.length > 0) {
      return res.status(400).json({
        error: { status: 400, message: 'Validation failed', details: errors },
      });
    }

    req.body = clean;
    next();
  };
}

module.exports = validate;
