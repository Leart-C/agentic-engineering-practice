# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Taskr is a task management REST API: Node.js (CommonJS), Express 5, SQLite via `better-sqlite3` (synchronous), Jest + supertest.

## Commands

```bash
npm install
npm run db:seed    # create schema + sample data in taskr.db; skips if users already exist
npm run db:reset   # delete taskr.db and re-seed
npm run dev        # start with file watching on port 3000 (PORT to override)
npm test
npx jest tests/tasks.test.js                    # one file
npx jest tests/tasks.test.js -t "filters by"    # tests matching a name
```

There is no lint or build step.

The server does not create tables. Run `db:seed` before starting it against a new database.

## Verification

After completing any significant change, run `/verify-app` before committing. **Do not commit if any tests are failing.**

The test suite uses supertest to send requests directly to the API endpoints. A passing run confirms that the endpoints the tests call are working correctly. Some endpoints have no tests yet; `/verify-app` lists them, so check those by hand if your change affects them.

## Architecture

Application code is in `src/`, and tests are in `tests/`. Source file names below are relative to `src/` unless they include a folder from the project root. The move into `src/` changed only file locations; the planned refactor hasn't happened yet.

Request flow: `index.js` (app setup, plus `/` and `/webhooks/task-update`) → `routes.js` (all other routes) → `errorHandler` in `middleware.js`. `index.js` exports the app and only listens when run directly, so tests can import it.

`routes.js` validates and queries the database inline for most resources. The exceptions:

- Users go through `UserController.js`, which throws errors carrying a `.status` that the route handlers translate into responses.
- Task reads (list and detail) go through `get-tasks.js`.
- Project stats come from `projectHelpers.js`.

`DB.js` opens a single shared connection at import time: `:memory:` when `NODE_ENV=test`, otherwise `DB_PATH` or `taskr.db`. Foreign keys are enforced.

`auth.js` checks the `x-api-key` header against `API_KEY` (default `dev-key`). Only `DELETE /users/:id` and `DELETE /projects/:id` use it.

`constants.js` supplies the port and valid task statuses. Nothing imports from `src/misc/`.

## Known structural problems

This codebase has intentional structural problems that a future refactor will address. The architecture above describes the current state, not a pattern to copy. Don't reinforce these problems in new code, and don't fix them as a side effect of unrelated work.

| Current state | In new code |
|---|---|
| `routes.js` holds every resource, with inline SQL and validation | Use a dedicated route file with thin handlers; put queries and reusable validation in separate modules |
| Query functions live in `DB.js` (`getUserById` is also duplicated in `UserController.js`) | Keep `DB.js` to connection setup; check for an existing query before writing one |
| `projectHelpers.js` and `routes.js` depend on each other | Never import from `routes.js`, and don't add lazy `require`s to work around cycles |
| `UserController.js` sends the welcome email itself | Keep side effects such as email out of data access code |
| Routes are also defined in `index.js` | Only mount route files in `index.js`; don't define routes there |
| General helpers sit in `constants.js` (`paginate`, `formatError`), and `GET /tasks` reimplements pagination | Put helpers in the most specific module that fits, and check for an existing one first |
| File naming is inconsistent (`DB.js`, `get-tasks.js`, `projectHelpers.js`) | Don't rename existing files outside the refactor |

## Context files

Read the matching file before starting the task:

- `.claude/context/api-conventions.md`: any task involving API routes or endpoints
- `.claude/context/testing-standards.md`: any task involving tests or test coverage

## Never do these things

- **Never add new route logic to `routes.js`.** It is already too large. New routes belong in a dedicated route file, mounted in `src/index.js` before `errorHandler`.
- **Never add new utility functions to `utils.js`** without first checking whether they belong in a more specific module.
- **Never import from files in `src/misc/`.** The code is dead and scheduled for removal.

## Gotchas

- **The schema is duplicated** in `src/db/seed.js` and `tests/schema.js`, with no migrations. Change both, then run `db:reset`. Task statuses are also listed in three places: both schemas' `CHECK` constraints and `VALID_TASK_STATUSES`.
- **Circular dependency:** `projectHelpers.js` and `routes.js` require each other, so both use `require` inside functions. Moving those to the top of the file can break loading.
- **Deletes don't cascade.** Deleting a user, project, or task that other rows reference fails with a 500 (`FOREIGN KEY constraint failed`).
- **Test files** should be named `tests/<resource>.test.js`, such as `tasks.test.js`. The current inconsistent naming in `tests/` is a known problem that will be standardized. Until then, `userTest.js` and `test-projects.js` only run because they are listed explicitly in the Jest config in `package.json`, so renaming them means updating `testMatch` too.
- **Test setup:** each test file calls `createSchema(db)` in `beforeAll` and clears tables in `beforeEach`, children before parents because of the foreign keys.
