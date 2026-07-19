import { test } from "node:test";
import assert from "node:assert/strict";
import { encounterMultiplier } from "../../scripts/core/engine.mjs";

test("standard party (3-5) uses the base multiplier row", () => {
  assert.equal(encounterMultiplier(1, 4), 1);
  assert.equal(encounterMultiplier(2, 4), 1.5);
  assert.equal(encounterMultiplier(3, 4), 2);
  assert.equal(encounterMultiplier(6, 4), 2);
  assert.equal(encounterMultiplier(7, 4), 2.5);
  assert.equal(encounterMultiplier(10, 4), 2.5);
  assert.equal(encounterMultiplier(11, 4), 3);
  assert.equal(encounterMultiplier(14, 4), 3);
  assert.equal(encounterMultiplier(15, 4), 4);
  assert.equal(encounterMultiplier(40, 4), 4);
});

test("small party (<3) shifts one step up", () => {
  assert.equal(encounterMultiplier(1, 2), 1.5);
  assert.equal(encounterMultiplier(3, 1), 2.5);
  assert.equal(encounterMultiplier(15, 2), 5);
});

test("large party (>=6) shifts one step down", () => {
  assert.equal(encounterMultiplier(1, 6), 0.5);
  assert.equal(encounterMultiplier(3, 7), 1.5);
  assert.equal(encounterMultiplier(15, 6), 3);
});

test("zero monsters -> x1", () => {
  assert.equal(encounterMultiplier(0, 4), 1);
});
