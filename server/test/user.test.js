const assert = require("node:assert/strict");
const test = require("node:test");
const User = require("../src/models/User");

test("user save middleware hashes a modified password without callback middleware", async () => {
  const user = new User({
    name: "Test User",
    email: "test@example.com",
    password: "password123",
  });
  const plainPassword = user.password;

  await User.schema.s.hooks.execPre("save", user, []);

  assert.notEqual(user.password, plainPassword);
  assert.equal(await user.comparePassword(plainPassword), true);
});
