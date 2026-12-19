# API conventions

How to add a new endpoint to the Taskr API. Read this before adding or changing a route.

These conventions describe the structure after the planned refactor. The existing code has been moved into `src/` unchanged, but the refactor itself hasn't happened: most routes are still in `src/routes.js`. Follow these rules for new endpoints, and don't restructure existing ones as part of adding one.

## Rules

1. **One route file per resource, in `src/routes/`.** Never add routes to the old `routes.js`.
2. **Name the file after the resource, in lowercase plural:** `tasks.js`, `projects.js`, `tags.js`.
3. **Export a named Express router:** `module.exports = { tasksRouter }`, not `module.exports = router`.
4. **Every handler calls a corresponding function in `src/services/`.** Handlers read the request, call the service, and send the response. Business logic and database queries don't belong in them.
5. **Pass errors to `next` as an object with a status code and message:** `next({ status: 404, message: 'Task not found' })`. Don't send error responses from the handler. `errorHandler` turns the object into `{ "error": "<message>" }` with that status.
6. **Register every router in `src/index.js`** with `app.use`, the resource path, and the imported router. Place it before `app.use(errorHandler)`.

## Known issue: error logging

`errorHandler` in `middleware.js` logs `err.stack`, which plain `{ status, message }` objects don't have. The client gets the correct response, but the server log shows `undefined`. The fix is `console.error(err.stack || err)`; remove this section once that is in place.

## Example

`src/routes/tasks.js`:

```js
const express = require('express');
const { getTaskById } = require('../services/tasks');

const tasksRouter = express.Router();

// Paths are relative to the mount path, so this handles GET /tasks/:id
tasksRouter.get('/:id', (req, res, next) => {
  const task = getTaskById(parseInt(req.params.id, 10));
  if (!task) return next({ status: 404, message: 'Task not found' });
  res.json(task);
});

module.exports = { tasksRouter };
```

`src/index.js`:

```js
const { tasksRouter } = require('./routes/tasks');

app.use('/tasks', tasksRouter);

app.use(errorHandler);
```

## Checklist

- [ ] Route file is in `src/routes/`, named in lowercase plural
- [ ] Router is a named export
- [ ] Each handler calls a service function
- [ ] Errors go through `next({ status, message })`
- [ ] Router is registered in `src/index.js` before `errorHandler`
- [ ] Tests are in `tests/<resource>.test.js`
