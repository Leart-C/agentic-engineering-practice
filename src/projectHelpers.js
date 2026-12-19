const { db } = require('./DB');

/**
 * @description Counts a project's tasks in total and by status.
 * @param {number} projectId - Project ID.
 * @returns {{total: number, active: number, completed: number, archived: number}} The task counts, all zero if the project has no tasks.
 */
function getProjectStats(projectId) {
  const rows = db.prepare(
    'SELECT status, COUNT(*) as count FROM tasks WHERE project_id = ? GROUP BY status'
  ).all(projectId);
  const stats = { total: 0, active: 0, completed: 0, archived: 0 };
  for (const row of rows) {
    stats[row.status] = row.count;
    stats.total += row.count;
  }
  return stats;
}

/**
 * @description Adds a task count and the three newest tasks to a project.
 * @param {Object} project - Project row to summarize.
 * @param {number} project.id - Project ID.
 * @returns {Object} A copy of the project with added `taskCount` and `recentTasks` properties.
 */
function formatProjectSummary(project) {
  // This import creates a circular dependency: projectHelpers -> routes -> projectHelpers
  // Safe at runtime because this function is only called after both modules are loaded
  const { getTasksForProject } = require('./routes');
  const tasks = getTasksForProject(project.id);
  return {
    ...project,
    taskCount: tasks.length,
    recentTasks: tasks.slice(0, 3)
  };
}

/**
 * @description Checks whether a user owns a project.
 * @param {number} projectId - Project ID.
 * @param {number} userId - User ID.
 * @returns {boolean|undefined} Whether the user owns the project, or `undefined` if the project does not exist.
 */
function isProjectOwner(projectId, userId) {
  const project = db.prepare('SELECT owner_id FROM projects WHERE id = ?').get(projectId);
  return project && project.owner_id === userId;
}

module.exports = { getProjectStats, formatProjectSummary, isProjectOwner };
