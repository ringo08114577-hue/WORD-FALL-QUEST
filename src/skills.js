/** Skill lookup, progression, and character-specific loadout helpers. */
import { SKILL_DEFINITIONS } from "./data/skills.js";
import { CHARACTERS, DEFAULT_CHARACTER_ID, isValidCharacterId } from "./characters.js";
import { getWordDifficultyLevelFromLength } from "./word-difficulty.js";
export { SKILL_DEFINITIONS };

export const SKILL_EQUIP_SLOT_COUNT = 4;
export const PASSIVE_SKILL_EQUIP_SLOT_COUNT = 1;
const LEGACY_PASSIVE_SKILL_EQUIP_SLOT_COUNT = 2;
export const TOTAL_SKILL_EQUIP_SLOT_COUNT =
  SKILL_EQUIP_SLOT_COUNT + PASSIVE_SKILL_EQUIP_SLOT_COUNT;

// Retired elemental skills remain accepted in old saves, then normalize away.
const LEGACY_ELEMENTAL_SKILL_PASSIVE = Object.freeze({
  "elemental-fire-ring": false,
  "elemental-inferno-cannon": false,
  "elemental-healing-rain": false,
  "elemental-water-mirror": false,
  "elemental-gale": false,
  "elemental-tempest": false,
  "elemental-stone-wall": false,
  "elemental-earthquake": false,
  "elemental-thunderbolt": false,
  "elemental-chain-lightning": false,
  "elemental-heaven-thunder": false,
  "elemental-flame-remnant": true,
  "elemental-water-blessing": true,
  "elemental-wind-acceleration": true,
  "elemental-earth-guardian": true,
  "elemental-thunder-resonance": true,
});
const LEGACY_ELEMENTAL_SKILL_IDS = new Set(Object.keys(LEGACY_ELEMENTAL_SKILL_PASSIVE));

