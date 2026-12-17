export const ELEMENTAL_ENERGY_MAX = 100;
// A fresh floor starts with enough shared energy to use the mage's basic spell.
export const ELEMENTAL_ENERGY_START = 10;
export const ELEMENTAL_ENERGY_BY_DIFFICULTY = Object.freeze({
  1: 5,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
});

export function createInitialElementalState() {
  return {
    energy: ELEMENTAL_ENERGY_START,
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
  return Number.isSafeInteger(state.energy) && state.energy >= 0 && state.energy <= ELEMENTAL_ENERGY_MAX &&
    Number.isSafeInteger(state.burnDamage) && state.burnDamage >= 0 && state.burnDamage <= 100000 &&
    Number.isInteger(state.burnTurns) && state.burnTurns >= 0 && state.burnTurns <= 3 &&
    Number.isFinite(state.damageReductionRatio) && state.damageReductionRatio >= 0 && state.damageReductionRatio <= 0.6 &&
    Number.isInteger(state.damageReductionHits) && state.damageReductionHits >= 0 && state.damageReductionHits <= 5 &&
    Number.isFinite(state.enemyDefenseDownRatio) && state.enemyDefenseDownRatio >= 0 && state.enemyDefenseDownRatio <= 0.5 &&
    Number.isInteger(state.enemyDefenseDownHits) && state.enemyDefenseDownHits >= 0 && state.enemyDefenseDownHits <= 5 &&
    (state.burnTurns > 0 || state.burnDamage === 0) &&
    (state.damageReductionHits > 0 || state.damageReductionRatio === 0) &&
    (state.enemyDefenseDownHits > 0 || state.enemyDefenseDownRatio === 0);
}

export function normalizeElementalState(state) {
  const initial = createInitialElementalState();
  if (!state || typeof state !== "object" || Array.isArray(state)) return initial;
  const normalized = {
    energy: Number.isSafeInteger(state.energy) ? Math.max(0, Math.min(ELEMENTAL_ENERGY_MAX, state.energy)) : 0,
    burnDamage: Number.isSafeInteger(state.burnDamage) ? Math.max(0, Math.min(100000, state.burnDamage)) : 0,
    burnTurns: Number.isInteger(state.burnTurns) ? Math.max(0, Math.min(3, state.burnTurns)) : 0,
    damageReductionRatio: Number.isFinite(state.damageReductionRatio) ? Math.max(0, Math.min(0.6, state.damageReductionRatio)) : 0,
    damageReductionHits: Number.isInteger(state.damageReductionHits) ? Math.max(0, Math.min(5, state.damageReductionHits)) : 0,
    enemyDefenseDownRatio: Number.isFinite(state.enemyDefenseDownRatio) ? Math.max(0, Math.min(0.5, state.enemyDefenseDownRatio)) : 0,
    enemyDefenseDownHits: Number.isInteger(state.enemyDefenseDownHits) ? Math.max(0, Math.min(5, state.enemyDefenseDownHits)) : 0,
  };
  if (normalized.burnTurns === 0) normalized.burnDamage = 0;
  if (normalized.damageReductionHits === 0) normalized.damageReductionRatio = 0;
  if (normalized.enemyDefenseDownHits === 0) normalized.enemyDefenseDownRatio = 0;
  return normalized;
}

export function gainElementalEnergy(state, amount) {
  const current = normalizeElementalState(state);
  if (!Number.isSafeInteger(amount) || amount <= 0) return { state: current, gained: 0 };
  const gained = Math.min(amount, ELEMENTAL_ENERGY_MAX - current.energy);
  return { state: { ...current, energy: current.energy + gained }, gained };
}

export function spendElementalEnergy(state, amount) {
  const current = normalizeElementalState(state);
  if (!Number.isSafeInteger(amount) || amount < 0 || current.energy < amount) {
    return { success: false, state: current, spent: 0 };
  }
  return {
    success: true,
    state: { ...current, energy: current.energy - amount },
    spent: amount,
  };
}

/** Clear temporary combat effects between enemies while keeping the shared gauge. */
export function clearElementalCombatEffects(state) {
  const current = normalizeElementalState(state);
  return { ...createInitialElementalState(), energy: current.energy };
}
