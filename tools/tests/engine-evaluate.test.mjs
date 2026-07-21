import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluateEncounter } from "../../scripts/core/engine.mjs";

const party4x5 = [{ level: 5 }, { level: 5 }, { level: 5 }, { level: 5 }];

test("classic example: four level-5 PCs vs four monsters worth 500 XP each -> hard", () => {
  // rawXP 2000, x2 multiplier (4 monsters, party of 4) = 4000; deadly threshold 4400 -> hard.
  const r = evaluateEncounter({ party: party4x5, monsters: [
    { xp: 500 }, { xp: 500 }, { xp: 500 }, { xp: 500 }
  ], levelOffset: 0 });
  assert.equal(r.rawXP, 2000);
  assert.equal(r.multiplier, 2);
  assert.equal(r.adjustedXP, 4000);
  assert.deepEqual(r.partyThresholds, { easy: 1000, medium: 2000, hard: 3000, deadly: 4400 });
  assert.equal(r.band, "hard");
});

test("level offset shifts thresholds (sw5e +2: four level-5 PCs count as level 7)", () => {
  const r = evaluateEncounter({ party: party4x5, monsters: [{ xp: 1800 }], levelOffset: 2 });
  assert.deepEqual(r.adjustedLevels, [7, 7, 7, 7]);
  // level 7 thresholds x4: easy 1400, medium 3000, hard 4400, deadly 6800
  assert.deepEqual(r.partyThresholds, { easy: 1400, medium: 3000, hard: 4400, deadly: 6800 });
  assert.equal(r.multiplier, 1);
  assert.equal(r.adjustedXP, 1800);
  assert.equal(r.band, "easy");
});

test("band boundaries: below easy is trivial, >= 2x deadly is beyond-deadly", () => {
  const base = { party: party4x5, levelOffset: 0 }; // deadly threshold 4400
  assert.equal(evaluateEncounter({ ...base, monsters: [{ xp: 500 }] }).band, "trivial");
  assert.equal(evaluateEncounter({ ...base, monsters: [{ xp: 1000 }] }).band, "easy");
  assert.equal(evaluateEncounter({ ...base, monsters: [{ xp: 4400 }] }).band, "deadly");
  assert.equal(evaluateEncounter({ ...base, monsters: [{ xp: 8800 }] }).band, "beyond-deadly");
});

test("empty party or monsters -> empty result, no NaN", () => {
  const a = evaluateEncounter({ party: [], monsters: [{ xp: 100 }], levelOffset: 0 });
  assert.equal(a.empty, true);
  assert.equal(a.band, null);
  const b = evaluateEncounter({ party: party4x5, monsters: [], levelOffset: 0 });
  assert.equal(b.empty, true);
  assert.equal(b.band, null);
});
