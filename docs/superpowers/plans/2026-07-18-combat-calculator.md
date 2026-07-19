# Triston's Combat Calculator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A GM-only Foundry VTT module that computes 2014-DMG encounter difficulty for dnd5e/sw5e worlds, treating SW5E PCs as +2 levels by default.

**Architecture:** Foundry Module Master `templates/base` + app-tool preset. A pure rules engine (`scripts/core/engine.mjs`, no Foundry globals, `node --test`ed) does all math; an ApplicationV2 window (`scripts/apps/combat-calculator.mjs`) gathers actors from the active combat or scene, holds editable row state, and renders the breakdown; a `renderCombatTracker` hook adds a GM-only header button.

**Tech Stack:** Plain ESM (.mjs), Handlebars, `node --test`, no runtime dependencies.

## Global Constraints

- Spec: `docs/superpowers/specs/2026-07-18-combat-calculator-design.md` — authoritative for all rules math.
- Module id `tristons-combat-calculator`; title `Triston's Combat Calculator`; version `0.1.0`; author `triston-dev`; deploy model **public** (GitHub owner `triston-dev`).
- Framework root: `C:\Users\trist\Desktop\Foundry Module Master\`. Overlay/OVERLAY.md files there are the sole authority for scaffold edits — follow them live, never from memory.
- Target tree: `C:\Users\trist\Desktop\Triston's Combat Calculator\` (this repo — git already initialized, spec committed).
- Git identity: `triston-dev <tristondeveloper@gmail.com>` (already set in repo config).
- All commits: conventional-commit style, ending with `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>`.
- No Foundry globals (`game`, `foundry`, `Hooks`, `ui`) in `scripts/core/engine.mjs` — it must run under bare `node --test`.
- Never invoke `mcp__foundry-mcp__*` (that's the live Sqyre campaign server). Live verification is `/verify-module` against local desktop Foundry only, and happens after this plan.

**Placeholder decisions (used throughout):**

| Placeholder | Value |
|---|---|
| `{{MODULE_ID}}` | `tristons-combat-calculator` |
| `{{MODULE_TITLE}}` | `Triston's Combat Calculator` |
| `{{MODULE_DESCRIPTION}}` | `A GM encounter-difficulty calculator using the 2014 DMG rules, for dnd5e and sw5e (SW5E player characters count as 2 levels higher by default).` |
| `{{VERSION}}` | `0.1.0` |
| `{{AUTHOR_NAME}}` / `{{GITHUB_OWNER}}` | `triston-dev` |
| `{{LANG_PREFIX}}` | `TCC` |
| `{{APP_CLASS_FILE}}` | `combat-calculator` |
| `{{APP_CLASS}}` | `CombatCalculatorApp` |
| `{{AppName}}` | `CombatCalculator` |
| `{{APP_ID}}` | `tcc-combat-calculator` |
| `{{CSS_NAMESPACE}}` | `tcc` |
| `{{APP_TITLE_KEY}}` | `TCC.CombatCalculator.Title` |
| `{{APP_ICON}}` | `fas fa-calculator` |
| `{{EXAMPLE_ACTION_ID}}` | `tccPing` (replaced in Task 6) |
| `{{MENU_KEY}}` | `combatCalculator` |
| `{{SETTING_KEY}}` | replaced by real `levelOffset` setting in Task 5 |
| `{{DEPLOY_MODEL}}` | `public GitHub-manifest` |

Socket component (OVERLAY.md §3): **skipped** — GM-only tool, no player-triggered mutations. Do not add `"socket": true`.

---

### Task 1: Scaffold the module (base + app-tool overlay)

**Files:**
- Create: entire module tree in `C:\Users\trist\Desktop\Triston's Combat Calculator\` (from `templates/base/` + `templates/app-tool/`)

**Interfaces:**
- Produces: `scripts/config.mjs` exporting `MODULE_ID`; `scripts/main.mjs` with init hook + `registerMenu`; `scripts/apps/combat-calculator.mjs` exporting `CombatCalculatorApp`; `templates/tcc-combat-calculator.hbs`; `lang/en.json` with `TCC` namespace; `module.json` (public variant); `package.json` with `test`/`release` scripts; `tools/tests/foundry-shim.mjs`.

This task follows the `/new-module` skill's scaffold procedure (steps 2–4 of that skill). The framework's own files are the authority; this task only pins the choices.

- [ ] **Step 1: Copy base template** — copy `C:\Users\trist\Desktop\Foundry Module Master\templates\base\*` (including dotfiles: `.gitignore`, `.superpowers\`) into the target directory. Do NOT overwrite the existing `docs\` folder or `.git\`.
- [ ] **Step 2: Copy app-tool overlay files** — from `templates\app-tool\`: `scripts\apps\{{APP_CLASS_FILE}}.mjs` → `scripts\apps\combat-calculator.mjs`; `templates\{{APP_ID}}.hbs` → `templates\tcc-combat-calculator.hbs`. Do NOT copy `scripts\core\socket-service.mjs`, `OVERLAY.md`, or `README.md`.
- [ ] **Step 3: Follow `templates\app-tool\OVERLAY.md` live, in order** — §1 placeholder substitution (values from Global Constraints table), §2 `main.mjs` registerMenu edit + import, §4 `lang/en.json` key seeding (skip the §3 socket section and its two Intent keys entirely).
- [ ] **Step 4: Substitute every remaining base placeholder** — per the two tables in `templates\base\module.json.README.md`, across `module.public.json`, `module.private.json`, `README.md`, `CLAUDE.md`, `scripts/config.mjs`, `scripts/main.mjs`, `lang/en.json`, `tools/release.mjs`, `tools/tests/sample.test.mjs`, `.superpowers/sdd/progress.md`, `package.json`, `styles/module.css`.
- [ ] **Step 5: Manifest variant** — rename `module.public.json` → `module.json`; delete `module.private.json` and `module.json.README.md`.
- [ ] **Step 6: CSS rename** — rename `styles\module.css` → `styles\tristons-combat-calculator.css`; confirm `module.json`'s `styles` array reads `["styles/tristons-combat-calculator.css"]`.
- [ ] **Step 7: Leftover-placeholder scan**

Run (Git Bash):
```bash
grep -rn "{{" --include="*.mjs" --include="*.json" --include="*.css" --include="*.md" . | grep -v node_modules | grep -v "docs/superpowers"
```
Expected: only runtime-Handlebars-style lowercase tokens inside `.hbs` files (checked separately below); zero `ALL_CAPS` scaffolder tokens anywhere.

- [ ] **Step 8: Install + overlay self-check** — `npm install`, then run OVERLAY.md §5's self-check exactly as written there (`node --check` on `scripts/main.mjs` and `scripts/apps/combat-calculator.mjs`; `module.json` JSON-parse; the two `grep -F "{{ title }}"` / `"{{ exampleValue }}"` proofs against `templates/tcc-combat-calculator.hbs`; lang/en.json parse + `grep -F "MenuHint" lang/en.json`).
- [ ] **Step 9: Run tests**

Run: `npm test`
Expected: PASS (2 sample shim tests).

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "chore: scaffold tristons-combat-calculator (app-tool preset)"
```

---

### Task 2: Engine — XP thresholds, level offset, extrapolation

**Files:**
- Create: `scripts/core/engine.mjs`
- Test: `tools/tests/engine-thresholds.test.mjs`

**Interfaces:**
- Consumes: nothing (pure module).
- Produces: `adjustLevel(level, offset) -> number` (integer, floored at 1); `thresholdsForLevel(level) -> {easy, medium, hard, deadly}` (numbers; levels 1–20 from the 2014 DMG table, >20 extrapolated linearly by the 19→20 per-band increment); `resolveLevelOffset(settingValue, systemId) -> number` (`"auto"` → 2 if `systemId === "sw5e"` else 0; otherwise `parseInt`, non-numeric → 0).

- [ ] **Step 1: Write the failing tests** — `tools/tests/engine-thresholds.test.mjs`:

```js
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
```

- [ ] **Step 2: Run to verify failure**

Run: `npm test`
Expected: FAIL — cannot find module `scripts/core/engine.mjs`.

- [ ] **Step 3: Implement** — create `scripts/core/engine.mjs`:

```js
// Pure 2014-DMG encounter math. NO Foundry globals in this file (game/foundry/Hooks/ui) —
// it runs under bare node --test. Spec: docs/superpowers/specs/2026-07-18-combat-calculator-design.md

// 2014 DMG "XP Thresholds by Character Level" (levels 1-20): [easy, medium, hard, deadly].
const XP_THRESHOLDS = [
  [25, 50, 75, 100],        // 1
  [50, 100, 150, 200],      // 2
  [75, 150, 225, 400],      // 3
  [125, 250, 375, 500],     // 4
  [250, 500, 750, 1100],    // 5
  [300, 600, 900, 1400],    // 6
  [350, 750, 1100, 1700],   // 7
  [450, 900, 1400, 2100],   // 8
  [550, 1100, 1600, 2400],  // 9
  [600, 1200, 1900, 2800],  // 10
  [800, 1600, 2400, 3600],  // 11
  [1000, 2000, 3000, 4500], // 12
  [1100, 2200, 3400, 5100], // 13
  [1250, 2500, 3800, 5700], // 14
  [1400, 2800, 4300, 6300], // 15
  [1600, 3200, 4800, 7200], // 16
  [2000, 3900, 5900, 8800], // 17
  [2100, 4200, 6300, 9500], // 18
  [2400, 4900, 7300, 10900],// 19
  [2800, 5700, 8500, 12700] // 20
];

export function adjustLevel(level, offset) {
  return Math.max(1, Math.trunc(level) + Math.trunc(offset));
}

export function thresholdsForLevel(level) {
  const lvl = Math.max(1, Math.trunc(level));
  if (lvl <= 20) {
    const [easy, medium, hard, deadly] = XP_THRESHOLDS[lvl - 1];
    return { easy, medium, hard, deadly };
  }
  // Past 20: extend linearly by each band's 19->20 increment (non-official; spec'd).
  const [e20, m20, h20, d20] = XP_THRESHOLDS[19];
  const [e19, m19, h19, d19] = XP_THRESHOLDS[18];
  const over = lvl - 20;
  return {
    easy: e20 + (e20 - e19) * over,
    medium: m20 + (m20 - m19) * over,
    hard: h20 + (h20 - h19) * over,
    deadly: d20 + (d20 - d19) * over
  };
}

export function resolveLevelOffset(settingValue, systemId) {
  if (settingValue === "auto" || settingValue === undefined || settingValue === null || settingValue === "") {
    return systemId === "sw5e" ? 2 : 0;
  }
  const n = parseInt(settingValue, 10);
  return Number.isNaN(n) ? 0 : n;
}
```

- [ ] **Step 4: Run to verify pass** — `npm test`, expected: all PASS.
- [ ] **Step 5: Commit**

```bash
git add scripts/core/engine.mjs tools/tests/engine-thresholds.test.mjs
git commit -m "feat: engine XP thresholds with level offset and >20 extrapolation"
```

---

### Task 3: Engine — CR parsing and CR→XP table

**Files:**
- Modify: `scripts/core/engine.mjs`
- Test: `tools/tests/engine-cr.test.mjs`

**Interfaces:**
- Consumes: nothing new.
- Produces: `parseCr(input) -> number|null` (accepts numbers and strings `"3"`, `"1/8"`, `"0.25"`; null on junk or out-of-table values); `xpForCr(cr) -> number` (2014 DMG XP-by-CR, CR 0 → 10 XP through CR 30 → 155000; unknown CR → 0).

- [ ] **Step 1: Write the failing tests** — `tools/tests/engine-cr.test.mjs`:

```js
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
```

- [ ] **Step 2: Run to verify failure** — `npm test`, expected FAIL: `parseCr` not exported.
- [ ] **Step 3: Implement** — append to `scripts/core/engine.mjs`:

```js
// 2014 DMG "Experience Points by Challenge Rating".
const XP_BY_CR = new Map([
  [0, 10], [0.125, 25], [0.25, 50], [0.5, 100],
  [1, 200], [2, 450], [3, 700], [4, 1100], [5, 1800],
  [6, 2300], [7, 2900], [8, 3900], [9, 5000], [10, 5900],
  [11, 7200], [12, 8400], [13, 10000], [14, 11500], [15, 13000],
  [16, 15000], [17, 18000], [18, 20000], [19, 22000], [20, 25000],
  [21, 33000], [22, 41000], [23, 50000], [24, 62000], [25, 75000],
  [26, 90000], [27, 105000], [28, 120000], [29, 135000], [30, 155000]
]);

export function parseCr(input) {
  let value;
  if (typeof input === "number") value = input;
  else if (typeof input === "string") {
    const s = input.trim();
    const frac = s.match(/^(\d+)\s*\/\s*(\d+)$/);
    if (frac) value = Number(frac[1]) / Number(frac[2]);
    else if (/^\d+(\.\d+)?$/.test(s)) value = Number(s);
    else return null;
  } else return null;
  return XP_BY_CR.has(value) ? value : null;
}

export function xpForCr(cr) {
  return XP_BY_CR.get(cr) ?? 0;
}
```

- [ ] **Step 4: Run to verify pass** — `npm test`, expected: all PASS.
- [ ] **Step 5: Commit**

```bash
git add scripts/core/engine.mjs tools/tests/engine-cr.test.mjs
git commit -m "feat: engine CR parsing and CR->XP table"
```

---

### Task 4: Engine — encounter multiplier with party-size shift

**Files:**
- Modify: `scripts/core/engine.mjs`
- Test: `tools/tests/engine-multiplier.test.mjs`

**Interfaces:**
- Produces: `encounterMultiplier(monsterCount, partySize) -> number` — DMG ladder `[0.5, 1, 1.5, 2, 2.5, 3, 4, 5]`; base row by count (1 → ×1; 2 → ×1.5; 3–6 → ×2; 7–10 → ×2.5; 11–14 → ×3; 15+ → ×4); party < 3 shifts one step up the ladder, party ≥ 6 shifts one step down; 0 monsters → ×1.

- [ ] **Step 1: Write the failing tests** — `tools/tests/engine-multiplier.test.mjs`:

```js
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
```

- [ ] **Step 2: Run to verify failure** — `npm test`, expected FAIL: `encounterMultiplier` not exported.
- [ ] **Step 3: Implement** — append to `scripts/core/engine.mjs`:

```js
// DMG multiplier ladder incl. the half-step below x1 and the step above x4 used
// by the party-size shift rule.
const MULTIPLIER_LADDER = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5];

export function encounterMultiplier(monsterCount, partySize) {
  if (monsterCount <= 0) return 1;
  let idx;
  if (monsterCount === 1) idx = 1;
  else if (monsterCount === 2) idx = 2;
  else if (monsterCount <= 6) idx = 3;
  else if (monsterCount <= 10) idx = 4;
  else if (monsterCount <= 14) idx = 5;
  else idx = 6;
  if (partySize > 0 && partySize < 3) idx += 1;
  else if (partySize >= 6) idx -= 1;
  return MULTIPLIER_LADDER[Math.min(Math.max(idx, 0), MULTIPLIER_LADDER.length - 1)];
}
```

- [ ] **Step 4: Run to verify pass** — `npm test`, expected: all PASS.
- [ ] **Step 5: Commit**

```bash
git add scripts/core/engine.mjs tools/tests/engine-multiplier.test.mjs
git commit -m "feat: engine encounter multiplier with party-size shifts"
```

---

### Task 5: Engine — evaluateEncounter + levelOffset world setting

**Files:**
- Modify: `scripts/core/engine.mjs`, `scripts/main.mjs`, `lang/en.json`
- Test: `tools/tests/engine-evaluate.test.mjs`

**Interfaces:**
- Consumes: everything from Tasks 2–4.
- Produces: `evaluateEncounter({ party, monsters, levelOffset }) -> result` where `party` is `[{level: number}]`, `monsters` is `[{xp: number}]`, `levelOffset` a number. Result: `{ empty: boolean, adjustedLevels: number[], partyThresholds: {easy,medium,hard,deadly}, rawXP: number, monsterCount: number, multiplier: number, adjustedXP: number, band: "trivial"|"easy"|"medium"|"hard"|"deadly"|"beyond-deadly"|null }` (`empty: true` and `band: null` when either list is empty). Also: world setting `levelOffset` (String, scope world, config true, default `"auto"`) registered in `main.mjs`'s init hook.

- [ ] **Step 1: Write the failing tests** — `tools/tests/engine-evaluate.test.mjs`:

```js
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
```

- [ ] **Step 2: Run to verify failure** — `npm test`, expected FAIL: `evaluateEncounter` not exported.
- [ ] **Step 3: Implement** — append to `scripts/core/engine.mjs`:

```js
export function evaluateEncounter({ party = [], monsters = [], levelOffset = 0 }) {
  const adjustedLevels = party.map((p) => adjustLevel(p.level ?? 1, levelOffset));
  const rawXP = monsters.reduce((sum, m) => sum + (Number(m.xp) || 0), 0);
  const monsterCount = monsters.length;

  if (adjustedLevels.length === 0 || monsterCount === 0) {
    return {
      empty: true, adjustedLevels, rawXP, monsterCount,
      partyThresholds: { easy: 0, medium: 0, hard: 0, deadly: 0 },
      multiplier: 1, adjustedXP: 0, band: null
    };
  }

  const partyThresholds = adjustedLevels.reduce((acc, lvl) => {
    const t = thresholdsForLevel(lvl);
    return {
      easy: acc.easy + t.easy, medium: acc.medium + t.medium,
      hard: acc.hard + t.hard, deadly: acc.deadly + t.deadly
    };
  }, { easy: 0, medium: 0, hard: 0, deadly: 0 });

  const multiplier = encounterMultiplier(monsterCount, adjustedLevels.length);
  const adjustedXP = rawXP * multiplier;

  let band;
  if (adjustedXP >= partyThresholds.deadly * 2) band = "beyond-deadly";
  else if (adjustedXP >= partyThresholds.deadly) band = "deadly";
  else if (adjustedXP >= partyThresholds.hard) band = "hard";
  else if (adjustedXP >= partyThresholds.medium) band = "medium";
  else if (adjustedXP >= partyThresholds.easy) band = "easy";
  else band = "trivial";

  return { empty: false, adjustedLevels, partyThresholds, rawXP, monsterCount, multiplier, adjustedXP, band };
}
```

- [ ] **Step 4: Run to verify pass** — `npm test`, expected: all PASS.
- [ ] **Step 5: Register the setting** — in `scripts/main.mjs`, replace the commented `game.settings.register` example block (keep it inside `Hooks.once("init", ...)`, before the `registerMenu` call) with:

```js
  game.settings.register(MODULE_ID, "levelOffset", {
    name: "TCC.Settings.levelOffset.Name",
    hint: "TCC.Settings.levelOffset.Hint",
    scope: "world",
    config: true,
    type: String,
    default: "auto"
  });
```

- [ ] **Step 6: Add setting lang keys** — merge into the `TCC` object in `lang/en.json`:

```json
    "Settings": {
      "levelOffset": {
        "Name": "Level offset",
        "Hint": "Levels added to each PC for threshold lookup. \"auto\" = +2 in SW5E worlds, +0 otherwise. Any integer (e.g. 2, 0, -1) overrides auto."
      }
    }
```

- [ ] **Step 7: Static checks** — `node --check scripts/main.mjs`; `node -e "JSON.parse(require('fs').readFileSync('lang/en.json','utf8')); console.log('ok')"`. Expected: silent / `ok`.
- [ ] **Step 8: Commit**

```bash
git add scripts/core/engine.mjs tools/tests/engine-evaluate.test.mjs scripts/main.mjs lang/en.json
git commit -m "feat: evaluateEncounter with bands + levelOffset world setting"
```

---

### Task 6: Actor gathering + the real calculator window

**Files:**
- Create: `scripts/core/gather.mjs`
- Modify: `scripts/apps/combat-calculator.mjs`, `templates/tcc-combat-calculator.hbs`, `lang/en.json`, `styles/tristons-combat-calculator.css`

**Interfaces:**
- Consumes: `evaluateEncounter`, `resolveLevelOffset`, `parseCr`, `xpForCr` from `scripts/core/engine.mjs`.
- Produces: `gatherRows() -> { party: Row[], monsters: Row[] }` from `scripts/core/gather.mjs` where `Row = { name: string, level?: number, cr?: number|null, xp?: number }`; `CombatCalculatorApp` (same export name/file as scaffold) rendering the full editable calculator.

- [ ] **Step 1: Create `scripts/core/gather.mjs`** (Foundry-touching; verified live, not unit-tested):

```js
// Reads party/monster rows from the active combat, falling back to the current scene.
// dnd5e and sw5e share the actor data paths used here (sw5e is a dnd5e-derived system):
// character level at system.details.level, NPC CR at system.details.cr, XP at
// system.details.xp.value.
import { parseCr, xpForCr } from "./engine.mjs";

function actorToPartyRow(actor) {
  return { name: actor.name, level: Number(actor.system?.details?.level) || 1 };
}

function actorToMonsterRow(actor) {
  const cr = parseCr(actor.system?.details?.cr ?? null);
  const actorXP = Number(actor.system?.details?.xp?.value);
  return { name: actor.name, cr, xp: actorXP > 0 ? actorXP : xpForCr(cr) };
}

export function gatherRows() {
  const party = [];
  const monsters = [];

  const combat = game.combat;
  if (combat?.combatants?.size) {
    for (const c of combat.combatants) {
      const actor = c.actor;
      if (!actor) continue;
      if (actor.type === "character") party.push(actorToPartyRow(actor));
      else if (actor.type === "npc") monsters.push(actorToMonsterRow(actor));
    }
    return { party, monsters };
  }

  for (const token of canvas.scene?.tokens ?? []) {
    const actor = token.actor;
    if (!actor) continue;
    if (actor.type === "character" && actor.hasPlayerOwner) party.push(actorToPartyRow(actor));
    else if (actor.type === "npc" && token.disposition === CONST.TOKEN_DISPOSITIONS.HOSTILE) {
      monsters.push(actorToMonsterRow(actor));
    }
  }
  return { party, monsters };
}
```

- [ ] **Step 2: Rewrite `scripts/apps/combat-calculator.mjs`** — replace the scaffold's example action/context (keep the file's header comment, singleton pattern, `open()`, constructor, and `close()` override exactly as scaffolded) with:

