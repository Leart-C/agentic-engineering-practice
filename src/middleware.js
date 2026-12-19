// TODO: split into logger.js and error-handler.js

/**
 * @description Express middleware that logs the time, method and URL of each request.
 * @param {import('express').Request} req - Incoming request.
 * @param {import('express').Response} res - Outgoing response.
 * @param {import('express').NextFunction} next - Passes control to the next handler.
 * @returns {void}
 */
function requestLogger(req, res, next) {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
}

/**
 * @description Express error handler that logs the error and responds with its status and message as JSON.
 * @param {Error & {status?: number}} err - Error to handle; `status` defaults to 500.
 * @param {import('express').Request} req - Incoming request.
 * @param {import('express').Response} res - Outgoing response.
 * @param {import('express').NextFunction} next - Unused, but Express needs four parameters to recognize an error handler.
 * @returns {void}
 */
function errorHandler(err, req, res, next) {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
}

module.exports = { requestLogger, errorHandler };