export function getSkillsForCharacter(characterId) {
  if (!isValidCharacterId(characterId)) return [];
  return Object.entries(SKILL_DEFINITIONS).filter(([, skill]) => skill.characterId === characterId);
}
export function isSkillAvailableForCharacter(skillId, characterId) {
  return Boolean(isValidCharacterId(characterId) &&
    Object.hasOwn(SKILL_DEFINITIONS, skillId) &&
    SKILL_DEFINITIONS[skillId].characterId === characterId);
}
export function createInitialEquippedSkillIds(characterId = DEFAULT_CHARACTER_ID) {
  const selectedId = isValidCharacterId(characterId) ? characterId : DEFAULT_CHARACTER_ID;
  const characterSkills = getSkillsForCharacter(selectedId);
  const equipped = characterSkills
    .filter(([, skill]) => skill.passive !== true && skill.initiallyEquipped === true)
    .map(([id]) => id).slice(0, SKILL_EQUIP_SLOT_COUNT);
  const equippedPassives = characterSkills
    .filter(([, skill]) => skill.passive === true && skill.initiallyEquipped === true)
    .map(([id]) => id).slice(0, PASSIVE_SKILL_EQUIP_SLOT_COUNT);
  return [
    ...equipped,
    ...Array(SKILL_EQUIP_SLOT_COUNT - equipped.length).fill(null),
    ...equippedPassives,
    ...Array(PASSIVE_SKILL_EQUIP_SLOT_COUNT - equippedPassives.length).fill(null),
  ];
}
export function isValidEquippedSkillIds(skillIds, characterId = null) {
  if (!Array.isArray(skillIds) || skillIds.length !== TOTAL_SKILL_EQUIP_SLOT_COUNT ||
      !skillIds.slice(0, SKILL_EQUIP_SLOT_COUNT).some((id) => id !== null)) return false;
  if (characterId !== null && !isValidCharacterId(characterId)) return false;
  if (characterId === "elemental-mage") {
    return skillIds.every((id, index) =>
      id === createInitialEquippedSkillIds("elemental-mage")[index]);
  }
  const seen = new Set();
  for (let index = 0; index < skillIds.length; index += 1) {
    const id = skillIds[index];
    if (id === null) continue;
    const skill = typeof id === "string" && Object.hasOwn(SKILL_DEFINITIONS, id)
      ? SKILL_DEFINITIONS[id] : null;
    const legacyPassive = LEGACY_ELEMENTAL_SKILL_PASSIVE[id];
    const passive = skill ? skill.passive === true : legacyPassive === true;
    const known = Boolean(skill) || LEGACY_ELEMENTAL_SKILL_IDS.has(id);
    const passiveSlot = index >= SKILL_EQUIP_SLOT_COUNT;
    if (!known || seen.has(id) || passive !== passiveSlot) return false;
    if (characterId !== null && !isSkillAvailableForCharacter(id, characterId)) return false;
    seen.add(id);
  }
  return true;
}
export function normalizeEquippedSkillIds(skillIds, characterId = DEFAULT_CHARACTER_ID) {
  const selectedId = isValidCharacterId(characterId) ? characterId : DEFAULT_CHARACTER_ID;
  if (selectedId === "elemental-mage" ||
      !Array.isArray(skillIds) || skillIds.length === 0) {
    return createInitialEquippedSkillIds(selectedId);
  }
  const source = skillIds;
  const active = Array(SKILL_EQUIP_SLOT_COUNT).fill(null);
  const passive = Array(PASSIVE_SKILL_EQUIP_SLOT_COUNT).fill(null);
  const seen = new Set();
  for (let index = 0; index < SKILL_EQUIP_SLOT_COUNT; index += 1) {
    const id = source[index];
    if (isSkillAvailableForCharacter(id, selectedId) &&
        SKILL_DEFINITIONS[id].passive !== true && !seen.has(id)) {
      active[index] = id;
      seen.add(id);
    }
  }
  const passiveCandidates = [
    ...source.slice(SKILL_EQUIP_SLOT_COUNT),
    ...source.slice(0, SKILL_EQUIP_SLOT_COUNT).filter((id) => SKILL_DEFINITIONS[id]?.passive === true),
  ];
  let passiveIndex = 0;
  for (const id of passiveCandidates) {
    if (passiveIndex >= PASSIVE_SKILL_EQUIP_SLOT_COUNT) break;
    if (isSkillAvailableForCharacter(id, selectedId) &&
        SKILL_DEFINITIONS[id].passive === true && !seen.has(id)) {
      passive[passiveIndex] = id;
      seen.add(id);
      passiveIndex += 1;
    }
  }
  const activeSlots = active.some((id) => id !== null)
    ? active
    : createInitialEquippedSkillIds(selectedId).slice(0, SKILL_EQUIP_SLOT_COUNT);
  return [...activeSlots, ...passive];
}
export function createInitialCharacterSkillLoadouts() {
  return Object.fromEntries(CHARACTERS.map((character) => [
    character.id, createInitialEquippedSkillIds(character.id),
  ]));
}
export function isValidCharacterSkillLoadouts(loadouts) {
  if (!loadouts || typeof loadouts !== "object" || Array.isArray(loadouts)) return false;
  const ids = CHARACTERS.map((character) => character.id);
  if (Object.keys(loadouts).length !== ids.length || !ids.every((id) => Object.hasOwn(loadouts, id))) return false;
  return CHARACTERS.every((character) => {
    const slots = loadouts[character.id];
    return Array.isArray(slots) &&
      (slots.length === SKILL_EQUIP_SLOT_COUNT ||
        slots.length === TOTAL_SKILL_EQUIP_SLOT_COUNT ||
        slots.length === SKILL_EQUIP_SLOT_COUNT + LEGACY_PASSIVE_SKILL_EQUIP_SLOT_COUNT) &&
      slots.every((id) => id === null || typeof id === "string") &&
      new Set(slots.filter((id) => id !== null)).size === slots.filter((id) => id !== null).length;
  });
}
export function normalizeCharacterSkillLoadouts(loadouts) {
  const source = loadouts && typeof loadouts === "object" && !Array.isArray(loadouts) ? loadouts : {};
  return Object.fromEntries(CHARACTERS.map((character) => [
    character.id, normalizeEquippedSkillIds(source[character.id], character.id),
  ]));
}
export function getSkillDefinition(skillId) {
  return Object.hasOwn(SKILL_DEFINITIONS, skillId) ? SKILL_DEFINITIONS[skillId] : null;
}
export const SKILL_EVOLUTION_GOLD_COST = 200;
const FOREST_EVOLUTION_MATERIAL = "forest-dragon-seal";
const FROZEN_EVOLUTION_MATERIAL = "ice-dragon-core";
export function getSkillEvolutionRecipe(skillId) {
  const skill = getSkillDefinition(skillId);
  if (!skill) return null;
  return Object.freeze({
    materialId: skill.characterId === "elemental-mage" ? FROZEN_EVOLUTION_MATERIAL : FOREST_EVOLUTION_MATERIAL,
    materialQuantity: 1, gold: SKILL_EVOLUTION_GOLD_COST,
  });
}
export function getSkillDisplayName(skillId, evolved = false) {
  const skill = getSkillDefinition(skillId);
  if (!skill) return "スキル";
  return evolved && typeof skill.evolvedName === "string" ? skill.evolvedName : skill.name;
}
export function isValidEvolvedSkillIds(skillIds, skillLevels) {
  if (!Array.isArray(skillIds) || !skillLevels || typeof skillLevels !== "object" || Array.isArray(skillLevels)) return false;
  const seen = new Set();
  for (const id of skillIds) {
    const skill = getSkillDefinition(id);
    const retired = LEGACY_ELEMENTAL_SKILL_IDS.has(id);
    if ((!skill && !retired) || seen.has(id) ||
        skillLevels[id] !== (skill?.maxLevel ?? 5)) return false;
    seen.add(id);
  }
  return true;
}
export function normalizeEvolvedSkillIds(skillIds, skillLevels) {
  if (!Array.isArray(skillIds)) return [];
  const normalized = [];
  const seen = new Set();
  for (const id of skillIds) {
    const skill = getSkillDefinition(id);
    if (!skill || seen.has(id) || skillLevels?.[id] !== (skill.maxLevel ?? 5)) continue;
    normalized.push(id); seen.add(id);
  }
  return normalized;
}
export const SKILL_CATEGORY_LABELS = Object.freeze({
  attack: "攻撃", magic: "魔法", heal: "回復", defense: "防御", support: "補助", passive: "パッシブ",
});
export function getSkillWordDifficultyRange(skillId) {
  const skill = getSkillDefinition(skillId);
  if (!skill) return null;
  return {
    min: getWordDifficultyLevelFromLength(skill.minWordLength ?? 3),
    max: getWordDifficultyLevelFromLength(skill.maxWordLength ?? 4),
  };
}
function levelValue(values, index, fallback = 0) {
  return Array.isArray(values) && Number.isFinite(values[index]) ? values[index] : fallback;
}
export function getSkillEffectForLevel(skillId, currentLevel, evolved = false) {
  const skill = getSkillDefinition(skillId);
  if (!skill) return null;
  const level = currentLevel ?? skill.startingLevel ?? 1;
  if (!Number.isInteger(level) || level < 1 || level > (skill.maxLevel ?? 5)) return null;
  const index = level - 1, effect = skill.effect;
  let result;
  if (!effect && skill.category === "magic") result = {
    type: "magic", damageMultiplier: skill.damageMultiplier ?? 1, element: skill.element,
  };
  else if (!effect) result = { type: "attack", damageMultiplier: skill.damageMultiplier ?? 1 };
  else if (effect.type === "heal") result = {
    type: "heal", amount: levelValue(effect.amountByLevel, index),
    hpRatio: levelValue(effect.hpRatioByLevel, index),
  };
  else if (effect.type === "defense") result = {
    type: "defense", bonus: levelValue(effect.bonusByLevel, index), hits: effect.hits,
  };
  else if (effect.type === "attack-buff") result = {
    type: "attack-buff", multiplier: levelValue(effect.multiplierByLevel, index), uses: effect.uses,
  };
  else if (effect.type === "gouki-charge") result = {
    type: "gouki-charge", amount: levelValue(effect.amountByLevel, index),
  };
  else if (effect.type === "gouki-low-hp-charge") result = {
    type: "gouki-low-hp-charge",
    baseAmount: levelValue(effect.baseAmountByLevel, index),
    missingHpBonus: levelValue(effect.missingHpBonusByLevel, index),
  };
  else if (effect.type === "gouki-attack") result = {
    type: "gouki-attack",
    damageMultiplier: levelValue(effect.damageMultiplierByLevel, index, 1),
    gainAmount: levelValue(effect.gainAmountByLevel, index),
  };
  else if (effect.type === "gouki-consume-attack") result = {
    type: "gouki-consume-attack",
    consumeAmount: effect.consumeAmount,
    bonusPerStack: levelValue(effect.bonusPerStackByLevel, index),
    breakGuard: effect.breakGuard === true,
  };
  else if (effect.type === "gouki-consume-all") result = {
    type: "gouki-consume-all",
    bonusPerStack: levelValue(effect.bonusPerStackByLevel, index),
    breakGuard: effect.breakGuard === true,
  };
  else if (effect.type === "gouki-defense") result = {
    type: "gouki-defense",
    consumeAmount: effect.consumeAmount,
    bonus: levelValue(effect.bonusByLevel, index),
    hits: effect.hits,
  };
  else if (effect.type === "gouki-limit-break") result = {
    type: "gouki-limit-break", multiplier: levelValue(effect.multiplierByLevel, index, 2),
  };
  else if (effect.type === "gouki-passive-breaker") result = {
    type: "gouki-passive", passiveKind: "breaker",
    threshold: effect.threshold,
    damageMultiplier: levelValue(effect.damageMultiplierByLevel, index, 1),
  };
  else if (effect.type === "gouki-passive-resonance") result = {
    type: "gouki-passive", passiveKind: "resonance",
    threshold: levelValue(effect.thresholdByLevel, index, effect.highThreshold),
    damageMultiplier: levelValue(effect.multiplierByLevel, index, 1.2),
    highThreshold: effect.highThreshold,
    highDamageMultiplier: levelValue(effect.highMultiplierByLevel, index, 1.5),
  };
  else if (effect.type === "regen-drain-attack") result = {
    type: "regen-drain-attack",
    damageMultiplier: levelValue(effect.damageMultiplierByLevel, index, 1),
    drainRatio: levelValue(effect.drainRatioByLevel, index, 0.5),
  };
  else if (effect.type === "regen-overhp-attack") result = {
    type: "regen-overhp-attack",
    damageMultiplier: levelValue(effect.damageMultiplierByLevel, index, 1),
    bonusAtFullOverHp: levelValue(effect.bonusAtFullOverHpByLevel, index, 0.5),
  };
  else if (effect.type === "regen-overhp-gain") result = {
    type: "regen-overhp-gain",
    amount: levelValue(effect.amountByLevel, index),
  };
  else if (effect.type === "regen-overhp-cap") result = {
    type: "regen-overhp-cap",
    capMultiplier: levelValue(effect.capMultiplierByLevel, index, 1),
  };
  else if (effect.type === "regen-drain-boost") result = {
    type: "regen-drain-boost",
    drainRatioBonus: levelValue(effect.drainRatioBonusByLevel, index),
  };
  else if (effect.type === "shadow-attack") result = {
    type: "shadow-attack",
    damageMultiplier: levelValue(effect.damageMultiplierByLevel, index, 1),
    criticalMultiplier: levelValue(effect.criticalMultiplierByLevel, index, 2),
    heavyMultiplier: levelValue(effect.heavyMultiplierByLevel, index, 3),
    baseHeavyRate: levelValue(effect.baseHeavyRateByLevel, index),
    hitCount: effect.hitCount ?? 1,
    damageBonusPerCriticalRatePoint: levelValue(
      effect.damageBonusPerCriticalRatePointByLevel, index, 0,
    ),
  };
  else if (effect.type === "shadow-focus") result = {
    type: "shadow-focus",
    criticalRateBonus: levelValue(effect.criticalRateBonusByLevel, index),
  };
  else if (effect.type === "shadow-passive") result = {
    type: "shadow-passive",
    heavyRateBonus: levelValue(effect.heavyRateBonusByLevel, index),
  };
  else if (effect.type === "shadow-instinct-passive") result = {
    type: "shadow-instinct-passive",
    damageBonusPerCorrectWord: levelValue(effect.damageBonusPerCorrectWordByLevel, index),
    maxDamageBonus: effect.maxDamageBonus ?? 0.4,
  };
  else if (effect.type === "shadow-floor-critical-passive") result = {
    type: "shadow-floor-critical-passive",
    damageBonusPerCritical: levelValue(effect.damageBonusPerCriticalByLevel, index),
    maxDamageBonus: effect.maxDamageBonus ?? 1,
  };
  else if (effect.type === "elemental-magic") result = {
    type: "elemental-magic", element: effect.element,
    damageMultiplier: levelValue(effect.damageMultiplierByLevel, index, 1),
    hitCount: effect.hitCount ?? 1,
    burnRatio: levelValue(effect.burnRatioByLevel, index), burnTurns: effect.burnTurns ?? 0,
    criticalChance: levelValue(effect.criticalChanceByLevel, index),
    criticalMultiplier: levelValue(effect.criticalMultiplierByLevel, index, 2),
    enemyDefenseDownRatio: levelValue(effect.enemyDefenseDownRatioByLevel, index),
    enemyDefenseDownHits: effect.enemyDefenseDownHits ?? 0,
  };
  else if (effect.type === "elemental-heal") result = {
    type: "elemental-heal", element: effect.element,
    hpRatio: levelValue(effect.hpRatioByLevel, index),
  };
  else if (effect.type === "elemental-ward") result = {
    type: "elemental-ward", element: effect.element,
    damageReduction: levelValue(effect.damageReductionByLevel, index), hits: effect.hits,
  };
  else if (effect.type === "elemental-passive") result = {
    type: "elemental-passive", passiveKind: effect.passiveKind,
    bonus: levelValue(effect.bonusByLevel, index),
  };
  else return null;

  if (!evolved) return result;
  if (result.type === "attack" || result.type === "magic") return {
    ...result, damageMultiplier: Number((result.damageMultiplier * 1.2).toFixed(2)),
  };
  if (result.type === "heal") return {
    ...result, amount: result.amount + 20,
    hpRatio: Math.min(0.9, Number(((result.hpRatio ?? 0) + 0.1).toFixed(1))),
  };
  if (result.type === "defense") return { ...result, bonus: result.bonus + 10 };
  if (result.type === "attack-buff") return { ...result, multiplier: Number((result.multiplier + 0.2).toFixed(1)) };
  if (result.type === "gouki-charge") return { ...result, amount: result.amount + 5 };
  if (result.type === "gouki-low-hp-charge") return {
    ...result, baseAmount: result.baseAmount + 2, missingHpBonus: result.missingHpBonus + 3,
  };
  if (result.type === "gouki-attack") return {
    ...result, damageMultiplier: Number((result.damageMultiplier + 0.2).toFixed(2)),
    gainAmount: result.gainAmount + 2,
  };
  if (result.type === "gouki-consume-attack" || result.type === "gouki-consume-all") return {
    ...result, bonusPerStack: Number((result.bonusPerStack + 0.1).toFixed(2)),
  };
  if (result.type === "gouki-defense") return { ...result, bonus: result.bonus + 15 };
  if (result.type === "gouki-limit-break") return {
    ...result, multiplier: Number((result.multiplier + 0.5).toFixed(2)),
  };
  if (result.type === "gouki-passive") return {
    ...result, damageMultiplier: Number((result.damageMultiplier + 0.1).toFixed(2)),
    highDamageMultiplier: result.highDamageMultiplier
      ? Number((result.highDamageMultiplier + 0.1).toFixed(2)) : undefined,
  };
  if (result.type === "shadow-attack") return {
    ...result,
    damageMultiplier: Number((result.damageMultiplier * 1.1).toFixed(2)),
    criticalMultiplier: Number((result.criticalMultiplier + 0.2).toFixed(2)),
    heavyMultiplier: Number((result.heavyMultiplier + 0.3).toFixed(2)),
    baseHeavyRate: Math.min(0.95, Number((result.baseHeavyRate + 0.02).toFixed(2))),
    damageBonusPerCriticalRatePoint: Number(
      (result.damageBonusPerCriticalRatePoint + 0.001).toFixed(4),
    ),
  };
  if (result.type === "shadow-focus") return {
    ...result, criticalRateBonus: result.criticalRateBonus + 5,
  };
  if (result.type === "shadow-passive") return {
    ...result, heavyRateBonus: Number((result.heavyRateBonus + 0.01).toFixed(2)),
  };
  if (result.type === "shadow-instinct-passive") return {
    ...result,
    damageBonusPerCorrectWord: Number((result.damageBonusPerCorrectWord + 0.005).toFixed(4)),
    maxDamageBonus: result.maxDamageBonus + 0.05,
  };
  if (result.type === "shadow-floor-critical-passive") return {
    ...result,
    damageBonusPerCritical: Number((result.damageBonusPerCritical + 0.005).toFixed(4)),
    maxDamageBonus: result.maxDamageBonus + 0.1,
  };
  if (result.type === "elemental-magic") return {
    ...result,
    damageMultiplier: Number((result.damageMultiplier * 1.2).toFixed(2)),
    burnRatio: result.burnRatio > 0 ? Number((result.burnRatio + 0.05).toFixed(2)) : 0,
    criticalChance: result.criticalChance > 0 ? Math.min(0.6, Number((result.criticalChance + 0.05).toFixed(2))) : 0,
    criticalMultiplier: result.criticalChance > 0 ? Number((result.criticalMultiplier + 0.2).toFixed(2)) : result.criticalMultiplier,
  };
  if (result.type === "elemental-heal") return { ...result, hpRatio: Math.min(0.6, Number((result.hpRatio + 0.1).toFixed(2))) };
  if (result.type === "elemental-ward") return { ...result, damageReduction: Math.min(0.6, Number((result.damageReduction + 0.05).toFixed(2))) };
  if (result.type === "elemental-passive") return {
    ...result,
    bonus: Number((result.bonus + (result.passiveKind === "resonance" ? 0.15 : 0.05)).toFixed(2)),
  };
  return result;
}
export function getSkillEffectLabel(effect) {
  if (!effect) return "効果情報なし";
  if (effect.type === "attack") return "攻撃威力 ×" + effect.damageMultiplier;
  if (effect.type === "magic") return "魔力 ×" + effect.damageMultiplier;
  if (effect.type === "heal") return "HPを回復";
  if (effect.type === "defense") return "防御力 +" + effect.bonus;
  if (effect.type === "attack-buff") return "次の攻撃 ×" + effect.multiplier;
  if (effect.type === "gouki-charge") return "轟気 +" + effect.amount + "（ダメージなし）";
  if (effect.type === "gouki-low-hp-charge") return "HPが減るほど轟気獲得量アップ（基本 +" + effect.baseAmount + "）";
  if (effect.type === "gouki-attack") return "攻撃 ×" + effect.damageMultiplier + " · 轟気 +" + effect.gainAmount;
  if (effect.type === "gouki-consume-attack") return "轟気 " + effect.consumeAmount + "個消費 · 消費数に応じて威力上昇";
  if (effect.type === "gouki-consume-all") return "轟気を全消費 · 消費数に応じて威力上昇";
  if (effect.type === "gouki-defense") return "轟気 " + effect.consumeAmount + "個消費 · 防御 +" + effect.bonus + "（" + effect.hits + "回）";
  if (effect.type === "gouki-limit-break") return "次の轟気獲得量 ×" + effect.multiplier;
  if (effect.type === "gouki-passive" && effect.passiveKind === "breaker") return "轟気 " + effect.threshold + "個以上でボス防御ギミックを破壊";
  if (effect.type === "gouki-passive" && effect.passiveKind === "resonance") return "轟気 " + effect.threshold + "個以上で攻撃 ×" + effect.damageMultiplier + " · 50個以上でさらに強化";
  if (effect.type === "regen-drain-attack") return "攻撃 ×" + effect.damageMultiplier + " · 与ダメージの " + Math.round(effect.drainRatio * 100) + "% を吸収";
  if (effect.type === "regen-overhp-attack") return "攻撃 ×" + effect.damageMultiplier + " · オーバーHP量でさらに威力上昇";
  if (effect.type === "regen-overhp-gain") return "オーバーHP +" + effect.amount;
  if (effect.type === "regen-overhp-cap") return "オーバーHP上限 ×" + effect.capMultiplier;
  if (effect.type === "regen-drain-boost") return "ドレイン吸収率 +" + Math.round(effect.drainRatioBonus * 100) + "%";
  if (effect.type === "shadow-attack") return effect.hitCount + "連撃 · 会心 ×" +
    effect.criticalMultiplier + " · 重撃 ×" + effect.heavyMultiplier +
    (effect.damageBonusPerCriticalRatePoint > 0 ? " · 会心率に応じて威力上昇" : "");
  if (effect.type === "shadow-focus") return "次の攻撃の会心率 +" + effect.criticalRateBonus + "%";
  if (effect.type === "shadow-passive") return "会心後の重撃率 +" + Math.round(effect.heavyRateBonus * 100) + "%";
  if (effect.type === "shadow-instinct-passive") return "連続正解1問につき攻撃力 +" +
    Math.round(effect.damageBonusPerCorrectWord * 100) + "%（最大 +" +
    Math.round(effect.maxDamageBonus * 100) + "%）";
  if (effect.type === "shadow-floor-critical-passive") return "会心1回につき攻撃力 +" +
    Math.round(effect.damageBonusPerCritical * 100) + "%（最大 +" +
    Math.round(effect.maxDamageBonus * 100) + "%）";
  if (effect.type === "elemental-magic") return "魔力 ×" + effect.damageMultiplier +
    " · " + ({ fire: "炎", water: "水", wind: "風", earth: "土", thunder: "雷" }[effect.element] ?? "元素") + "属性" +
    (effect.hitCount > 1 ? " · " + effect.hitCount + "連撃" : "") +
    (effect.burnRatio > 0 ? " · 燃焼" : "") + (effect.criticalChance > 0 ? " · 会心" : "");
  if (effect.type === "elemental-heal") return "HP +" + Math.round(effect.hpRatio * 100) + "%";
  if (effect.type === "elemental-ward") return "被ダメージ -" + Math.round(effect.damageReduction * 100) + "%（" + effect.hits + "回）";
  if (effect.type === "elemental-passive") return "パッシブ · " + ({ burn: "燃焼強化", heal: "回復強化", "multi-hit": "多段攻撃強化", ward: "防御強化", critical: "会心ダメージ強化", resonance: "属性共鳴の威力強化" }[effect.passiveKind] ?? "元素強化") + " +" + Math.round(effect.bonus * 100) + "%";
  return "効果あり";
}

