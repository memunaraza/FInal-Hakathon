const assert = require("node:assert/strict");
const test = require("node:test");
const { logout } = require("../src/controllers/authController");

test("logout clears the refresh cookie without a maxAge option", async () => {
  let clearedCookie;
  const res = {
    clearCookie(name, options) {
      clearedCookie = { name, options };
    },
    json(body) {
      return body;
    },
  };

  await logout({ cookies: {} }, res, (error) => {
    throw error;
  });

  assert.equal(clearedCookie.name, "refreshToken");
  assert.equal(Object.hasOwn(clearedCookie.options, "maxAge"), false);
});
