import { test } from "node:test";
import assert from "node:assert/strict";
import { canDeleteProperty, canEditProperty } from "./permissions.ts";

const agent = { _id: "a1", role: "agent" as const };
const ref = (id: string) => ({ _id: id, name: "Someone", email: "someone@example.com" });

test("staff only get controls the API would accept", () => {
  const check = (user: Parameters<typeof canEditProperty>[0], listing: object) => [
    canEditProperty(user, listing),
    canDeleteProperty(user, listing),
  ];
  assert.deepEqual(check({ _id: "x", role: "admin" }, { owner: ref("o1") }), [true, true]);
  assert.deepEqual(check(agent, { owner: ref("a1") }), [true, true]);
  assert.deepEqual(check(agent, { owner: "a1", agent: null }), [true, true]);
  assert.deepEqual(check(agent, { owner: ref("o1"), agent: ref("a1") }), [true, false]);
  assert.deepEqual(check(agent, { owner: ref("o1"), agent: null }), [false, false]);
  // Listings whose owner was removed come back with owner null
  assert.deepEqual(check(agent, { owner: null, agent: null }), [false, false]);
  assert.deepEqual(check(null, { owner: null }), [false, false]);
});