```js
import { MODULE_ID } from "../config.mjs";
import { evaluateEncounter, resolveLevelOffset, parseCr, xpForCr } from "../core/engine.mjs";
import { gatherRows } from "../core/gather.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

export class CombatCalculatorApp extends HandlebarsApplicationMixin(ApplicationV2) {
  /** Singleton — one CombatCalculatorApp window per client. */
  static instance = null;

  static open() {
    if (CombatCalculatorApp.instance) {
      CombatCalculatorApp.instance.render(true);
      CombatCalculatorApp.instance.bringToFront?.();
      return CombatCalculatorApp.instance;
    }
    const app = new CombatCalculatorApp();
    app.render(true);
    return app;
  }

  static DEFAULT_OPTIONS = {
    id: "tcc-combat-calculator",
    classes: ["tcc", "tcc-combat-calculator"],
    window: { title: "TCC.CombatCalculator.Title", icon: "fas fa-calculator", resizable: true },
    position: { width: 560, height: "auto" },
    actions: {
      tccAddParty: CombatCalculatorApp.#onAddParty,
      tccAddMonster: CombatCalculatorApp.#onAddMonster,
      tccRemoveRow: CombatCalculatorApp.#onRemoveRow,
      tccRefresh: CombatCalculatorApp.#onRefresh
    }
  };

  static PARTS = {
    body: { template: `modules/${MODULE_ID}/templates/tcc-combat-calculator.hbs` }
  };

  constructor(options = {}) {
    super(options);
    CombatCalculatorApp.instance = this;
    const { party, monsters } = gatherRows();
    this.party = party;
    this.monsters = monsters;
  }

  async close(options) {
    if (CombatCalculatorApp.instance === this) CombatCalculatorApp.instance = null;
    return super.close(options);
  }

  #levelOffset() {
    return resolveLevelOffset(game.settings.get(MODULE_ID, "levelOffset"), game.system.id);
  }

  async _prepareContext() {
    const levelOffset = this.#levelOffset();
    const result = evaluateEncounter({ party: this.party, monsters: this.monsters, levelOffset });
    return {
      title: game.i18n.localize("TCC.CombatCalculator.Title"),
      levelOffset,
      levelOffsetDisplay: levelOffset >= 0 ? `+${levelOffset}` : `${levelOffset}`,
      party: this.party.map((p, i) => ({ ...p, index: i, adjustedLevel: result.adjustedLevels[i] })),
      monsters: this.monsters.map((m, i) => ({
        ...m, index: i,
        crDisplay: m.cr === 0.125 ? "1/8" : m.cr === 0.25 ? "1/4" : m.cr === 0.5 ? "1/2" : (m.cr ?? ""),
        unknownCr: m.cr === null
      })),
      result,
      bandLabel: result.band ? game.i18n.localize(`TCC.Bands.${result.band}`) : null
    };
  }

  // Inputs are plain <input> elements, not click actions — bind change handlers per render.
  _onRender(context, options) {
    super._onRender?.(context, options);
    for (const input of this.element.querySelectorAll("input[data-edit]")) {
      input.addEventListener("change", (ev) => this.#onEditRow(ev));
    }
  }

  #onEditRow(ev) {
    const input = ev.currentTarget;
    const list = input.dataset.list;
    const index = Number(input.dataset.index);
    if (list === "party") {
      const lvl = parseInt(input.value, 10);
      this.party[index].level = Number.isNaN(lvl) ? 1 : Math.max(1, lvl);
    } else {
      const cr = parseCr(input.value);
      this.monsters[index].cr = cr;
      this.monsters[index].xp = xpForCr(cr);
    }
    this.render();
  }

  static async #onAddParty() {
    this.party.push({ name: game.i18n.localize("TCC.tcc-combat-calculator.NewPC"), level: 1 });
    await this.render();
  }

  static async #onAddMonster() {
    this.monsters.push({ name: game.i18n.localize("TCC.tcc-combat-calculator.NewMonster"), cr: 1, xp: xpForCr(1) });
    await this.render();
  }

  static async #onRemoveRow(_event, target) {
    const list = target.dataset.list;
    const index = Number(target.dataset.index);
    if (list === "party") this.party.splice(index, 1);
    else this.monsters.splice(index, 1);
    await this.render();
  }

  static async #onRefresh() {
    const { party, monsters } = gatherRows();
    this.party = party;
    this.monsters = monsters;
    await this.render();
  }
}
```

