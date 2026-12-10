const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { withMongoTransaction } = require("../src/utils/transactions");

test("transaction helper returns work results and always closes the session", async (t) => {
  let closed = false;
  const session = { marker: "test-session" };
  t.mock.method(mongoose, "startSession", async () => ({
    ...session,
    withTransaction: async (work) => work(),
    endSession: async () => { closed = true; },
  }));

  const result = await withMongoTransaction(async (activeSession) => activeSession.marker);
  assert.equal(result, "test-session");
  assert.equal(closed, true);
});

test("transaction helper reports unsupported MongoDB transactions explicitly", async (t) => {
  let closed = false;
  t.mock.method(mongoose, "startSession", async () => ({
    withTransaction: async () => {
      throw Object.assign(new Error("Transaction numbers are only allowed on a replica set member"), { code: 20 });
    },
    endSession: async () => { closed = true; },
  }));

  await assert.rejects(withMongoTransaction(async () => {}), (error) => error.status === 503);
  assert.equal(closed, true);
});
