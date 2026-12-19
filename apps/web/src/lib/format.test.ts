import { test } from "node:test";
import assert from "node:assert/strict";
import { statusLabel } from "./format.ts";

test("status labels read the same in badges and selects", () => {
  assert.equal(statusLabel("off-market"), "Off market");
  assert.equal(statusLabel("available"), "Available");
});
