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
