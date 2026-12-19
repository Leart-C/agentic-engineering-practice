const PORT = process.env.PORT || 3000;
const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;
const VALID_TASK_STATUSES = ['active', 'completed', 'archived'];
const EMAIL_FROM = 'noreply@taskr.io';

// These helpers belong in utils.js but ended up here
/**
 * @description Builds an error response body from a message and a code.
 * @param {string} message - Error message.
 * @param {string|number} code - Error code.
 * @returns {{error: string, code: (string|number)}} The error body.
 */
function formatError(message, code) {
  return { error: message, code };
}

/**
 * @description Converts a page number and page size into SQL `LIMIT` and `OFFSET` values.
 * @param {string|number} [page] - Page number, starting at 1; missing, invalid or lower values are treated as 1.
 * @param {string|number} [pageSize] - Items per page, capped at `MAX_PAGE_SIZE`; missing, invalid or zero values use `DEFAULT_PAGE_SIZE`.
 * @returns {{limit: number, offset: number}} The limit and offset to use in a query.
 */
function paginate(page, pageSize) {
  const p = Math.max(1, parseInt(page) || 1);
  const ps = Math.min(MAX_PAGE_SIZE, parseInt(pageSize) || DEFAULT_PAGE_SIZE);
  return { limit: ps, offset: (p - 1) * ps };
}

module.exports = { PORT, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE, VALID_TASK_STATUSES, EMAIL_FROM, formatError, paginate };
