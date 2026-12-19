// TODO: replace with real JWT validation

/**
 * @description Express middleware that allows a request only if its `x-api-key` header matches the configured API key, and otherwise responds with 401.
 * @param {import('express').Request} req - Incoming request.
 * @param {import('express').Response} res - Outgoing response.
 * @param {import('express').NextFunction} next - Passes control to the next handler.
 * @returns {void}
 */
function authenticate(req, res, next) {
  const apiKey = req.headers['x-api-key'];
  if (apiKey === (process.env.API_KEY || 'dev-key')) {
    return next();
  }
  res.status(401).json({ error: 'Unauthorized' });
}

module.exports = { authenticate };
