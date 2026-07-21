import { test } from "node:test";
import assert from "node:assert/strict";
import { adjustLevel, thresholdsForLevel, resolveLevelOffset } from "../../scripts/core/engine.mjs";

test("thresholdsForLevel matches the 2014 DMG table at spot levels", () => {
  assert.deepEqual(thresholdsForLevel(1), { easy: 25, medium: 50, hard: 75, deadly: 100 });
  assert.deepEqual(thresholdsForLevel(5), { easy: 250, medium: 500, hard: 750, deadly: 1100 });
  assert.deepEqual(thresholdsForLevel(11), { easy: 800, medium: 1600, hard: 2400, deadly: 3600 });
  assert.deepEqual(thresholdsForLevel(20), { easy: 2800, medium: 5700, hard: 8500, deadly: 12700 });
});

test("thresholdsForLevel extrapolates past 20 by the 19->20 increment per band", () => {
  // 19->20 increments: easy 400, medium 800, hard 1200, deadly 1800
  assert.deepEqual(thresholdsForLevel(21), { easy: 3200, medium: 6500, hard: 9700, deadly: 14500 });
  assert.deepEqual(thresholdsForLevel(22), { easy: 3600, medium: 7300, hard: 10900, deadly: 16300 });
});

test("thresholdsForLevel clamps below 1 to level 1", () => {
  assert.deepEqual(thresholdsForLevel(0), thresholdsForLevel(1));
});

test("adjustLevel applies offset and floors at 1", () => {
  assert.equal(adjustLevel(5, 2), 7);
  assert.equal(adjustLevel(1, -3), 1);
  assert.equal(adjustLevel(19, 2), 21);
});

test("resolveLevelOffset auto mode keys off system id", () => {
  assert.equal(resolveLevelOffset("auto", "sw5e"), 2);
  assert.equal(resolveLevelOffset("auto", "dnd5e"), 0);
});

test("resolveLevelOffset explicit values parse as integers, junk -> 0", () => {
  assert.equal(resolveLevelOffset("3", "dnd5e"), 3);
  assert.equal(resolveLevelOffset("-1", "sw5e"), -1);
  assert.equal(resolveLevelOffset("0", "sw5e"), 0);
  assert.equal(resolveLevelOffset("banana", "sw5e"), 0);
});
