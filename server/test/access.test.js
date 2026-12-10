const test = require("node:test");
const assert = require("node:assert/strict");
const { canAccess } = require("../src/controllers/access");

const booking = { customer: "customer-1", provider: "provider-1" };

test("booking access is limited to the owner, assigned provider, or admin", () => {
  assert.equal(canAccess({ role: "customer", _id: "customer-1" }, booking), true);
  assert.equal(canAccess({ role: "customer", _id: "customer-2" }, booking), false);
  assert.equal(canAccess({ role: "provider", _id: "provider-1" }, booking), true);
  assert.equal(canAccess({ role: "provider", _id: "provider-2" }, booking), false);
  assert.equal(canAccess({ role: "admin", _id: "admin-1" }, booking), true);
});

test("a provider cannot access an unassigned booking", () => {
  assert.equal(canAccess({ role: "provider", _id: "provider-1" }, { ...booking, provider: null }), false);
});
