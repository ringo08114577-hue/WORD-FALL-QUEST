import { isElementId, ELEMENT_LABELS } from "./elements.js";

/** The elemental mage uses only these four base elements. */
export const ELEMENTAL_MAGE_ELEMENTS = Object.freeze([
  "fire", "water", "wind", "earth",
]);

export const ELEMENTAL_ELEMENT_INFO = Object.freeze({
  fire: Object.freeze({ label: "炎", symbol: "🔥", skillName: "火球" }),
  water: Object.freeze({ label: "水", symbol: "💧", skillName: "水弾" }),
  wind: Object.freeze({ label: "風", symbol: "🌪️", skillName: "風刃" }),
  earth: Object.freeze({ label: "土", symbol: "🪨", skillName: "岩槍" }),
});

/** Difficulty bands used only by the two steps of an elemental combo. */
export const ELEMENTAL_COMBO_WORD_DIFFICULTY_RANGES = Object.freeze({
  first: Object.freeze({ min: 1, max: 2 }),
  second: Object.freeze({ min: 3, max: 4 }),
});

/** The first element uses Lv.1-2; while an element is pending, the follow-up uses Lv.3-4. */
export function getElementalComboWordDifficultyRange(state) {
  return state?.previousElement
    ? ELEMENTAL_COMBO_WORD_DIFFICULTY_RANGES.second
    : ELEMENTAL_COMBO_WORD_DIFFICULTY_RANGES.first;
}

/**
 * Ordered reactions: A→B and B→A are intentionally different spells.
 * Four elements produce all 12 ordered pairs without repeating the same element.
 */
export const ELEMENTAL_COMBINATIONS = Object.freeze({
  "fire|water": Object.freeze({
    id: "steam-burst", name: "蒸気爆発", effectLabel: "追加ダメージ強化・敵の防御を2回弱める", damageMultiplier: 1.28,
    enemyDefenseDownRatio: 0.18, enemyDefenseDownHits: 2,
  }),
  "water|fire": Object.freeze({
    id: "boiling-flare", name: "沸騰炎撃", effectLabel: "追加ダメージ強化・燃焼を2回与える", damageMultiplier: 1.22,
    burnRatio: 0.2, burnTurns: 2,
  }),
  "fire|wind": Object.freeze({
    id: "flame-storm", name: "炎嵐", effectLabel: "追加ダメージ強化・燃焼を2回与える", damageMultiplier: 1.25,
    burnRatio: 0.16, burnTurns: 2,
  }),
  "wind|fire": Object.freeze({
    id: "fire-wheel", name: "火走旋風", effectLabel: "高い追加ダメージ・会心率アップ", damageMultiplier: 1.34,
    criticalChanceBonus: 0.14,
  }),
  "fire|earth": Object.freeze({
    id: "lava-eruption", name: "溶岩噴出", effectLabel: "最大級の追加ダメージ・燃焼を2回", damageMultiplier: 1.4,
    burnRatio: 0.2, burnTurns: 2,
  }),
  "earth|fire": Object.freeze({
    id: "volcanic-spear", name: "火山岩砕き", effectLabel: "追加ダメージ強化・敵の防御を2回弱める", damageMultiplier: 1.3,
    enemyDefenseDownRatio: 0.28, enemyDefenseDownHits: 2,
  }),
  "water|wind": Object.freeze({
    id: "frost-mist", name: "氷霧", effectLabel: "敵の防御を3回弱める", damageMultiplier: 1.2,
    enemyDefenseDownRatio: 0.24, enemyDefenseDownHits: 3,
  }),
  "wind|water": Object.freeze({
    id: "healing-squall", name: "癒しの豪雨", effectLabel: "攻撃しながら最大HPの12%を回復", damageMultiplier: 1.18,
    healRatio: 0.12,
  }),
  "water|earth": Object.freeze({
    id: "mudslide", name: "泥濘崩し", effectLabel: "敵の防御を3回弱める", damageMultiplier: 1.2,
    enemyDefenseDownRatio: 0.3, enemyDefenseDownHits: 3,
  }),
  "earth|water": Object.freeze({
    id: "spring-barrier", name: "岩清水の結界", effectLabel: "攻撃しながら次の敵攻撃を22%軽減", damageMultiplier: 1.12,
    damageReductionRatio: 0.22, damageReductionHits: 2,
  }),
  "wind|earth": Object.freeze({
    id: "sandstorm", name: "砂嵐", effectLabel: "追加ダメージ強化・敵の防御を2回弱める", damageMultiplier: 1.24,
    enemyDefenseDownRatio: 0.22, enemyDefenseDownHits: 2,
  }),
  "earth|wind": Object.freeze({
    id: "stone-cyclone", name: "岩石竜巻", effectLabel: "高い追加ダメージ・会心率アップ", damageMultiplier: 1.36,
    criticalChanceBonus: 0.1,
  }),
});

