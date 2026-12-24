import { test } from "node:test";
import assert from "node:assert/strict";
import { dotScale, dotWindow } from "./hero-dots.ts";

test("dotWindow shows all dots when count fits and slides to center active when larger", () => {
  assert.deepEqual(dotWindow(1, 3), { start: 0, visible: 3 });
  assert.deepEqual(dotWindow(0, 8), { start: 0, visible: 5 });
  assert.deepEqual(dotWindow(2, 8), { start: 0, visible: 5 });
  assert.deepEqual(dotWindow(3, 8), { start: 1, visible: 5 });
  assert.deepEqual(dotWindow(5, 8), { start: 3, visible: 5 });
  assert.deepEqual(dotWindow(7, 8), { start: 3, visible: 5 });
});

test("dotScale shrinks dots near scrollable edges and hides off-window dots", () => {
  const scales = (index: number, count: number) =>
    Array.from({ length: count }, (_, i) => dotScale(i, index, count));

  assert.deepEqual(scales(1, 3), [0.75, 1, 0.75]);
  assert.deepEqual(scales(0, 8), [1, 0.85, 0.85, 0.7, 0.45, 0, 0, 0]);
  assert.deepEqual(scales(3, 8), [0, 0.45, 0.7, 1, 0.7, 0.45, 0, 0]);
  assert.deepEqual(scales(7, 8), [0, 0, 0, 0.45, 0.7, 0.85, 0.85, 1]);
});
