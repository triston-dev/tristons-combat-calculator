// Entry-point shape generalized from tristons-transformations scripts/module.mjs:1-8
// (Grim Hollow/Tooling/tristons-transformations/scripts/module.mjs) — the
// `Hooks.once("init")` top-level registration block. That file also wires a sheet tab,
// dnd5e CONFIG entries, and several gameplay hooks specific to its own subsystem; this
// skeleton keeps only the generic shape (settings registration + load-confirmation log)
// every scaffolded module starts from.

import { MODULE_ID } from "./config.mjs";
import { CombatCalculatorApp } from "./apps/combat-calculator.mjs";

Hooks.once("init", () => {
  // Register world/client settings here.

  game.settings.register(MODULE_ID, "levelOffset", {
    name: "TCC.Settings.levelOffset.Name",
    hint: "TCC.Settings.levelOffset.Hint",
    scope: "world",
    config: true,
    type: String,
    default: "auto"
  });

  game.settings.registerMenu(MODULE_ID, "combatCalculator", {
    name: "TCC.CombatCalculator.Title",
    label: "TCC.CombatCalculator.MenuLabel",
    hint: "TCC.CombatCalculator.MenuHint",
    icon: "fas fa-calculator",
    type: CombatCalculatorApp,
    restricted: true
  });

  console.log(`${MODULE_ID} | loaded`);
});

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