/** Same-element reactions are available while the mage's resonance passive is equipped. */
export const ELEMENTAL_RESONANCES = Object.freeze({
  "fire|fire": Object.freeze({
    id: "crimson-resonance", name: "紅蓮共鳴",
    effectLabel: "超高威力・大燃焼を3回与える",
    damageMultiplier: 1.55, burnRatio: 0.32, burnTurns: 3, sameElementResonance: true,
  }),
  "water|water": Object.freeze({
    id: "flowing-resonance", name: "清流共鳴",
    effectLabel: "攻撃しながら最大HPの25%回復・次の敵攻撃を18%軽減（2回）",
    damageMultiplier: 1.18, healRatio: 0.25,
    damageReductionRatio: 0.18, damageReductionHits: 2, sameElementResonance: true,
  }),
  "wind|wind": Object.freeze({
    id: "gale-resonance", name: "疾風共鳴",
    effectLabel: "3連撃が会心率55%・会心ダメージ+80%で襲う",
    damageMultiplier: 1.32, criticalChanceBonus: 0.55,
    criticalDamageBonus: 0.8, sameElementResonance: true,
  }),
  "earth|earth": Object.freeze({
    id: "earth-resonance", name: "大地共鳴",
    effectLabel: "高威力・敵の被ダメージを48%増加（3回）",
    damageMultiplier: 1.5, enemyDefenseDownRatio: 0.48, enemyDefenseDownHits: 3,
    sameElementResonance: true,
  }),
});

function isElementalMageElement(element) {
  return ELEMENTAL_MAGE_ELEMENTS.includes(element);
}

function getCombinationKey(firstElement, secondElement) {
  return firstElement + "|" + secondElement;
}

export function getElementalCombination(firstElement, secondElement) {
  if (!isElementalMageElement(firstElement) ||
      !isElementalMageElement(secondElement) ||
      firstElement === secondElement) return null;
  return ELEMENTAL_COMBINATIONS[getCombinationKey(firstElement, secondElement)] ?? null;
}

export function getElementalResonance(element) {
  if (!isElementalMageElement(element)) return null;
  return ELEMENTAL_RESONANCES[getCombinationKey(element, element)] ?? null;
}

/** Return legal follow-ups; the optional fourth choice is the passive-enabled same-element resonance. */
export function getElementalFollowUpOptions(firstElement, { includeSameElementResonance = false } = {}) {
  if (!isElementalMageElement(firstElement)) return [];
  return ELEMENTAL_MAGE_ELEMENTS
    .filter((nextElement) => includeSameElementResonance || nextElement !== firstElement)
    .map((element) => Object.freeze({
      element,
      label: ELEMENTAL_ELEMENT_INFO[element].label,
      symbol: ELEMENTAL_ELEMENT_INFO[element].symbol,
      skillName: ELEMENTAL_ELEMENT_INFO[element].skillName,
      combo: element === firstElement
        ? getElementalResonance(element)
        : getElementalCombination(firstElement, element),
    }))
    .filter((option) => option.combo !== null);
}

export function createInitialElementalState() {
  return {
    previousElement: null,
    burnDamage: 0,
    burnTurns: 0,
    damageReductionRatio: 0,
    damageReductionHits: 0,
    enemyDefenseDownRatio: 0,
    enemyDefenseDownHits: 0,
  };
}