function formatCalculationValue(value) {
  return Number.isFinite(value) ? Number(value.toFixed(2)).toString() : "0";
}

/** スキル工房に表示する、短く読みやすい効果・ダメージ説明。 */
export function getSkillCalculationText(skillId, currentLevel, evolved = false) {
  const skill = getSkillDefinition(skillId);
  const effect = getSkillEffectForLevel(skillId, currentLevel, evolved);
  if (!skill || !effect) return "効果を表示できません。";

  const value = formatCalculationValue;
  const damageStat = effect.type === "magic" || skill.category === "magic" ? "魔力" : "攻撃力";
  const damage = (multiplier) =>
    "ダメージ：" + damageStat + " × " + value(multiplier) + "倍" +
    (skill.characterId === "gou-swordsman" ? "（轟気が多いほどさらに強化）" : "");

  switch (effect.type) {
    case "attack":
    case "magic":
      return damage(effect.damageMultiplier) + "。敵の防御や属性で最終ダメージが変わるよ。";
    case "gouki-charge":
      return "轟気を +" + effect.amount + " 獲得（攻撃はしない）。";
    case "gouki-low-hp-charge":
      return "HPが減っているほど轟気を多く獲得（基本 +" + effect.baseAmount + "）。";
    case "gouki-attack":
      return damage(effect.damageMultiplier) + "。さらに轟気 +" + effect.gainAmount + "。";
    case "gouki-consume-attack":
      return "轟気を " + effect.consumeAmount + " 個消費。消費した轟気1個につき、攻撃倍率 +" +
        Math.round(effect.bonusPerStack * 100) + "%。";
    case "gouki-consume-all":
      return "轟気をすべて消費。消費した轟気1個につき、攻撃倍率 +" +
        Math.round(effect.bonusPerStack * 100) + "%。";
    case "gouki-defense":
      return "轟気を " + effect.consumeAmount + " 個消費し、防御力 +" +
        effect.bonus + "（敵の攻撃 " + effect.hits + " 回分）。";
    case "gouki-limit-break":
      return "次に獲得する轟気の量を " + value(effect.multiplier) + "倍にする。";
    case "gouki-passive":
      if (effect.passiveKind === "breaker") {
        return "轟気 " + effect.threshold + " 個以上で、ボスの防御を破壊。攻撃も ×" +
          value(effect.damageMultiplier) + "倍になる。";
      }
      return "轟気 " + effect.threshold + " 個以上で攻撃 ×" +
        value(effect.damageMultiplier) + "倍。さらに " + effect.highThreshold +
        " 個以上なら ×" + value(effect.highDamageMultiplier) + "倍。";
    case "regen-drain-attack":
      return damage(effect.damageMultiplier) + "。与えたダメージの " +
        Math.round(effect.drainRatio * 100) + "% をHPに吸収（パッシブで上昇）。";
    case "regen-overhp-attack":
      return damage(effect.damageMultiplier) + "。オーバーHPが多いほど強くなり、最大でさらに +" +
        Math.round(effect.bonusAtFullOverHp * 200) + "%。";
    case "regen-overhp-gain":
      return "オーバーHPを +" + effect.amount + " 獲得（上限まで）。";
    case "regen-overhp-cap":
      return "オーバーHPの上限が最大HPの " + value(effect.capMultiplier) + "倍になる。";
    case "regen-drain-boost":
      return "ドレイン攻撃のHP吸収率 +" + Math.round(effect.drainRatioBonus * 100) + "%。";
    case "elemental-magic": {
      const element = { fire: "炎", water: "水", wind: "風", earth: "土", thunder: "雷" }[effect.element] ?? "元素";
      return element + "属性。魔力 ×" + value(effect.damageMultiplier) + "の魔法攻撃。別属性なら12種類の属性合成、同じ属性ならパッシブによる属性共鳴が発動する。"+
        (effect.hitCount > 1 ? "・" + effect.hitCount + "連撃" : "") +
        (effect.burnRatio > 0 ? "・燃焼 " + effect.burnTurns + "回" : "") +
        (effect.criticalChance > 0 ? "・会心率 " + Math.round(effect.criticalChance * 100) + "%" : "") +
        (effect.enemyDefenseDownRatio > 0 ? "・敵被ダメージ +" + Math.round(effect.enemyDefenseDownRatio * 100) + "%" : "") + "。";
    }
    case "elemental-heal":
      return "最大HPの " + Math.round(effect.hpRatio * 100) + "%を回復。";
    case "elemental-ward":
      return "次の敵の攻撃 " + effect.hits + " 回のダメージを " + Math.round(effect.damageReduction * 100) + "%軽減。";
    case "elemental-passive":
      if (effect.passiveKind === "resonance") {
        return "同じ属性魔法を2回続けると属性共鳴。炎：威力1.55倍＋32%燃焼3回／水：最大HP25%回復＋18%軽減2回／風：会心率55%・会心威力+80%／土：敵の被ダメージ+48%を3回。さらに共鳴の威力 +" + Math.round(effect.bonus * 100) + "%。";
      }
      return "常時効果。対応する元素効果を +" + Math.round(effect.bonus * 100) + "%。";
    case "heal":
      return "HPを「" + effect.amount + "」と「最大HPの " +
        Math.round(effect.hpRatio * 100) + "%」のうち、高い方だけ回復。";
    case "defense":
      return "防御力 +" + effect.bonus + "（敵の攻撃 " + effect.hits + " 回分）。";
    case "attack-buff":
      return "次の攻撃 " + effect.uses + " 回のダメージが " +
        value(effect.multiplier) + "倍になる。";
    case "shadow-attack":
      return "通常：" + damage(effect.damageMultiplier) +
        " ／ 会心：" + value(effect.criticalMultiplier) + "倍 ／ 重撃：" +
        value(effect.heavyMultiplier) + "倍（会心の代わりに発動）" +
        (effect.hitCount > 1 ? "。これを " + effect.hitCount + " 回攻撃し、合計ダメージ。" : "。") +
        " 会心時に一定確率で重撃になる。" +
        (effect.damageBonusPerCriticalRatePoint > 0
          ? " 会心率が5%を超える分、1ポイントごとに威力 +" +
            value(effect.damageBonusPerCriticalRatePoint * 100) + "%。"
          : "");
    case "shadow-instinct-passive":
      return "連続正解1問につき攻撃力 +" +
        value(effect.damageBonusPerCorrectWord * 100) + "%。最大 +" +
        value(effect.maxDamageBonus * 100) + "%。ミスで連続分はリセット。";
    case "shadow-floor-critical-passive":
      return "この階層で会心が1回発生するたび攻撃力 +" +
        value(effect.damageBonusPerCritical * 100) + "%。最大 +" +
        value(effect.maxDamageBonus * 100) + "%。階層クリア・失敗で回数リセット。";
    case "shadow-focus":
      return "次の攻撃の会心率を +" + effect.criticalRateBonus + "%（最大80%）。";
    case "shadow-passive":
      return "会心が出たとき、重撃になる確率を +" +
        Math.round(effect.heavyRateBonus * 100) + "%。";
    default:
      return damage(effect.damageMultiplier ?? skill.damageMultiplier ?? 1);
  }
}

