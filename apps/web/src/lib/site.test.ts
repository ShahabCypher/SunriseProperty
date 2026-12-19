import { test } from "node:test";
import assert from "node:assert/strict";
import { BUDGETS, budgetParams } from "./site.ts";

test("budget ranges become the price filters the properties page reads", () => {
  assert.deepEqual(budgetParams("0-1000000"), { maxPrice: "1000000" });
  assert.deepEqual(budgetParams("2000000-5000000"), { minPrice: "2000000", maxPrice: "5000000" });
  assert.deepEqual(budgetParams("10000000-"), { minPrice: "10000000" });
  assert.deepEqual(budgetParams(""), {});
});

test("every budget option parses to at least one bound", () => {
  for (const { value } of BUDGETS) assert.ok(Object.keys(budgetParams(value)).length > 0, value);
});
