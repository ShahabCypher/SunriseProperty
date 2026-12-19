import { test } from "node:test";
import assert from "node:assert/strict";
import { BUDGETS, budgetParams } from "./site.ts";

test("budget ranges become the price filters the properties page reads", () => {
  assert.deepEqual(budgetParams("0-20000000"), { maxPrice: "20000000" });
  assert.deepEqual(budgetParams("20000000-50000000"), {
    minPrice: "20000000",
    maxPrice: "50000000",
  });
  assert.deepEqual(budgetParams("100000000-"), { minPrice: "100000000" });
  assert.deepEqual(budgetParams(""), {});
});

test("every budget option parses to at least one bound", () => {
  for (const { value } of BUDGETS) assert.ok(Object.keys(budgetParams(value)).length > 0, value);
});
