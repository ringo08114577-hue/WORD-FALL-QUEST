/**
 * Declarative equipment ability effects and build synergies.
 * Add abilities here when they use effect keys supported by the battle engine.
 */
export const EQUIPMENT_ABILITY_EFFECTS = Object.freeze({
  grandvel: Object.freeze({ damageReduction: 0.14, lowHpDamageReduction: 0.10 }),
  morgal: Object.freeze({ damageBonus: 0.18 }),
  loggar: Object.freeze({ healBonus: 0.25 }),
  volgrif: Object.freeze({ criticalRateBonus: 12, criticalDamageBonus: 0.25 }),
  "elder-ent": Object.freeze({ wordHealRatio: 0.035 }),
  "thorn-queen": Object.freeze({ counterChance: 0.28, counterDamageRatio: 0.70 }),
  "crystal-mantis": Object.freeze({ elementalDamageBonus: 0.14, weaknessDamageBonus: 0.15 }),
  "mist-serpent": Object.freeze({ evadeChance: 0.20, evadeDamageMultiplier: 0.25 }),
  "moon-stag": Object.freeze({ lowHpDamageBonus: 0.30, lowHpHealBonus: 0.15 }),
  "shadow-wolf": Object.freeze({ wordStreakDamagePerWord: 0.04, wordStreakMaxBonus: 0.32 }),
  "root-tortoise": Object.freeze({ damageReduction: 0.22, lowHpDamageReduction: 0.08 }),
  "spirit-guardian": Object.freeze({ damageBonus: 0.10, healBonus: 0.15 }),
  "forest-dragon": Object.freeze({ damageBonus: 0.15, windDamageBonus: 0.25 }),
  "ice-arcana": Object.freeze({ elementalDamageBonus: 0.12, weaknessDamageBonus: 0.10 }),
  "frost-guard": Object.freeze({ damageReduction: 0.08 }),
  "glacier-counter": Object.freeze({ counterChance: 0.12, counterDamageRatio: 0.55 }),
  "snow-mend": Object.freeze({ healBonus: 0.15, wordHealRatio: 0.012 }),
  wolfstep: Object.freeze({ wordStreakDamagePerWord: 0.025, wordStreakMaxBonus: 0.20 }),
  "forest-overlord": Object.freeze({ wordStreakDamagePerWord: 0.05, wordStreakMaxBonus: 0.40 }),
  "worldtree-guardian": Object.freeze({
    damageReduction: 0.15, healBonus: 0.25, wordHealRatio: 0.05,
    lowHpDamageReduction: 0.25,
  }),
  "overlord-edge": Object.freeze({ wordStreakDamagePerWord: 0.035, wordStreakMaxBonus: 0.28 }),
  moonfire: Object.freeze({ damageBonus: 0.16, criticalRateBonus: 8 }),
  "astral-seed": Object.freeze({ elementalDamageBonus: 0.16, weaknessDamageBonus: 0.12 }),
  "overlord-aegis": Object.freeze({ damageReduction: 0.14, lowHpDamageReduction: 0.08 }),
  "spirit-counter": Object.freeze({ counterChance: 0.16, counterDamageRatio: 0.70 }),
  moonveil: Object.freeze({ evadeChance: 0.14, evadeDamageMultiplier: 0.30 }),
  "worldroot-plate": Object.freeze({ damageReduction: 0.16, lowHpDamageReduction: 0.10 }),
  "spirit-cadence": Object.freeze({ healBonus: 0.20, wordHealRatio: 0.022 }),
  "overlord-heart": Object.freeze({ lowHpDamageBonus: 0.20, lowHpHealBonus: 0.10 }),
  "spirit-sigil": Object.freeze({ criticalRateBonus: 9, criticalDamageBonus: 0.20 }),
  "endless-combo": Object.freeze({ wordStreakDamagePerWord: 0.03, wordStreakMaxBonus: 0.24 }),
  thornfang: Object.freeze({ damageBonus: 0.14 }),
  "elder-ent-focus": Object.freeze({ elementalDamageBonus: 0.14, weaknessDamageBonus: 0.10 }),
  "mantis-ward": Object.freeze({ damageReduction: 0.10 }),
  "elder-rootwall": Object.freeze({ healBonus: 0.12, wordHealRatio: 0.015 }),
  "thornwood-plate": Object.freeze({ damageReduction: 0.12, lowHpDamageReduction: 0.05 }),
  mistweave: Object.freeze({ healBonus: 0.16, wordHealRatio: 0.012 }),
  "prism-heart": Object.freeze({ elementalDamageBonus: 0.18, weaknessDamageBonus: 0.12 }),
  moonroot: Object.freeze({ wordStreakDamagePerWord: 0.02, wordStreakMaxBonus: 0.16 }),
});

export const EQUIPMENT_SYNERGY_DEFINITIONS = Object.freeze([
  Object.freeze({
    id: "earth-guardian", name: "大地の共鳴",
    requires: Object.freeze(["grandvel", "spirit-guardian"]),
    effects: Object.freeze({ damageReduction: 0.12 }),
  }),
  Object.freeze({
    id: "ancient-growth", name: "古樹の共鳴",
    requires: Object.freeze(["loggar", "moon-stag"]),
    effects: Object.freeze({ healBonus: 0.20, wordHealRatio: 0.02 }),
  }),
  Object.freeze({
    id: "storm-hunt", name: "雷狩りの共鳴",
    requires: Object.freeze(["volgrif", "shadow-wolf"]),
    effects: Object.freeze({ criticalRateBonus: 8, damageBonus: 0.10 }),
  }),
  Object.freeze({
    id: "verdant-wind", name: "翠霞の共鳴",
    requires: Object.freeze(["crystal-mantis", "mist-serpent"]),
    effects: Object.freeze({ elementalDamageBonus: 0.15 }),
  }),
  Object.freeze({
    id: "spirit-worldtree", name: "森霊の共鳴",
    requires: Object.freeze(["spirit-guardian", "worldtree-guardian"]),
    effects: Object.freeze({ damageBonus: 0.10, healBonus: 0.15 }),
  }),
]);
