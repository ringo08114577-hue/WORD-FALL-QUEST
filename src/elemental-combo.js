import { isElementId, ELEMENT_LABELS } from "./elements.js";

/** The elemental mage uses only these four base elements. */
export const ELEMENTAL_MAGE_ELEMENTS = Object.freeze([
  "fire", "water", "wind", "earth",
]);

/**
 * Ordered reactions: A→B and B→A are intentionally different spells.
 * Four elements produce all 12 ordered pairs without repeating the same element.
 */
export const ELEMENTAL_COMBINATIONS = Object.freeze({
  "fire|water": Object.freeze({
    id: "steam-burst", name: "蒸気爆発", damageMultiplier: 1.28,
    enemyDefenseDownRatio: 0.18, enemyDefenseDownHits: 2,
  }),
  "water|fire": Object.freeze({
    id: "boiling-flare", name: "沸騰炎撃", damageMultiplier: 1.22,
    burnRatio: 0.2, burnTurns: 2,
  }),
  "fire|wind": Object.freeze({
    id: "flame-storm", name: "炎嵐", damageMultiplier: 1.25,
    burnRatio: 0.16, burnTurns: 2,
  }),
  "wind|fire": Object.freeze({
    id: "fire-wheel", name: "火走旋風", damageMultiplier: 1.34,
    criticalChanceBonus: 0.14,
  }),
  "fire|earth": Object.freeze({
    id: "lava-eruption", name: "溶岩噴出", damageMultiplier: 1.4,
    burnRatio: 0.2, burnTurns: 2,
  }),
  "earth|fire": Object.freeze({
    id: "volcanic-spear", name: "火山岩砕き", damageMultiplier: 1.3,
    enemyDefenseDownRatio: 0.28, enemyDefenseDownHits: 2,
  }),
  "water|wind": Object.freeze({
    id: "frost-mist", name: "氷霧", damageMultiplier: 1.2,
    enemyDefenseDownRatio: 0.24, enemyDefenseDownHits: 3,
  }),
  "wind|water": Object.freeze({
    id: "healing-squall", name: "癒しの豪雨", damageMultiplier: 1.18,
    healRatio: 0.12,
  }),
  "water|earth": Object.freeze({
    id: "mudslide", name: "泥濘崩し", damageMultiplier: 1.2,
    enemyDefenseDownRatio: 0.3, enemyDefenseDownHits: 3,
  }),
  "earth|water": Object.freeze({
    id: "spring-barrier", name: "岩清水の結界", damageMultiplier: 1.12,
    damageReductionRatio: 0.22, damageReductionHits: 2,
  }),
  "wind|earth": Object.freeze({
    id: "sandstorm", name: "砂嵐", damageMultiplier: 1.24,
    enemyDefenseDownRatio: 0.22, enemyDefenseDownHits: 2,
  }),
  "earth|wind": Object.freeze({
    id: "stone-cyclone", name: "岩石竜巻", damageMultiplier: 1.36,
    criticalChanceBonus: 0.1,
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

/** Return every legal follow-up; order determines the resulting spell. */
export function getElementalFollowUpOptions(firstElement) {
  if (!isElementalMageElement(firstElement)) return [];
  return ELEMENTAL_MAGE_ELEMENTS
    .filter((nextElement) => nextElement !== firstElement)
    .map((element) => Object.freeze({
      element,
      label: ELEMENT_LABELS[element],
      combo: getElementalCombination(firstElement, element),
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
 * reaction and clears the chain. Repeating the same element refreshes waiting.
 */
export function applyElementalAttribute(state, nextElement) {
  const current = normalizeElementalState(state);
  if (!isElementalMageElement(nextElement)) return { state: current, combo: null };
  const previousElement = current.previousElement;
  if (!previousElement || previousElement === nextElement) {
    return {
      state: { ...current, previousElement: nextElement },
      combo: null,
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
