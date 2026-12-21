import { isElementId, ELEMENT_IDS, ELEMENT_LABELS } from "./elements.js";

/**
 * Attribute reactions for the elemental mage.
 * The order of the two elements does not change the reaction.
 */
export const ELEMENTAL_COMBINATIONS = Object.freeze({
  "fire|water": Object.freeze({
    id: "steam-burst", name: "蒸気爆発", damageMultiplier: 1.25,
    enemyDefenseDownRatio: 0.15, enemyDefenseDownHits: 2,
  }),
  "fire|wind": Object.freeze({
    id: "flame-storm", name: "炎嵐", damageMultiplier: 1.3,
    burnRatio: 0.12, burnTurns: 1,
  }),
  "earth|fire": Object.freeze({
    id: "lava-eruption", name: "溶岩噴出", damageMultiplier: 1.35,
    burnRatio: 0.1, burnTurns: 2,
  }),
  "fire|thunder": Object.freeze({
    id: "explosive-spark", name: "爆雷", damageMultiplier: 1.35,
    criticalChanceBonus: 0.12,
  }),
  "thunder|water": Object.freeze({
    id: "conductive-wave", name: "雷導", damageMultiplier: 1.25,
    enemyDefenseDownRatio: 0.2, enemyDefenseDownHits: 3,
  }),
  "water|wind": Object.freeze({
    id: "freezing-mist", name: "氷霧", damageMultiplier: 1.18,
    enemyDefenseDownRatio: 0.22, enemyDefenseDownHits: 2,
  }),
  "earth|water": Object.freeze({
    id: "mudslide", name: "泥濘", damageMultiplier: 1.2,
    enemyDefenseDownRatio: 0.3, enemyDefenseDownHits: 2,
  }),
  "thunder|wind": Object.freeze({
    id: "lightning-tempest", name: "雷迅", damageMultiplier: 1.3,
    criticalChanceBonus: 0.1, enemyDefenseDownRatio: 0.12,
    enemyDefenseDownHits: 2,
  }),
  "earth|wind": Object.freeze({
    id: "sandstorm", name: "砂嵐", damageMultiplier: 1.2,
    enemyDefenseDownRatio: 0.25, enemyDefenseDownHits: 2,
  }),
  "earth|thunder": Object.freeze({
    id: "seismic-discharge", name: "地脈放電", damageMultiplier: 1.3,
    enemyDefenseDownRatio: 0.25, enemyDefenseDownHits: 2,
  }),
});

function getCombinationKey(firstElement, secondElement) {
  return [firstElement, secondElement].sort().join("|");
}

export function getElementalCombination(firstElement, secondElement) {
  if (!isElementId(firstElement) || !isElementId(secondElement) ||
      firstElement === secondElement) return null;
  return ELEMENTAL_COMBINATIONS[getCombinationKey(firstElement, secondElement)] ?? null;
}

/** Return every valid second attribute and its reaction for the pending attribute. */
export function getElementalFollowUpOptions(firstElement) {
  if (!isElementId(firstElement)) return [];
  return ELEMENT_IDS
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
  // Accept the old energy field while loading existing saves; it is ignored after migration.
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
    previousElement: isElementId(state.previousElement) ? state.previousElement : null,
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
 * Apply the automatic previous-attribute + next-attribute rule.
 * Repeating the same attribute refreshes it; a different attribute reacts and clears the chain.
 */
export function applyElementalAttribute(state, nextElement) {
  const current = normalizeElementalState(state);
  if (!isElementId(nextElement)) return { state: current, combo: null };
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

/** Clear temporary enemy/player effects after an enemy is defeated, preserving the pending attribute. */
export function clearElementalCombatEffects(state) {
  const current = normalizeElementalState(state);
  return { ...createInitialElementalState(), previousElement: current.previousElement };
}

export function getPendingElementLabel(state) {
  const element = normalizeElementalState(state).previousElement;
  return element ? ELEMENT_LABELS[element] : "";
}
