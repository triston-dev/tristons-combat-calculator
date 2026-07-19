import { test } from "node:test";
import assert from "node:assert/strict";
import { parseCr, xpForCr } from "../../scripts/core/engine.mjs";

test("parseCr handles fractions, decimals, integers, junk", () => {
  assert.equal(parseCr("1/8"), 0.125);
  assert.equal(parseCr("1/4"), 0.25);
  assert.equal(parseCr("1/2"), 0.5);
  assert.equal(parseCr("0.25"), 0.25);
  assert.equal(parseCr(3), 3);
  assert.equal(parseCr("17"), 17);
  assert.equal(parseCr("banana"), null);
  assert.equal(parseCr("31"), null);
  assert.equal(parseCr(-1), null);
});

test("xpForCr matches the 2014 DMG XP-by-CR table at spot values", () => {
  assert.equal(xpForCr(0), 10);
  assert.equal(xpForCr(0.125), 25);
  assert.equal(xpForCr(0.25), 50);
  assert.equal(xpForCr(0.5), 100);
  assert.equal(xpForCr(1), 200);
  assert.equal(xpForCr(5), 1800);
  assert.equal(xpForCr(13), 10000);
  assert.equal(xpForCr(21), 33000);
  assert.equal(xpForCr(30), 155000);
});

test("xpForCr returns 0 for unknown CR", () => {
  assert.equal(xpForCr(null), 0);
  assert.equal(xpForCr(0.3), 0);
});
