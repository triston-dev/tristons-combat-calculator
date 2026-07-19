// Generalized from tristons-loot-generator (Triston's Loot Generator/) — a minimal working
// ApplicationV2 window, converted .js -> .mjs per this project's plain-ESM house stack
// (CLAUDE.md #2; both shipped exemplars are plain ESM, loot-gen just happens to use a bare
// `.js` extension for its own app files rather than `.mjs`).
//
// - `HandlebarsApplicationMixin`/`ApplicationV2` destructure: scripts/apps/table-manager.js:26
//   (`const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;`).
// - `static DEFAULT_OPTIONS` (id/window/position/actions) + `static PARTS`:
//   scripts/apps/table-manager.js:46-69 (TableManagerApp; see docs/application-v2-apps.md
//   "Worked example" for the annotated version of this exact snippet).
// - Instance-tracking + close() override: scripts/apps/history.js:89-127 (HistoryApp) — the
//   TRUE SINGLETON pattern (one window per client), picked here as the simpler default per
//   docs/application-v2-apps.md step 4. If your app instead needs multiple independent
//   instances open at once (e.g. one window per some-id, like a distribution window per loot
//   session), swap this for the Map-keyed variant instead: `static instances = new Map()`,
//   key it in the constructor, and give `static open(key)` a `.get(key)`/`.set(key, this)`
//   shape — see scripts/apps/distribution.js:254-269,298-302,304-307 in the exemplar and
//   docs/application-v2-apps.md step 4 / "Instance tracking — Map-keyed" for the full pattern.

import { MODULE_ID } from "../config.mjs";
import { evaluateEncounter, resolveLevelOffset, parseCr, xpForCr } from "../core/engine.mjs";
import { gatherRows } from "../core/gather.mjs";

// REQUIRED — these are NOT bare globals in Foundry v13; they live under
// foundry.applications.api (exemplar: table-manager.js:26). Omitting this line makes the
// whole module fail to import at load ("HandlebarsApplicationMixin is not defined"), which
// silently kills init — caught in the 2026-07-16 live check.
const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

export class CombatCalculatorApp extends HandlebarsApplicationMixin(ApplicationV2) {
  /** Singleton — one CombatCalculatorApp window per client. Swap for a Map (see header) if not. */
  static instance = null;

  /** Focuses the existing window, or renders a new one. */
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

  // Public close() override (never _onClose — see docs/application-v2-apps.md Gotchas /
  // scripts/apps/history.js:124-127). The `=== this` identity guard stops a stale/late
  // close() call from nulling out a newer singleton that has since replaced it.
  async close(options) {
    if (CombatCalculatorApp.instance === this) CombatCalculatorApp.instance = null;
    return super.close(options);
  }

  #levelOffset() {
    return resolveLevelOffset(game.settings.get(MODULE_ID, "levelOffset"), game.system.id);
  }

  // ---------------------------------------------------------------------
  // Context preparation
  // ---------------------------------------------------------------------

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

  // ---------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------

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
