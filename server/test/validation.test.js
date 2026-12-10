const test = require("node:test");
const assert = require("node:assert/strict");
const { z } = require("zod");
const { validate } = require("../src/middleware/validate");

test("query validation replaces the Express query with parsed values", () => {
  const req = { query: { area: "  Gulshan ", ignored: "value" } };
  let nextCalled = false;
  const res = {
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };

  validate(z.object({ area: z.string().trim().transform((value) => value.toLowerCase()) }), "query")(
    req,
    res,
    () => { nextCalled = true; }
  );

  assert.equal(nextCalled, true);
  assert.deepEqual(req.query, { area: "gulshan" });
});

test("invalid query values return a validation error", () => {
  const req = { query: { page: "not-a-number" } };
  let nextCalled = false;
  const res = {
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };

  validate(z.object({ page: z.coerce.number().int().min(1) }), "query")(req, res, () => { nextCalled = true; });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.message, "Validation failed");
});