- [ ] **Step 3: Rewrite `templates/tcc-combat-calculator.hbs`** (keep the header-comment convention; runtime expressions lowercase):

```handlebars
{{!-- PARTS.body for CombatCalculatorApp. All {{ ... }} tokens here are RUNTIME Handlebars
    expressions sourced from _prepareContext(); scaffolder substitution is complete. --}}
<section class="tcc-body">
  <div class="tcc-toolbar">
    <button type="button" data-action="tccRefresh"><i class="fas fa-rotate"></i> {{localize "TCC.tcc-combat-calculator.Refresh"}}</button>
    <span class="tcc-offset">{{localize "TCC.tcc-combat-calculator.Offset"}}: {{ levelOffsetDisplay }}</span>
  </div>

  <div class="tcc-columns">
    <div class="tcc-list">
      <h3>{{localize "TCC.tcc-combat-calculator.Party"}}</h3>
      <table>
        <thead><tr>
          <th>{{localize "TCC.tcc-combat-calculator.Name"}}</th>
          <th>{{localize "TCC.tcc-combat-calculator.Level"}}</th>
          <th>{{localize "TCC.tcc-combat-calculator.AdjLevel"}}</th>
          <th></th>
        </tr></thead>
        <tbody>
          {{#each party}}
          <tr>
            <td>{{ this.name }}</td>
            <td><input type="number" min="1" step="1" value="{{ this.level }}" data-edit data-list="party" data-index="{{ this.index }}"></td>
            <td>{{ this.adjustedLevel }}</td>
            <td><a data-action="tccRemoveRow" data-list="party" data-index="{{ this.index }}"><i class="fas fa-trash"></i></a></td>
          </tr>
          {{/each}}
        </tbody>
      </table>
      <button type="button" data-action="tccAddParty"><i class="fas fa-plus"></i> {{localize "TCC.tcc-combat-calculator.AddRow"}}</button>
    </div>

    <div class="tcc-list">
      <h3>{{localize "TCC.tcc-combat-calculator.Monsters"}}</h3>
      <table>
        <thead><tr>
          <th>{{localize "TCC.tcc-combat-calculator.Name"}}</th>
          <th>{{localize "TCC.tcc-combat-calculator.CR"}}</th>
          <th>{{localize "TCC.tcc-combat-calculator.XP"}}</th>
          <th></th>
        </tr></thead>
        <tbody>
          {{#each monsters}}
          <tr class="{{#if this.unknownCr}}tcc-unknown-cr{{/if}}">
            <td>{{ this.name }}</td>
            <td><input type="text" value="{{ this.crDisplay }}" data-edit data-list="monsters" data-index="{{ this.index }}"></td>
            <td>{{ this.xp }}</td>
            <td><a data-action="tccRemoveRow" data-list="monsters" data-index="{{ this.index }}"><i class="fas fa-trash"></i></a></td>
          </tr>
          {{/each}}
        </tbody>
      </table>
      <button type="button" data-action="tccAddMonster"><i class="fas fa-plus"></i> {{localize "TCC.tcc-combat-calculator.AddRow"}}</button>
    </div>
  </div>

  {{#if result.empty}}
    <p class="tcc-empty">{{localize "TCC.tcc-combat-calculator.NothingToCalculate"}}</p>
  {{else}}
  <div class="tcc-results">
    <div class="tcc-band tcc-band-{{ result.band }}">{{ bandLabel }}</div>
    <table>
      <tr><th>{{localize "TCC.tcc-combat-calculator.ThresholdEasy"}}</th><td>{{ result.partyThresholds.easy }}</td></tr>
      <tr><th>{{localize "TCC.tcc-combat-calculator.ThresholdMedium"}}</th><td>{{ result.partyThresholds.medium }}</td></tr>
      <tr><th>{{localize "TCC.tcc-combat-calculator.ThresholdHard"}}</th><td>{{ result.partyThresholds.hard }}</td></tr>
      <tr><th>{{localize "TCC.tcc-combat-calculator.ThresholdDeadly"}}</th><td>{{ result.partyThresholds.deadly }}</td></tr>
      <tr><th>{{localize "TCC.tcc-combat-calculator.RawXP"}}</th><td>{{ result.rawXP }}</td></tr>
      <tr><th>{{localize "TCC.tcc-combat-calculator.Multiplier"}}</th><td>&times;{{ result.multiplier }} ({{ result.monsterCount }})</td></tr>
      <tr><th>{{localize "TCC.tcc-combat-calculator.AdjustedXP"}}</th><td><strong>{{ result.adjustedXP }}</strong></td></tr>
    </table>
  </div>
  {{/if}}
</section>
```

