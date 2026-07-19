<!-- Module-README skeleton, assembled per docs/module-anatomy.md and docs/release-and-deploy.md,
     structure modeled on tristons-transformations README.md:1-45 (Grim Hollow/Tooling/tristons-transformations/README.md)
     — title, Requirements, Installation, Usage, (Content attribution if applicable) sections. -->

# Triston's Combat Calculator

A GM encounter-difficulty calculator using the 2014 DMG rules, for dnd5e and sw5e (SW5E player characters count as 2 levels higher by default).

## Requirements

- Foundry VTT **v13** (verified on 13.351)
- The **dnd5e** system, **v5.2 or later** (verified on 5.3.3), or the **sw5e** system

## Installation

In Foundry: **Add-on Modules → Install Module**, paste this manifest URL, and click Install:

```
https://github.com/triston-dev/tristons-combat-calculator/releases/latest/download/module.json
```

Then enable **Triston's Combat Calculator** in your world's **Manage Modules**.

## Usage

GM-only. A calculator button appears in the combat tracker header (and under the GM's Settings →
Combat Calculator menu entry). Opening it reads the active combat — or, if there's no active
combat, the current scene's tokens — into editable party and monster lists. Add, remove, or
hand-edit rows (level, CR) and the window recalculates live, showing:

- Party XP thresholds (Easy / Medium / Hard / Deadly), per the 2014 DMG's XP-thresholds-by-level
  table
- Raw monster XP (sum of each monster's CR-based XP)
- The monster-count multiplier, including the DMG's party-size shifts (multiplier steps down for
  larger parties, up for smaller ones)
- Adjusted XP (raw XP × multiplier)
- The difficulty verdict: Trivial, Easy, Medium, Hard, Deadly, or Beyond Deadly (adjusted XP at
  least twice the Deadly threshold — not an official DMG band, added here for clarity at the high
  end)

### SW5E support

In an sw5e world, the world setting **Level offset** (Settings → Configure Settings →
Combat Calculator) defaults to `auto`, which adds +2 to every PC's level before threshold lookup
(sw5e characters are commonly played several levels "ahead" of the dnd5e XP tables they share).
In dnd5e worlds `auto` adds +0. Set any integer (e.g. `2`, `0`, `-1`) to override the automatic
behavior in either system. Adjusted levels never drop below 1.

### Levels above 20

The 2014 DMG's XP threshold tables stop at level 20. For adjusted levels above 20, this module
extrapolates each threshold band linearly, using that band's own level-19-to-20 increment as the
per-level step. **This is not official DMG math** — treat high-level results as an estimate, not
a rules citation.

## Development

- `npm install` — installs `@foundryvtt/foundryvtt-cli` (only devDependency).
- `npm test` — runs `node --test` over `tools/tests/**/*.test.mjs`.
- `npm run release` — builds `release/tristons-combat-calculator-<version>.zip` via `tools/release.mjs`.

See this module's own `CLAUDE.md` for house working rules, and the Foundry Module Master repo's
`docs/` playbooks for the conventions this scaffold follows.
