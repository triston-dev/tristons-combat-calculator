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