export function isValidElementalState(state) {
  if (!state || typeof state !== "object" || Array.isArray(state)) return false;
  // The old energy field and old thunder pending state remain readable for save compatibility.
  if (Object.hasOwn(state, "energy") &&
      (!Number.isSafeInteger(state.energy) || state.energy < 0 || state.energy > 100)) return false;
  return (state.previousElement === undefined || state.previousElement === null ||
      isElementId(state.previousElement)) &&
    Number.isSafeInteger(state.burnDamage) && state.burnDamage >= 0 && state.burnDamage <= 100000 &&
    Number.isInteger(state.burnTurns) && state.burnTurns >= 0 && state.burnTurns <= 3 &&
    Number.isFinite(state.damageReductionRatio) && state.damageReductionRatio >= 0 && state.damageReductionRatio <= 0.6 &&
    Number.isInteger(state.damageReductionHits) && state.damageReductionHits >= 0 && state.damageReductionHits <= 5 &&
    Number.isFinite(state.enemyDefenseDownRatio) && state.enemyDefenseDownRatio >= 0 && state.enemyDefenseDownRatio <= 0.65 &&
    Number.isInteger(state.enemyDefenseDownHits) && state.enemyDefenseDownHits >= 0 && state.enemyDefenseDownHits <= 5 &&
    (state.burnTurns > 0 || state.burnDamage === 0) &&
    (state.damageReductionHits > 0 || state.damageReductionRatio === 0) &&
    (state.enemyDefenseDownHits > 0 || state.enemyDefenseDownRatio === 0);
}

export function normalizeElementalState(state) {
  const initial = createInitialElementalState();
  if (!state || typeof state !== "object" || Array.isArray(state)) return initial;
  const normalized = {
    previousElement: isElementalMageElement(state.previousElement) ? state.previousElement : null,
    burnDamage: Number.isSafeInteger(state.burnDamage) ? Math.max(0, Math.min(100000, state.burnDamage)) : 0,
    burnTurns: Number.isInteger(state.burnTurns) ? Math.max(0, Math.min(3, state.burnTurns)) : 0,
    damageReductionRatio: Number.isFinite(state.damageReductionRatio) ? Math.max(0, Math.min(0.6, state.damageReductionRatio)) : 0,
    damageReductionHits: Number.isInteger(state.damageReductionHits) ? Math.max(0, Math.min(5, state.damageReductionHits)) : 0,
    enemyDefenseDownRatio: Number.isFinite(state.enemyDefenseDownRatio) ? Math.max(0, Math.min(0.65, state.enemyDefenseDownRatio)) : 0,
    enemyDefenseDownHits: Number.isInteger(state.enemyDefenseDownHits) ? Math.max(0, Math.min(5, state.enemyDefenseDownHits)) : 0,
  };
  if (normalized.burnTurns === 0) normalized.burnDamage = 0;
  if (normalized.damageReductionHits === 0) normalized.damageReductionRatio = 0;
  if (normalized.enemyDefenseDownHits === 0) normalized.enemyDefenseDownRatio = 0;
  return normalized;
}

/**
 * Store the first element. A different second element triggers its ordered
 * reaction. The mage's passive can also turn a repeated element into resonance.
 */
export function applyElementalAttribute(state, nextElement, { sameElementResonance = false } = {}) {
  const current = normalizeElementalState(state);
  if (!isElementalMageElement(nextElement)) return { state: current, combo: null };
  const previousElement = current.previousElement;
  if (!previousElement) {
    return { state: { ...current, previousElement: nextElement }, combo: null };
  }
  if (previousElement === nextElement) {
    const resonance = sameElementResonance ? getElementalResonance(nextElement) : null;
    if (!resonance) {
      return { state: { ...current, previousElement: nextElement }, combo: null };
    }
    return {
      state: { ...current, previousElement: null },
      combo: resonance,
      previousElement,
      nextElement,
    };
  }
  return {
    state: { ...current, previousElement: null },
    combo: getElementalCombination(previousElement, nextElement),
    previousElement,
    nextElement,
  };
}

/** Clear temporary effects after an enemy is defeated but keep the pending element. */
export function clearElementalCombatEffects(state) {
  const current = normalizeElementalState(state);
  return { ...createInitialElementalState(), previousElement: current.previousElement };
}

export function getPendingElementLabel(state) {
  const element = normalizeElementalState(state).previousElement;
  return element ? ELEMENT_LABELS[element] : "";
}
