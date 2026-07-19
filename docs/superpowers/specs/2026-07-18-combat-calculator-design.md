# Triston's Combat Calculator — Design Spec

Date: 2026-07-18
Status: Approved

## Overview

A GM-only Foundry VTT module for **dnd5e** and **sw5e** worlds. A button in the combat
tracker header opens a standalone calculator window implementing the **2014 DMG**
encounter-difficulty rules, with an SW5E mode that treats player characters as higher
level than they really are (default +2) to account for SW5E character strength.

- Module id: `tristons-combat-calculator`
- Title: `Triston's Combat Calculator`
- Preset: app/tool (standalone ApplicationV2 window)
- Deploy model: **public** (GitHub releases, manifest + download URLs)
- Systems: dnd5e (min 5.2) and sw5e; verified Foundry v13

## Populating the calculator

On open, in priority order:

1. **Active combat exists** — combatants whose actor type is `character` populate the
   party list; combatants whose actor type is `npc` populate the monster list.
2. **No combat** — fall back to the current scene's tokens: player-owned character
   actors → party; hostile-disposition NPC tokens → monsters.

Both lists are then fully editable in the window:

- Add a blank row / remove any row.
- Edit a party row's level by hand.
- Edit a monster row's CR (and therefore XP) by hand.
- Monster XP is read from the actor (`system.details.xp.value`) when present,
  otherwise mapped from CR via the standard CR→XP table (CR 0 through CR 30).
- A "refresh from combat/scene" action re-pulls the lists, discarding manual edits.

## The math (2014 DMG)

1. **Per-character thresholds** — Easy/Medium/Hard/Deadly XP thresholds by character
   level (2014 DMG table, levels 1–20), summed across the party into four party
   thresholds.
2. **Monster XP** — sum of each monster's XP.
3. **Encounter multiplier** — by monster count: ×1 (1), ×1.5 (2), ×2 (3–6),
   ×2.5 (7–10), ×3 (11–14), ×4 (15+). Per the DMG, the multiplier row shifts **up one
   step** for parties of fewer than 3 characters and **down one step** for parties of 6
   or more (×0.5 exists below ×1 for the shifted-down single-monster case; ×5 above ×4
   for the shifted-up 15+ case).
4. **Difficulty band** — adjusted XP (monster XP × multiplier) compared against the
   party thresholds. Bands: Trivial (below Easy), Easy, Medium, Hard, Deadly,
   and "Beyond Deadly" when adjusted XP exceeds the Deadly threshold by a wide margin
   (adjusted XP ≥ 2 × Deadly threshold; below that it is still reported as Deadly).

### Displayed breakdown

The window shows the whole calculation, not just the verdict:

- Each party threshold (Easy/Medium/Hard/Deadly totals).
- Raw monster XP, monster count, the multiplier applied, adjusted XP.
- The resulting difficulty band, visually prominent.
- Each party row's *adjusted* level (see below) so the SW5E math is transparent.

## SW5E level adjustment

- World setting **Level offset** with an `auto` mode (default): +2 when
  `game.system.id === "sw5e"`, +0 otherwise. The GM can override `auto` with an
  explicit integer (including 0 or negative values).
- Adjusted level floors at 1.
- **Above level 20, extrapolate**: each threshold band continues growing by its own
  level-19→20 increment for every level past 20 (e.g. Deadly's 19→20 increment is
  applied per level beyond 20). Linear extension of the last table step; documented
  in the README as non-official math.

## Architecture

Framework: Foundry Module Master `templates/base` + **app/tool** preset overlay.

- `scripts/engine.mjs` (name per overlay conventions) — **pure rules engine**, no
  Foundry globals: threshold table, CR→XP table, multiplier logic, level offset +
  clamping + extrapolation, band classification. Exported functions take plain data
  (`[{level}]`, `[{xp}]`, offset) and return a result object.
- ApplicationV2 window class (per the overlay's app scaffold) — gathers actors from
  combat/scene, holds the editable row state, renders the breakdown via Handlebars,
  and calls the engine. GM-only.
- `renderCombatTracker` hook adds the header button (GM only).
- Handlebars template + namespaced CSS per the overlay.

## Error handling

- Empty party or empty monster list → window renders with a "nothing to calculate"
  notice instead of NaN output.
- Unknown/blank CR on a monster row → treated as XP 0 and flagged in the row.
- Non-integer or out-of-range manual input → clamped/rejected at input level.

## Testing

- `node --test` unit tests over the pure engine: threshold lookups, CR→XP mapping,
  multiplier selection incl. party-size shifts, offset application, level-1 floor,
  >20 extrapolation, band classification incl. Trivial and Beyond Deadly, empty-list
  behavior.
- Foundry-facing layer verified live via `/verify-module` (local desktop Foundry
  only — never the Sqyre-hosted campaign world).

## Out of scope

- 2024 DMG rules, daily XP budgets, XP awards (explicitly deferred).
- Modifying the combat tracker itself beyond adding the header button.
