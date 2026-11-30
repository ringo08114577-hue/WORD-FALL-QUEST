/**
 * Boss equipment abilities and build synergies.
 *
 * Fractions are additive bonuses, then bounded so four equipped pieces cannot
 * make damage reduction or healing unbounded.
 */
const ABILITY_EFFECTS = Object.freeze({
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
  "forest-overlord": Object.freeze({ wordStreakDamagePerWord: 0.05, wordStreakMaxBonus: 0.40 }),
  "worldtree-guardian": Object.freeze({
    damageReduction: 0.15, healBonus: 0.25, wordHealRatio: 0.05,
    lowHpDamageReduction: 0.25,
  }),
});

const SYNERGIES = Object.freeze([
  Object.freeze({
    id: "earth-guardian",
    name: "大地の共鳴",
    requires: Object.freeze(["grandvel", "root-tortoise"]),
    effects: Object.freeze({ damageReduction: 0.12 }),
  }),
  Object.freeze({
    id: "ancient-growth",
    name: "古樹の共鳴",
    requires: Object.freeze(["loggar", "elder-ent"]),
    effects: Object.freeze({ healBonus: 0.20, wordHealRatio: 0.02 }),
  }),
  Object.freeze({
    id: "storm-hunt",
    name: "雷狩りの共鳴",
    requires: Object.freeze(["volgrif", "shadow-wolf"]),
    effects: Object.freeze({ criticalRateBonus: 8, damageBonus: 0.10 }),
  }),
  Object.freeze({
    id: "verdant-wind",
    name: "翠風の共鳴",
    requires: Object.freeze(["crystal-mantis", "forest-dragon"]),
    effects: Object.freeze({ elementalDamageBonus: 0.15 }),
  }),
  Object.freeze({
    id: "spirit-worldtree",
    name: "森霊の共鳴",
    requires: Object.freeze(["spirit-guardian", "worldtree-guardian"]),
    effects: Object.freeze({ damageBonus: 0.10, healBonus: 0.15 }),
  }),
]);

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/**
 * Build one normalized effect bundle from the four currently equipped items.
 * wordStreak counts completed words in the current floor; hp/maxHp enable
 * conditional effects. Unknown or legacy items safely contribute nothing.
 */
export function getEquipmentSpecialEffects(equipment = {}, {
  wordStreak = 0, hp = null, maxHp = null,
} = {}) {
  const equipped = equipment && typeof equipment === "object" ? equipment : {};
  const ids = [];
  for (const itemId of Object.values(equipped)) {
    if (typeof itemId !== "string") continue;
    // Item definitions attach the stable ID to the equipment itself.
    ids.push(itemId);
  }

  const abilityIds = new Set();
  const { ITEM_DEFINITIONS } = globalItemDefinitions;
  for (const itemId of ids) {
    const abilityId = ITEM_DEFINITIONS[itemId]?.specialAbility?.id;
    if (typeof abilityId === "string" && Object.hasOwn(ABILITY_EFFECTS, abilityId)) {
      abilityIds.add(abilityId);
    }
  }

  const totals = {
    damageBonus: 0, damageReduction: 0, lowHpDamageReduction: 0,
    healBonus: 0, lowHpHealBonus: 0, criticalRateBonus: 0,
    criticalDamageBonus: 0, elementalDamageBonus: 0, weaknessDamageBonus: 0,
    windDamageBonus: 0, wordHealRatio: 0, counterChance: 0,
    counterDamageRatio: 0, evadeChance: 0, evadeDamageMultiplier: 1,
    lowHpDamageBonus: 0, wordStreakDamagePerWord: 0, wordStreakMaxBonus: 0,
  };
  const sumKeys = [
    "damageBonus", "damageReduction", "lowHpDamageReduction", "healBonus",
    "lowHpHealBonus", "criticalRateBonus", "criticalDamageBonus",
    "elementalDamageBonus", "weaknessDamageBonus", "windDamageBonus",
    "wordHealRatio", "counterChance", "counterDamageRatio", "evadeChance",
    "lowHpDamageBonus", "wordStreakDamagePerWord", "wordStreakMaxBonus",
  ];

  for (const abilityId of abilityIds) {
    const effect = ABILITY_EFFECTS[abilityId];
    for (const key of sumKeys) totals[key] += effect[key] ?? 0;
    if (Number.isFinite(effect.evadeDamageMultiplier)) {
      totals.evadeDamageMultiplier = Math.min(
        totals.evadeDamageMultiplier, effect.evadeDamageMultiplier,
      );
    }
  }

  const activeSynergies = [];
  for (const synergy of SYNERGIES) {
    if (!synergy.requires.every((id) => abilityIds.has(id))) continue;
    activeSynergies.push(synergy.name);
    for (const key of sumKeys) totals[key] += synergy.effects[key] ?? 0;
  }

  const isLowHp = Number.isFinite(hp) && Number.isFinite(maxHp) &&
    maxHp > 0 && hp / maxHp <= 0.40;
  const safeStreak = Number.isSafeInteger(wordStreak)
    ? clamp(wordStreak, 0, 20) : 0;
  const streakBonus = Math.min(
    totals.wordStreakMaxBonus,
    totals.wordStreakDamagePerWord * safeStreak,
  );

  return Object.freeze({
    abilityIds: Object.freeze([...abilityIds]),
    activeSynergies: Object.freeze(activeSynergies),
    damageMultiplier: 1 + clamp(
      totals.damageBonus + streakBonus + (isLowHp ? totals.lowHpDamageBonus : 0),
      0, 0.80,
    ),
    damageReduction: clamp(totals.damageReduction, 0, 0.65),
    lowHpDamageReduction: clamp(totals.lowHpDamageReduction, 0, 0.50),
    healMultiplier: 1 + clamp(
      totals.healBonus + (isLowHp ? totals.lowHpHealBonus : 0), 0, 1,
    ),
    criticalRateBonus: clamp(totals.criticalRateBonus, 0, 30),
    criticalDamageBonus: clamp(totals.criticalDamageBonus, 0, 1),
    elementalDamageBonus: clamp(totals.elementalDamageBonus, 0, 0.80),
    weaknessDamageBonus: clamp(totals.weaknessDamageBonus, 0, 0.50),
    windDamageBonus: clamp(totals.windDamageBonus, 0, 0.80),
    wordHealRatio: clamp(totals.wordHealRatio, 0, 0.15),
    counterChance: clamp(totals.counterChance, 0, 0.60),
    counterDamageRatio: clamp(totals.counterDamageRatio, 0, 1.5),
    evadeChance: clamp(totals.evadeChance, 0, 0.60),
    evadeDamageMultiplier: clamp(totals.evadeDamageMultiplier, 0.10, 1),
    lowHpDamageBonus: isLowHp ? clamp(totals.lowHpDamageBonus, 0, 0.60) : 0,
  });
}

// Keep the data import isolated from items.js to avoid a circular dependency.
import { ITEM_DEFINITIONS as globalItemDefinitions } from "./data/items.js";

export const EQUIPMENT_BUILD_SYNERGIES = SYNERGIES;
export const EQUIPMENT_ABILITY_IDS = Object.freeze(Object.keys(ABILITY_EFFECTS));
