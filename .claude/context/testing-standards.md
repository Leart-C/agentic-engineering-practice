# Testing standards

How to write tests for the Taskr API. Read this before adding or changing a test.

## Rules

1. **Name test files `tests/<resource>.test.js`**, in lowercase, matching the resource's route: `tasks.test.js`, `tags.test.js`. Files named this way are picked up automatically, with no change to the Jest config.
2. **Use Jest and supertest against the in-memory SQLite database.** Send real HTTP requests to the app; don't mock the database or call handlers directly. `DB.js` uses `:memory:` when `NODE_ENV` is `test`.
3. **Cover the happy path and at least two error cases for every endpoint.** Typical error cases are a missing or invalid field (400), no API key (401), an unknown ID (404), and a duplicate (409). If an endpoint can't fail in two ways, such as `GET /tags`, cover the ones that exist and don't invent others.
4. **Describe behavior in plain English.** Say what the endpoint does for the caller, not how the code does it.
   - Good: `rejects a tag that already exists`
   - Bad: `catches UNIQUE constraint error from db.prepare`
5. **The suite must run with `npm test` and nothing else** after `npm install`. Tests must not need a running server, a seeded `taskr.db`, environment variables, or network access.

## Test setup

- Call `createSchema(db)` from `tests/schema.js` in `beforeAll`. Don't define tables in a test file.
- Clear every table in `beforeEach`, children before parents, because foreign keys are enforced.
- Each test creates the data it needs and must pass when run alone.
- Endpoints that use `authenticate` need the header `x-api-key: dev-key`.

## Example

`tests/tags.test.js`:

```js
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../src/index');
const { db } = require('../src/DB');
const { createSchema } = require('./schema');

beforeAll(() => {
  createSchema(db);
});

beforeEach(() => {
  db.exec('DELETE FROM task_tags; DELETE FROM comments; DELETE FROM tasks; DELETE FROM projects; DELETE FROM users; DELETE FROM tags;');
});

describe('POST /tags', () => {
  test('creates a tag and returns it', async () => {
    const res = await request(app).post('/tags').send({ name: 'urgent' });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('urgent');
  });

  test('rejects a tag without a name', async () => {
    const res = await request(app).post('/tags').send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('name is required');
  });

  test('rejects a tag that already exists', async () => {
    await request(app).post('/tags').send({ name: 'urgent' });
    const res = await request(app).post('/tags').send({ name: 'urgent' });
    expect(res.status).toBe(409);
    expect(res.body.error).toBe('tag already exists');
  });
});
```

## Checklist

- [ ] File is named `tests/<resource>.test.js` in lowercase
- [ ] Every endpoint has a happy path and at least two error cases
- [ ] Descriptions are plain English and describe behavior
- [ ] `npm test` passes with no other setup
