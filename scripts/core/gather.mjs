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
