---
description: Run the full test suite, fix any failures, and report whether the app is verified
---

Run the full verification suite for this project. Use this after any significant change.

The test suite uses supertest to send requests directly to the API endpoints, so no running server or seeded database is needed.

1. Run the test suite serially:

   ```bash
   npm test -- --runInBand
   ```

   If it can't start because dependencies are missing (`jest: command not found`), run `npm install` and try again.
2. If any test fails, find the cause and fix the implementation. Do not edit, skip, or delete tests to make them pass. If a test itself looks wrong, stop and tell me why.
3. Run the full suite again after each fix, and repeat until all tests pass. If you can't fix a failure, stop and report it.
4. Once all tests pass, compare the routes defined in the app with the requests made in `tests/`, and note any endpoint that no test calls. Do not add tests for them unless I ask.

Report the result clearly, as one of:

- **All tests passing, all endpoints verified**: only if every endpoint is called by at least one test.
- **All tests passing, some endpoints not verified**: list the endpoints that no test calls.
- **Failures that need addressing**: for each one, give the test name, the error, and the likely cause.

Include the number of tests passed and failed, and summarize any implementation changes you made.
