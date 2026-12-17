import test from "node:test";
import assert from "node:assert/strict";
import {
  ELEMENTAL_ENERGY_MAX, ELEMENTAL_ENERGY_START, ELEMENTAL_ENERGY_BY_DIFFICULTY,
  createInitialElementalState, isValidElementalState, normalizeElementalState,
  gainElementalEnergy, spendElementalEnergy, clearElementalCombatEffects,
} from "./elemental-energy.js";

test("元素エネルギーの難易度別獲得量と100上限を守る", () => {
  assert.deepEqual(ELEMENTAL_ENERGY_BY_DIFFICULTY, { 1: 5, 2: 8, 3: 12, 4: 16, 5: 20 });
  let state = createInitialElementalState();
  assert.equal(ELEMENTAL_ENERGY_START, 10);
  assert.equal(state.energy, ELEMENTAL_ENERGY_START);
  for (const difficulty of [1, 2, 3, 4, 5]) {
    const result = gainElementalEnergy(state, ELEMENTAL_ENERGY_BY_DIFFICULTY[difficulty]);
    state = result.state;
  }
  assert.equal(state.energy, 71);
  const capped = gainElementalEnergy({ ...state, energy: 98 }, 20);
  assert.equal(capped.gained, 2);
  assert.equal(capped.state.energy, ELEMENTAL_ENERGY_MAX);
});

test("元素エネルギーは足りるときだけ消費される", () => {
  const state = { ...createInitialElementalState(), energy: 25 };
  assert.deepEqual(spendElementalEnergy(state, 30), {
    success: false, state, spent: 0,
  });
  const spent = spendElementalEnergy(state, 10);
  assert.equal(spent.success, true);
  assert.equal(spent.spent, 10);
  assert.equal(spent.state.energy, 15);
});

test("一時的な燃焼・結界・弱体化は階層内の敵を倒したときに解除し、ゲージは維持する", () => {
  const state = {
    ...createInitialElementalState(),
    energy: 75,
    burnDamage: 12,
    burnTurns: 2,
    damageReductionRatio: 0.3,
    damageReductionHits: 2,
    enemyDefenseDownRatio: 0.2,
    enemyDefenseDownHits: 2,
  };
  assert.equal(isValidElementalState(state), true);
  assert.deepEqual(clearElementalCombatEffects(state), {
    ...createInitialElementalState(),
    energy: 75,
  });
});

test("不正な保存状態は安全な初期値へ正規化される", () => {
  assert.equal(isValidElementalState({ energy: 101 }), false);
  assert.deepEqual(normalizeElementalState({ energy: 120, burnTurns: 9 }), {
    ...createInitialElementalState(),
    energy: 100,
    burnDamage: 0,
    burnTurns: 3,
  });
});
