const { db } = require('./DB');

/**
 * @description Lists tasks that match all of the given filters, newest first.
 * @param {Object} [options] - Filters and paging options.
 * @param {string} [options.status] - Only include tasks with this status.
 * @param {number} [options.projectId] - Only include tasks in this project.
 * @param {number} [options.assigneeId] - Only include tasks assigned to this user.
 * @param {number} [options.limit=20] - Maximum number of tasks to return.
 * @param {number} [options.offset=0] - Number of tasks to skip.
 * @returns {Object[]} The matching task rows, or an empty array if there are none.
 */
function getTasks({ status, projectId, assigneeId, limit = 20, offset = 0 } = {}) {
  let query = 'SELECT * FROM tasks';
  const conditions = [];
  const params = [];

  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }
  if (projectId) {
    conditions.push('project_id = ?');
    params.push(projectId);
  }
  if (assigneeId) {
    conditions.push('assignee_id = ?');
    params.push(assigneeId);
  }
  if (conditions.length) {
    query += ' WHERE ' + conditions.join(' AND ');
  }
  query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  return db.prepare(query).all(params);
}

/**
 * @description Fetches a task by ID, including its tags and its comments in oldest-first order.
 * @param {number} id - Task ID.
 * @returns {Object|null} The task row with added `tags` and `comments` arrays, or `null` if no task has that ID.
 */
function getTaskById(id) {
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  if (!task) return null;
  task.tags = db.prepare(
    'SELECT t.* FROM tags t JOIN task_tags tt ON tt.tag_id = t.id WHERE tt.task_id = ?'
  ).all(id);
  task.comments = db.prepare(
    'SELECT c.*, u.name as user_name FROM comments c JOIN users u ON u.id = c.user_id WHERE c.task_id = ? ORDER BY c.created_at ASC'
  ).all(id);
  return task;
}

module.exports = { getTasks, getTaskById };