- [ ] **Step 4: Replace the `TCC.tcc-combat-calculator` object in `lang/en.json`** (drop the scaffold's `Count`/`ExampleAction` keys) and add `Bands`:

```json
    "tcc-combat-calculator": {
      "Refresh": "Refresh from combat/scene",
      "Offset": "Level offset",
      "Party": "Party",
      "Monsters": "Monsters",
      "Name": "Name",
      "Level": "Level",
      "AdjLevel": "Adj.",
      "CR": "CR",
      "XP": "XP",
      "AddRow": "Add row",
      "NewPC": "New PC",
      "NewMonster": "New monster",
      "NothingToCalculate": "Add at least one party member and one monster.",
      "ThresholdEasy": "Easy threshold",
      "ThresholdMedium": "Medium threshold",
      "ThresholdHard": "Hard threshold",
      "ThresholdDeadly": "Deadly threshold",
      "RawXP": "Monster XP (raw)",
      "Multiplier": "Multiplier (monsters)",
      "AdjustedXP": "Adjusted XP"
    },
    "Bands": {
      "trivial": "Trivial",
      "easy": "Easy",
      "medium": "Medium",
      "hard": "Hard",
      "deadly": "Deadly",
      "beyond-deadly": "Beyond Deadly"
    }
```

- [ ] **Step 5: Style** — append to `styles/tristons-combat-calculator.css`:

```css
.tcc-body { padding: 0.5rem; display: flex; flex-direction: column; gap: 0.5rem; }
.tcc-toolbar { display: flex; align-items: center; gap: 1rem; }
.tcc-columns { display: flex; gap: 1rem; }
.tcc-list { flex: 1; }
.tcc-list table { width: 100%; }
.tcc-list input { width: 4em; text-align: center; }
.tcc-unknown-cr input { border-color: var(--color-level-error, #b00); }
.tcc-results { border-top: 1px solid var(--color-border-light-primary, #999); padding-top: 0.5rem; }
.tcc-band { font-size: 1.4em; font-weight: bold; text-align: center; padding: 0.25rem; }
.tcc-band-trivial { color: #7a7a7a; }
.tcc-band-easy { color: #2e7d32; }
.tcc-band-medium { color: #558b2f; }
.tcc-band-hard { color: #ef6c00; }
.tcc-band-deadly { color: #c62828; }
.tcc-band-beyond-deadly { color: #7b1fa2; }
.tcc-empty { font-style: italic; text-align: center; }
```

- [ ] **Step 6: Static checks + tests**

Run: `node --check scripts/apps/combat-calculator.mjs`; `node --check scripts/core/gather.mjs`; `node -e "JSON.parse(require('fs').readFileSync('lang/en.json','utf8')); console.log('ok')"`; `npm test`
Expected: silent / `ok` / all engine tests PASS.

- [ ] **Step 7: Commit**

```bash
git add scripts/core/gather.mjs scripts/apps/combat-calculator.mjs templates/tcc-combat-calculator.hbs lang/en.json styles/tristons-combat-calculator.css
git commit -m "feat: calculator window with editable rows and full DMG breakdown"
```

---

### Task 7: Combat tracker header button

**Files:**
- Modify: `scripts/main.mjs`, `lang/en.json`, `styles/tristons-combat-calculator.css`

**Interfaces:**
- Consumes: `CombatCalculatorApp.open()` (already imported in `main.mjs` by the scaffold's registerMenu wiring).

- [ ] **Step 1: Add the hook** — append a top-level block to `scripts/main.mjs` (after the `Hooks.once("init", ...)` block):

```js
// GM-only button in the combat tracker header. v13 CombatTracker is an ApplicationV2 —
// the hook's second arg is an HTMLElement. Selector fallbacks cover sidebar layout drift;
// live-verified via /verify-module.
Hooks.on("renderCombatTracker", (_app, htmlEl) => {
  if (!game.user.isGM) return;
  const el = htmlEl instanceof HTMLElement ? htmlEl : htmlEl?.[0];
  if (!el || el.querySelector(".tcc-tracker-button")) return;
  const anchor = el.querySelector(".encounter-controls") ?? el.querySelector("header") ?? el;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "tcc-tracker-button inline-control icon fas fa-calculator";
  btn.dataset.tooltip = game.i18n.localize("TCC.CombatCalculator.Title");
  btn.setAttribute("aria-label", game.i18n.localize("TCC.CombatCalculator.Title"));
  btn.addEventListener("click", () => CombatCalculatorApp.open());
  anchor.appendChild(btn);
});
```

- [ ] **Step 2: Static check**

Run: `node --check scripts/main.mjs`
Expected: silent.

- [ ] **Step 3: Run tests** — `npm test`, expected: all PASS (nothing engine-side changed).
- [ ] **Step 4: Commit**

```bash
git add scripts/main.mjs
git commit -m "feat: combat tracker header button (GM only)"
```

---

### Task 8: Docs, release dry-run, final tidy

**Files:**
- Modify: `README.md`, `CLAUDE.md`, `.superpowers/sdd/progress.md`, `tools/tests/sample.test.mjs`

- [ ] **Step 1: Fill doc stubs** — resolve every `{{PLACEHOLDER}}` left in `README.md`, `CLAUDE.md`, `.superpowers/sdd/progress.md` with this module's actual values (Global Constraints table). `README.md`: public deploy — use the manifest-URL installation flow per the README's own comment and `docs/module-anatomy.md` Step 7 (manifest URL `https://github.com/triston-dev/tristons-combat-calculator/releases/latest/download/module.json`). Document: 2014 DMG rules, the SW5E auto +2 / `levelOffset` setting, and that >20 thresholds are linear extrapolation (non-official).
- [ ] **Step 2: Placeholder sweep**

Run (Git Bash):
```bash
grep -rn "{{" --include="*.md" --include="*.json" --include="*.mjs" . | grep -v node_modules | grep -v docs/superpowers | grep -v "\.hbs"
```
Expected: no output.

- [ ] **Step 3: Full test run + release dry-run**

Run: `npm test` then `npm run release`
Expected: tests PASS; release script produces a zip under its output path without error (delete the zip afterwards if it lands in the tree un-gitignored).

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "docs: fill module docs for 0.1.0"
```

---

### Task 9: Handoff — live verification

Not a coding task. Tell Triston the module is built and statically verified, and that the next step is `/verify-module` — a live smoke-test in local desktop Foundry (never the Sqyre world). Things only a live run can prove: registerMenu opens the window; combat-tracker button appears and opens it; gathering from a real combat/scene; input editing re-renders; CSS renders sanely.