export function createInitialSkillLevels() {
  return Object.fromEntries(Object.entries(SKILL_DEFINITIONS).map(([id, skill]) => [id, skill.startingLevel ?? 1]));
}
export function isValidSkillLevels(levels) {
  if (!levels || typeof levels !== "object" || Array.isArray(levels)) return false;
  return Object.entries(levels).every(([id, level]) => {
    const skill = SKILL_DEFINITIONS[id];
    const legacyElementalSkill = LEGACY_ELEMENTAL_SKILL_IDS.has(id);
    return (Boolean(skill) || legacyElementalSkill) && Number.isInteger(level) &&
      level >= 1 && level <= (skill?.maxLevel ?? 5);
  });
}
export function normalizeSkillLevels(levels) {
  const source = levels && typeof levels === "object" && !Array.isArray(levels) ? levels : {};
  return Object.fromEntries(Object.entries(SKILL_DEFINITIONS).map(([id, skill]) => {
    const level = source[id];
    return [id, Number.isInteger(level) && level >= 1 && level <= (skill.maxLevel ?? 5) ? level : (skill.startingLevel ?? 1)];
  }));
}
export function getSkillUpgradeCost(skillId, currentLevel) {
  const skill = getSkillDefinition(skillId);
  if (!skill || !Number.isInteger(currentLevel) || currentLevel < 1 || currentLevel >= (skill.maxLevel ?? 5)) return null;
  const cost = skill.upgradeCosts?.[currentLevel - 1];
  return Number.isSafeInteger(cost) && cost > 0 ? cost : null;
}
