const { db } = require('./DB');
const { sendEmail } = require('./sendEmail');
const { validateEmail } = require('./utils');

/**
 * @description Creates a user and sends them a welcome email.
 * @param {string} name - User's name.
 * @param {string} email - User's email address, which must be unique.
 * @returns {Promise<Object>} Resolves to the new user row.
 * @throws {Error} Rejects with `status` 400 if the email is invalid, or with a SQLite error if it is already in use.
 */
async function createUser(name, email) {
  if (!validateEmail(email)) {
    const err = new Error('Invalid email address');
    err.status = 400;
    throw err;
  }
  const result = db.prepare(
    'INSERT INTO users (name, email) VALUES (?, ?)'
  ).run(name, email);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);

  // Sending welcome email here belongs in a notification service, not in a controller
  await sendEmail({
    to: user.email,
    subject: 'Welcome to Taskr!',
    body: `Hi ${user.name}, your account is ready. Start managing your tasks at taskr.io.`
  });

  return user;
}

/**
 * @description Updates a user's name and email, keeping the current value of any field not provided.
 * @param {number} id - User ID.
 * @param {Object} data - Fields to update.
 * @param {string} [data.name] - New name.
 * @param {string} [data.email] - New email address; its format is not validated.
 * @returns {Object} The updated user row.
 * @throws {Error} With `status` 404 if the user does not exist, or a SQLite error if the update breaks a constraint.
 */
function updateUser(id, data) {
  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  if (!existing) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }
  const name = data.name !== undefined ? data.name : existing.name;
  const email = data.email !== undefined ? data.email : existing.email;
  db.prepare('UPDATE users SET name = ?, email = ? WHERE id = ?').run(name, email, id);
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
}

/**
 * @description Deletes a user by ID.
 * @param {number} id - User ID.
 * @returns {{deleted: boolean}} Always `{ deleted: true }` on success.
 * @throws {Error} With `status` 404 if the user does not exist, or a SQLite error if other rows still reference them.
 */
function deleteUser(id) {
  const result = db.prepare('DELETE FROM users WHERE id = ?').run(id);
  if (result.changes === 0) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }
  return { deleted: true };
}

/**
 * @description Lists all users, newest first.
 * @returns {Object[]} All user rows, or an empty array if there are none.
 */
function listUsers() {
  return db.prepare('SELECT * FROM users ORDER BY created_at DESC').all();
}

/**
 * @description Fetches a user by ID.
 * @param {number} id - User ID.
 * @returns {Object|undefined} The user row, or `undefined` if no user has that ID.
 */
function getUserById(id) {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
}

module.exports = { createUser, updateUser, deleteUser, listUsers, getUserById };
