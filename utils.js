/**
 * Converts a date value to an ISO 8601 string in UTC.
 *
 * @param {string|number|Date|null|undefined} dateStr - Date to convert, in any form the `Date` constructor accepts.
 * @returns {string|null} The ISO 8601 string, or `null` if the input is falsy or not a valid date.
 */
function formatDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? null : d.toISOString();
}

/**
 * Converts a string to a slug: lowercases it, replaces each run of whitespace with
 * a hyphen, and removes any character other than ASCII letters, digits, `_` and `-`.
 *
 * @param {string} str - Text to convert.
 * @returns {string} The slug. Empty if no characters remain.
 */
function slugify(str) {
  return str.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
}

/**
 * Shortens a string to a maximum length and appends `...` if anything was cut.
 * The ellipsis is not counted in `len`, so a truncated result is `len + 3` characters long.
 *
 * @param {string|null|undefined} str - Text to shorten.
 * @param {number} len - Maximum number of characters to keep from `str`.
 * @returns {string|null|undefined} The shortened string, or `str` unchanged if it is falsy or already fits.
 */
function truncate(str, len) {
  if (!str || str.length <= len) return str;
  return str.slice(0, len) + '...';
}

/**
 * Checks whether a value has the basic shape of an email address (`name@domain.tld`,
 * with no whitespace and a single `@`). This is not full RFC 5322 validation.
 *
 * @param {string} email - Value to check.
 * @returns {boolean} `true` if the value looks like an email address, otherwise `false`.
 */
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Checks whether a value is a string containing at least one non-whitespace character.
 *
 * @param {*} val - Value to check.
 * @returns {boolean} `true` if the value is a non-blank string, otherwise `false`.
 */
function isNonEmptyString(val) {
  return typeof val === 'string' && val.trim().length > 0;
}

/**
 * Builds the pagination metadata for a paged result set.
 *
 * @param {number} total - Total number of items across all pages.
 * @param {number} page - Current page number.
 * @param {number} pageSize - Number of items per page. Must be non-zero for a finite `totalPages`.
 * @returns {{total: number, page: number, pageSize: number, totalPages: number}} The inputs plus the
 *   total page count, rounded up.
 */
function buildPaginationMeta(total, page, pageSize) {
  return {
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize)
  };
}

/**
 * Parses a value as a base-10 integer, returning a fallback if it can't be parsed.
 * Follows `parseInt` rules, so trailing non-numeric text is ignored (`'12abc'` gives `12`).
 *
 * @template T
 * @param {*} val - Value to parse.
 * @param {T} fallback - Value to return when parsing fails.
 * @returns {number|T} The parsed integer, or `fallback`.
 */
function parseIntSafe(val, fallback) {
  const n = parseInt(val, 10);
  return isNaN(n) ? fallback : n;
}

module.exports = { formatDate, slugify, truncate, validateEmail, isNonEmptyString, buildPaginationMeta, parseIntSafe };
