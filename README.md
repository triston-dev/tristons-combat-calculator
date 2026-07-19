<!-- Module-README skeleton, assembled per docs/module-anatomy.md and docs/release-and-deploy.md,
     structure modeled on tristons-transformations README.md:1-45 (Grim Hollow/Tooling/tristons-transformations/README.md)
     — title, Requirements, Installation, Usage, (Content attribution if applicable) sections. -->

# Triston's Combat Calculator

A GM encounter-difficulty calculator using the 2014 DMG rules, for dnd5e and sw5e (SW5E player characters count as 2 levels higher by default).

## Requirements

- Foundry VTT **v13** (verified on 13.351)
- The **dnd5e** system, **v5.2 or later** (verified on 5.3.3)

## Installation

<!-- Private-path modules (module.private.json): keep this section, no manifest URL.
     Public-path modules (module.public.json): replace with the manifest-URL install flow —
     see docs/release-and-deploy.md "Public path" and docs/module-anatomy.md Step 7. -->

This module is not published to the Foundry package repository (no manifest URL). Install it
manually: upload the module folder or a release zip into `Data/modules/tristons-combat-calculator/` and enable
it from Setup → Add-on Modules.

## Usage

<!-- Describe what the module actually does once it does something. -->

## Development

- `npm install` — installs `@foundryvtt/foundryvtt-cli` (only devDependency).
- `npm test` — runs `node --test` over `tools/tests/**/*.test.mjs`.
- `npm run release` — builds `release/tristons-combat-calculator-<version>.zip` via `tools/release.mjs`.

See this module's own `CLAUDE.md` for house working rules, and the Foundry Module Master repo's
`docs/` playbooks for the conventions this scaffold follows.
